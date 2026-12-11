// Admin registration and Super Admin user-management endpoints.
module.exports = function registerAdminManagementRoutes(app, dependencies) {
  const {
    AdminUser,
    normalizeEmail,
    getAdminCredential,
    hashPassword,
    requireSuperAdmin,
    sendAdminRegistrationStatusEmail,
  } = dependencies;
  const router = require("express").Router();

// ADMIN REGISTRATION & SUPER ADMIN MANAGEMENT
// --------------------------------------------------

router.post("/api/admin/register", async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = normalizeEmail(req.body?.email || "");
    const password = String(req.body?.password || "");
    const confirmPassword = String(req.body?.confirmPassword || "");

    if (!name || name.length < 2) {
      return res.status(400).json({ message: "Please enter your full name." });
    }

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Password and confirm password do not match." });
    }

    const primary = await getAdminCredential();
    if (email === normalizeEmail(primary.email)) {
      return res.status(400).json({ message: "This email belongs to the Super Admin." });
    }

    const existing = await AdminUser.findOne({ email });
    if (existing) {
      if (existing.status === "rejected") {
        const passwordData = hashPassword(password);
        existing.name = name;
        existing.passwordHash = passwordData.hash;
        existing.passwordSalt = passwordData.salt;
        existing.status = "pending";
        await existing.save();

        return res.status(201).json({
          success: true,
          message: "Registration submitted again. Please wait for Super Admin approval.",
        });
      }

      return res.status(409).json({
        message: "An admin registration already exists for this email address.",
      });
    }

    const passwordData = hashPassword(password);
    await AdminUser.create({
      name,
      email,
      passwordHash: passwordData.hash,
      passwordSalt: passwordData.salt,
      status: "pending",
      role: "admin",
    });

    return res.status(201).json({
      success: true,
      message: "Registration submitted successfully. Wait for Super Admin approval before logging in.",
    });
  } catch (error) {
    console.error("Admin registration error:", error);
    return res.status(500).json({ message: "Unable to submit admin registration." });
  }
});

router.get("/api/admin/requests", requireSuperAdmin, async (_req, res) => {
  try {
    const requests = await AdminUser.find({ status: "pending" })
      .select("name email status createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ success: true, requests });
  } catch (error) {
    console.error("Admin request list error:", error);
    return res.status(500).json({ message: "Unable to load admin requests." });
  }
});


router.post("/api/admin/requests/:id/approve", requireSuperAdmin, async (req, res) => {
  try {
    const user = await AdminUser.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Admin request not found." });

    user.status = "approved";
    await user.save();

    try {
      await sendAdminRegistrationStatusEmail(user, "approved");
      return res.json({ success: true, emailSent: true, message: `${user.email} has been approved and a confirmation email was sent.` });
    } catch (emailError) {
      console.error("Admin approval email error:", emailError);
      return res.json({ success: true, emailSent: false, message: `${user.email} has been approved, but the confirmation email could not be sent. Check RESEND_API_KEY and RESEND_FROM_EMAIL.` });
    }
  } catch (error) {
    console.error("Admin approval error:", error);
    return res.status(500).json({ message: "Unable to approve admin request." });
  }
});

router.post("/api/admin/requests/:id/reject", requireSuperAdmin, async (req, res) => {
  try {
    const user = await AdminUser.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Admin request not found." });

    user.status = "rejected";
    await user.save();

    try {
      await sendAdminRegistrationStatusEmail(user, "rejected");
      return res.json({ success: true, emailSent: true, message: `${user.email} has been rejected and a notification email was sent.` });
    } catch (emailError) {
      console.error("Admin rejection email error:", emailError);
      return res.json({ success: true, emailSent: false, message: `${user.email} has been rejected, but the notification email could not be sent. Check RESEND_API_KEY and RESEND_FROM_EMAIL.` });
    }
  } catch (error) {
    console.error("Admin rejection error:", error);
    return res.status(500).json({ message: "Unable to reject admin request." });
  }
});

router.get("/api/admin/users", requireSuperAdmin, async (_req, res) => {
  try {
    const users = await AdminUser.find({
      status: { $in: ["approved", "disabled"] },
    })
      .select("name email status role createdAt updatedAt")
      .sort({ createdAt: -1 })
      .lean();

    const formattedUsers = users.map((user) => ({
      ...user,
      id: user._id.toString(),
    }));

    return res.json({ success: true, users: formattedUsers });
  } catch (error) {
    console.error("Admin user list error:", error);
    return res.status(500).json({
      message: "Unable to load registered admins.",
    });
  }
});

router.post("/api/admin/users/:id/disable", requireSuperAdmin, async (req, res) => {
  try {
    const user = await AdminUser.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Admin user not found." });

    user.status = "disabled";
    await user.save();

    return res.json({ success: true, message: `${user.email} has been disabled.` });
  } catch (error) {
    console.error("Admin disable error:", error);
    return res.status(500).json({ message: "Unable to disable admin user." });
  }
});

router.post("/api/admin/users/:id/enable", requireSuperAdmin, async (req, res) => {
  try {
    const user = await AdminUser.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Admin user not found." });

    user.status = "approved";
    await user.save();

    return res.json({ success: true, message: `${user.email} has been enabled.` });
  } catch (error) {
    console.error("Admin enable error:", error);
    return res.status(500).json({ message: "Unable to enable admin user." });
  }
});

router.delete("/api/admin/users/:id", requireSuperAdmin, async (req, res) => {
  try {
    const user = await AdminUser.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Admin user not found." });

    await AdminUser.deleteOne({ _id: user._id });
    return res.json({ success: true, message: `${user.email} has been deleted.` });
  } catch (error) {
    console.error("Admin delete error:", error);
    return res.status(500).json({ message: "Unable to delete admin user." });
  }
});


  app.use(router);
};
