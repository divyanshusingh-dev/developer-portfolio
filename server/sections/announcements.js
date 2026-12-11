// Announcement endpoints. Dependencies are injected by server/index.js so
// schemas, auth middleware, and upload configuration remain centralized.
module.exports = function registerAnnouncementRoutes(app, dependencies) {
  const {
    Announcement,
    AdminUser,
    mongoose,
    requireAdmin,
    announcementUpload,
    serializeAnnouncement,
    normalizeEmail,
    getAdminCredential,
  } = dependencies;
  const router = require("express").Router();

// --------------------------------------------------
// Announcement API
// Public visitors can read active notices. Creating requires admin access;
// deleting requires the backend-verified Super Admin credential.
// --------------------------------------------------
router.get("/api/announcements", async (_req, res) => {
  try {
    const now = new Date();
    const announcements = await Announcement.find({
      $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }, { expiresAt: { $gte: now } }],
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const serializedAnnouncements = await Promise.all(
      announcements.map(async (item) => {
        const serialized = serializeAnnouncement(item);

        // Recover names for older records that stored only the creator email.
        if (serialized.createdByName === "Unknown admin" && serialized.createdByEmail) {
          try {
            const primaryCredential = await getAdminCredential();
            if (normalizeEmail(primaryCredential.email) === serialized.createdByEmail) {
              serialized.createdByName = "Super Admin";
              serialized.createdByRole = "superadmin";
            } else {
              const owner = await AdminUser.findOne({ email: serialized.createdByEmail })
                .select("name")
                .lean();
              if (owner?.name) serialized.createdByName = owner.name;
            }
          } catch (creatorLookupError) {
            console.warn("Could not resolve legacy announcement creator:", creatorLookupError.message);
          }
        }

        return serialized;
      })
    );

    return res.json({ announcements: serializedAnnouncements });
  } catch (error) {
    console.error("Public announcements fetch error:", error);
    return res.status(500).json({ message: "Unable to load announcements." });
  }
});

// Public attachment endpoint. Only attachments belonging to non-expired announcements are served.
router.get("/api/announcements/:id/attachment", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid announcement ID." });
    }

    const now = new Date();
    const item = await Announcement.findOne({
      _id: req.params.id,
      $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }, { expiresAt: { $gte: now } }],
    }).select("attachment");

    if (!item?.attachment?.data || !item.attachment.mimeType) {
      return res.status(404).json({ message: "Announcement attachment not found." });
    }

    const allowedMimeTypes = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
    const mimeType = allowedMimeTypes.has(item.attachment.mimeType)
      ? item.attachment.mimeType
      : "application/octet-stream";
    const safeName = String(item.attachment.originalName || "attachment")
      .replace(/[\\r\\n"]/g, "_")
      .slice(0, 150);

    // Mongoose may expose binary data as a Buffer or BSON Binary depending on
    // the document/query representation. Normalize it before sending the file.
    const storedData = item.attachment.data;
    let fileBuffer;

    if (Buffer.isBuffer(storedData)) {
      fileBuffer = storedData;
    } else if (storedData && Buffer.isBuffer(storedData.buffer)) {
      // BSON Binary instance
      fileBuffer = storedData.buffer;
    } else if (storedData && storedData._bsontype === "Binary" && typeof storedData.value === "function") {
      fileBuffer = Buffer.from(storedData.value(true));
    } else if (storedData instanceof Uint8Array) {
      fileBuffer = Buffer.from(storedData);
    } else {
      return res.status(500).json({ message: "Stored attachment data is not in a readable binary format." });
    }

    if (!fileBuffer.length) {
      return res.status(404).json({ message: "Attachment file is empty." });
    }

    res.status(200);
    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Length", String(fileBuffer.length));
    res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    return res.end(fileBuffer);
  } catch (error) {
    console.error("Public announcement attachment error:", error);
    return res.status(500).json({ message: "Unable to load announcement attachment." });
  }
});

router.post(
  "/api/admin/announcements",
  requireAdmin,
  announcementUpload.single("attachment"),
  async (req, res) => {
    try {
      const title = String(req.body?.title || "").trim();
      const message = String(req.body?.message || "").trim();
      const priority = String(req.body?.priority || "normal").toLowerCase();
      const rawExpiry = req.body?.expiresAt;

      if (!title || !message) {
        return res.status(400).json({ message: "Announcement title and message are required." });
      }
      if (title.length > 100 || message.length > 1000) {
        return res.status(400).json({ message: "Title must be 100 characters or fewer and message 1,000 characters or fewer." });
      }
      if (!["normal", "important", "urgent"].includes(priority)) {
        return res.status(400).json({ message: "Invalid announcement priority." });
      }

      let expiresAt = null;
      if (rawExpiry) {
        const parsedExpiry = new Date(rawExpiry);
        if (Number.isNaN(parsedExpiry.getTime())) {
          return res.status(400).json({ message: "Invalid announcement expiry date." });
        }
        expiresAt = parsedExpiry;
      }

      const file = req.file;
      const created = await Announcement.create({
        title,
        message,
        priority,
        expiresAt,
        // Creator information is taken only from the backend-authenticated admin.
        createdBy: req.admin?.email || "Administrator",
        createdByName: String(req.admin?.name || (req.admin?.role === "superadmin" ? "Super Admin" : "Administrator")),
        createdByEmail: normalizeEmail(req.admin?.email || ""),
        createdByRole: req.admin?.role === "superadmin" ? "superadmin" : "admin",
        createdById: String(req.admin?.id || req.admin?._id || ""),
        ...(file
          ? {
              attachment: {
                originalName: String(file.originalname || "attachment").replace(/[\\r\\n]/g, "_").slice(0, 150),
                mimeType: file.mimetype,
                sizeBytes: file.size,
                data: file.buffer,
              },
            }
          : {}),
      });

      return res.status(201).json({
        message: "Announcement published to the portfolio.",
        announcement: serializeAnnouncement(created.toObject()),
      });
    } catch (error) {
      console.error("Announcement publish error:", error);
      return res.status(500).json({ message: "Unable to publish announcement." });
    }
  }
);

router.delete("/api/admin/announcements/:id", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid announcement ID." });
    }

    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: "Announcement not found." });
    }

    const isSuperAdmin = req.admin?.role === "superadmin";
    const currentAdminEmail = normalizeEmail(req.admin?.email || "");
    const ownerEmail = normalizeEmail(
      announcement.createdByEmail ||
      (String(announcement.createdBy || "").includes("@") ? announcement.createdBy : "")
    );

    // Super Admin may delete any notice. A regular admin may delete only
    // notices whose stored creator email matches their authenticated account.
    if (!isSuperAdmin && (!currentAdminEmail || !ownerEmail || currentAdminEmail !== ownerEmail)) {
      return res.status(403).json({
        message: "You can delete only announcements published by your own admin account.",
      });
    }

    await Announcement.deleteOne({ _id: announcement._id });
    return res.json({ message: "Announcement deleted from the portfolio." });
  } catch (error) {
    console.error("Announcement delete error:", error);
    return res.status(500).json({ message: "Unable to delete announcement." });
  }
});



  app.use(router);
};
