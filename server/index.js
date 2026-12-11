require("dotenv").config({
  path: require("path").join(__dirname, ".env")
});

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const crypto = require("crypto");
const { promisify } = require("util");
const scryptAsync = promisify(crypto.scrypt);
const multer = require("multer");
const { Resend } = require("resend");

const app = express();
const PORT = process.env.PORT || 5000;

// Baseline HTTP hardening for the JSON API. The frontend is hosted separately,
// so these headers do not need to permit arbitrary embedded content.
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  next();
});

// --------------------------------------------------
// CORS
// --------------------------------------------------

const allowedProductionOrigin =
  "https://developer-portfolio-six-rouge.vercel.app";

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);

      if (origin === allowedProductionOrigin) {
        return callback(null, true);
      }

      if (
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-Admin-Password", "X-Admin-Email"],
  })
);

app.use(express.json({ limit: "1mb" }));
app.use("/api/ai", require("./routes/portfolioAssistant"));
// --------------------------------------------------
// MongoDB
// --------------------------------------------------

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MONGODB_URI is not configured.");
} else {
  mongoose
    .connect(mongoUri)
    .then(() => console.log("MongoDB connected successfully!"))
    .catch((error) =>
      console.error("MongoDB connection error:", error)
    );
}

// --------------------------------------------------
// Resend
// --------------------------------------------------

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// --------------------------------------------------
// Contact Schema
// --------------------------------------------------

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: { type: String, trim: true, default: "" },
    purpose: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const Contact = mongoose.model("Contact", contactSchema);

// --------------------------------------------------
// Portfolio Announcements
// --------------------------------------------------
const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    priority: { type: String, enum: ["normal", "important", "urgent"], default: "normal" },
    expiresAt: { type: Date, default: null },
    // Legacy field retained for compatibility with existing announcement records.
    createdBy: { type: String, trim: true, default: "Super Admin" },
    createdByName: { type: String, trim: true, default: "Unknown admin" },
    createdByEmail: { type: String, trim: true, lowercase: true, default: "" },
    createdByRole: { type: String, enum: ["superadmin", "admin"], default: "admin" },
    createdById: { type: String, trim: true, default: "" },
    attachment: {
      originalName: { type: String, default: "" },
      mimeType: { type: String, default: "" },
      sizeBytes: { type: Number, default: 0 },
      data: { type: Buffer, default: undefined },
    },
  },
  { timestamps: true }
);
announcementSchema.index({ createdAt: -1 });
const Announcement = mongoose.models.Announcement || mongoose.model("Announcement", announcementSchema);

function serializeAnnouncement(item) {
  const id = String(item._id || item.id);
  const hasAttachment = Boolean(item.attachment?.data && item.attachment?.originalName);
  return {
    id,
    title: item.title,
    message: item.message,
    priority: item.priority || "normal",
    createdAt: item.createdAt,
    expiresAt: item.expiresAt || "",
    // Fall back to the legacy createdBy value for announcements published before
    // creator metadata was added. Older records cannot always identify a name.
    createdByName: item.createdByName && item.createdByName !== "Unknown admin"
      ? item.createdByName
      : (item.createdBy && !String(item.createdBy).includes("@") ? String(item.createdBy) : "Unknown admin"),
    createdByEmail: item.createdByEmail || (String(item.createdBy || "").includes("@") ? normalizeEmail(item.createdBy) : ""),
    createdByRole: item.createdByRole || "admin",
    createdById: item.createdById || "",
    attachment: hasAttachment
      ? {
          name: item.attachment.originalName,
          mimeType: item.attachment.mimeType,
          sizeBytes: item.attachment.sizeBytes,
          url: `/api/announcements/${id}/attachment`,
        }
      : null,
  };
}

// --------------------------------------------------
// PDF Fixed Slots
// --------------------------------------------------

const PDF_SLOTS = {
  classX: {
    displayName: "10th Marksheet",
    fileName: "10th-marksheet.pdf",
  },

  classXII: {
    displayName: "12th Marksheet",
    fileName: "12th-marksheet.pdf",
  },

  classXMigration: {
    displayName: "10th Migration Certificate",
    fileName: "10th-Migration Certificate.pdf",
  },

  classXIIMigration: {
    displayName: "12th Migration Certificate",
    fileName: "12th-Migration Certificate.pdf",
  },

  firstSemester: {
    displayName: "First Semester",
    fileName: "1st-semester-dmc.pdf",
  },

  secondSemester: {
    displayName: "Second Semester",
    fileName: "2nd-semester-dmc.pdf",
  },

  thirdSemester: {
    displayName: "Third Semester",
    fileName: "3rd-semester-dmc.pdf",
  },

  fourthSemester: {
    displayName: "Fourth Semester",
    fileName: "4th-semester-dmc.pdf",
  },

  fifthSemester: {
    displayName: "Fifth Semester",
    fileName: "5th-semester-dmc.pdf",
  },

  sixthSemester: {
    displayName: "Sixth Semester",
    fileName: "6th-semester-dmc.pdf",
  },

  degreeCertificate: {
    displayName: "Degree Certificate",
    fileName: "degree-certificate.pdf",
  },

  resume: {
    displayName: "Resume",
    fileName: "resume.pdf",
  },
};

const PDF_SLOT_ORDER = [
  "classX",
  "classXII",
  "classXMigration",
  "classXIIMigration",
  "firstSemester",
  "secondSemester",
  "thirdSemester",
  "fourthSemester",
  "fifthSemester",
  "sixthSemester",
  "degreeCertificate",
  "resume",
];

const SEMESTER_SLOT_KEYS = [
  "firstSemester",
  "secondSemester",
  "thirdSemester",
  "fourthSemester",
  "fifthSemester",
  "sixthSemester",
];

const DEFAULT_PROTECTION = {
  firstSemester: true,
  secondSemester: true,
  thirdSemester: true,
  fourthSemester: true,
  fifthSemester: true,
  sixthSemester: true,
  classXII: true,
  classXIIMigration: true,
  classXMigration: true,
  classX: true,
  resume: false,
};

const DEFAULT_SGPA = {
  firstSemester: 8.72,
  secondSemester: 8.95,
  thirdSemester: 8.49,
  fourthSemester: null,
  fifthSemester: null,
  sixthSemester: null,
};

const DEFAULT_PERCENTAGE = {
  classX: 70.4,
  classXII: 60.4,
};

const PDF_FILE_NAMES = new Set(
  PDF_SLOT_ORDER.map((slotKey) => PDF_SLOTS[slotKey].fileName)
);

// --------------------------------------------------
// Protected PDF Schema
// --------------------------------------------------

const protectedPdfSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    displayName: {
      type: String,
      required: true,
    },

    mimeType: {
      type: String,
      default: "application/pdf",
    },

    sizeBytes: {
      type: Number,
      default: 0,
    },

    data: {
      type: Buffer,
      required: true,
    },

    passwordHash: {
      type: String,
      default: "",
    },

    passwordSalt: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const ProtectedPdf = mongoose.model(
  "ProtectedPdf",
  protectedPdfSchema
);

// --------------------------------------------------
// PDF Security Settings Schema
// --------------------------------------------------

const pdfSettingSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
    },

    protected: {
      type: Boolean,
      default: true,
    },

    enabled: {
      type: Boolean,
      default: true,
    },

    sgpa: {
      type: Number,
      default: null,
    },

    percentage: {
      type: Number,
      default: null,
    },
  },
  { _id: false }
);

const pdfSecuritySchema = new mongoose.Schema(
  {
    masterProtected: {
      type: Boolean,
      default: true,
    },

    files: {
      type: [pdfSettingSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const PdfSecurity = mongoose.model(
  "PdfSecurity",
  pdfSecuritySchema
);

// --------------------------------------------------
// ADMIN CREDENTIAL SCHEMA
// --------------------------------------------------

const adminCredentialSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
      default: "primary",
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    passwordSalt: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const AdminCredential = mongoose.model(
  "AdminCredential",
  adminCredentialSchema
);

// --------------------------------------------------
// ADDITIONAL ADMIN USERS
// --------------------------------------------------

const adminUserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    passwordSalt: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "disabled"],
      default: "pending",
      index: true,
    },

    role: {
      type: String,
      default: "admin",
    },
  },
  { timestamps: true }
);

const AdminUser = mongoose.model("AdminUser", adminUserSchema);

// --------------------------------------------------
// ADMIN OTP SCHEMA
// --------------------------------------------------

const adminOtpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    otpHash: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },

    attempts: {
      type: Number,
      default: 0,
    },

    verified: {
      type: Boolean,
      default: false,
    },

    resetTokenHash: {
      type: String,
      default: "",
    },

    resetTokenExpiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const AdminOtp = mongoose.model(
  "AdminOtp",
  adminOtpSchema
);

// --------------------------------------------------
// Password Helpers
// --------------------------------------------------

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");

  const hash = crypto
    .scryptSync(password, salt, 64)
    .toString("hex");

  return {
    hash,
    salt,
  };
}

async function verifyHashedPassword(password, hash, salt) {
  if (!hash || !salt) {
    return false;
  }

  try {
    const derived = await scryptAsync(password, salt, 64);
    const stored = Buffer.from(hash, "hex");

    return (
      stored.length === derived.length &&
      crypto.timingSafeEqual(stored, derived)
    );
  } catch (error) {
    console.error("Password verification failed:", error.message);
    return false;
  }
}

// --------------------------------------------------
// Admin Credential Helpers
// --------------------------------------------------

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function getConfiguredAdminEmail() {
  return normalizeEmail(
    process.env.ADMIN_RESET_EMAIL ||
      process.env.RESEND_TO_EMAIL ||
      ""
  );
}

async function getAdminCredential() {
  let credential = await AdminCredential.findOne({
    key: "primary",
  });

  const configuredEmail = getConfiguredAdminEmail();

  // Create the MongoDB admin credential the first time.
  if (!credential) {
    const envPassword = String(
      process.env.ADMIN_PANEL_PASSWORD || ""
    );

    if (!envPassword) {
      throw new Error(
        "ADMIN_PANEL_PASSWORD is not configured."
      );
    }

    if (!configuredEmail) {
      throw new Error(
        "ADMIN_RESET_EMAIL is not configured."
      );
    }

    const passwordData = hashPassword(envPassword);

    credential = await AdminCredential.create({
      key: "primary",
      email: configuredEmail,
      passwordHash: passwordData.hash,
      passwordSalt: passwordData.salt,
    });

    console.log(
      "Admin credential migrated to MongoDB."
    );

    return credential;
  }

  // Add email to an existing credential if needed.
  if (!credential.email && configuredEmail) {
    credential.email = configuredEmail;
    await credential.save();
  }

  return credential;
}

async function verifyAdminPassword(password) {
  const credential = await getAdminCredential();

  return await verifyHashedPassword(
    password,
    credential.passwordHash,
    credential.passwordSalt
  );
}

async function authenticateAdmin(email, password) {
  const normalizedEmail = normalizeEmail(email);
  const credential = await getAdminCredential();

  if (normalizedEmail && normalizedEmail === normalizeEmail(credential.email)) {
    const valid = await verifyHashedPassword(
      password,
      credential.passwordHash,
      credential.passwordSalt
    );

    return valid
      ? { valid: true, role: "superadmin", email: credential.email, name: "Super Admin" }
      : { valid: false };
  }

  if (!normalizedEmail) {
    const valid = await verifyHashedPassword(
      password,
      credential.passwordHash,
      credential.passwordSalt
    );

    return valid
      ? { valid: true, role: "superadmin", email: credential.email, name: "Super Admin" }
      : { valid: false };
  }

  const admin = await AdminUser.findOne({ email: normalizedEmail });

  if (!admin) return { valid: false, reason: "not_found" };

  if (admin.status === "pending") return { valid: false, reason: "pending" };
  if (admin.status === "rejected") return { valid: false, reason: "rejected" };
  if (admin.status === "disabled") return { valid: false, reason: "disabled" };

  const valid = await verifyHashedPassword(
    password,
    admin.passwordHash,
    admin.passwordSalt
  );

  return valid
    ? {
        valid: true,
        role: "admin",
        id: String(admin._id),
        email: admin.email,
        name: admin.name,
      }
    : { valid: false };
}

async function updateAdminPassword(newPassword) {
  const credential = await getAdminCredential();

  const passwordData = hashPassword(newPassword);

  credential.passwordHash = passwordData.hash;
  credential.passwordSalt = passwordData.salt;

  await credential.save();
}

// --------------------------------------------------
// OTP Helpers
// --------------------------------------------------

function getOtpHash(email, otp) {
  const secret =
    process.env.OTP_HASH_SECRET ||
    process.env.ADMIN_PANEL_PASSWORD ||
    "portfolio-admin-otp-secret";

  return crypto
    .createHash("sha256")
    .update(
      `${secret}:${normalizeEmail(email)}:${otp}`
    )
    .digest("hex");
}

function generateOtp() {
  return String(
    crypto.randomInt(100000, 1000000)
  );
}

function generateResetToken() {
  return crypto.randomBytes(32).toString("hex");
}

function hashResetToken(token) {
  return crypto
    .createHash("sha256")
    .update(String(token))
    .digest("hex");
}

// --------------------------------------------------
// Send Admin OTP Email
// --------------------------------------------------

async function sendAdminOtpEmail(email, otp) {
  if (!resend) {
    throw new Error(
      "RESEND_API_KEY is not configured."
    );
  }

  const fromEmail =
    process.env.RESEND_FROM_EMAIL ||
    "Portfolio <onboarding@resend.dev>";

  const result = await resend.emails.send({
    from: fromEmail,
    to: email,
    subject: "Admin Password Reset OTP",

    html: `
      <div style="
        font-family:Arial,sans-serif;
        max-width:600px;
        margin:0 auto;
        padding:30px;
        background:#f8fafc;
        border-radius:16px;
      ">

        <div style="
          background:#111827;
          color:white;
          padding:24px;
          border-radius:14px;
          text-align:center;
        ">
          <h2 style="margin:0 0 8px;">
            Admin Password Reset
          </h2>

          <p style="
            margin:0;
            color:#cbd5e1;
          ">
            Portfolio Admin Access
          </p>
        </div>

        <div style="padding:28px 10px;">

          <p style="
            font-size:16px;
            color:#334155;
          ">
            Use the following OTP to reset your
            administrator password:
          </p>

          <div style="
            margin:25px 0;
            padding:20px;
            background:white;
            border:2px dashed #6366f1;
            border-radius:12px;
            text-align:center;
          ">

            <div style="
              font-size:36px;
              font-weight:bold;
              letter-spacing:10px;
              color:#111827;
            ">
              ${otp}
            </div>

          </div>

          <p style="
            color:#475569;
            font-size:14px;
          ">
            This OTP is valid for 10 minutes.
          </p>

          <p style="
            color:#64748b;
            font-size:13px;
          ">
            If you did not request a password reset,
            you can safely ignore this email.
          </p>

        </div>

      </div>
    `,

    text: `
Admin Password Reset

Your OTP is: ${otp}

This OTP is valid for 10 minutes.

If you did not request a password reset,
you can safely ignore this email.
    `,
  });

  if (result?.error) {
    throw new Error(
      result.error.message ||
        "Unable to send OTP email."
    );
  }

  return result;
}

// --------------------------------------------------
// PDF Password Helpers
// --------------------------------------------------

const LEGACY_ENV_PASSWORDS = {
  "10th-marksheet.pdf":
    process.env.PDF_10TH_PASSWORD,

  "12th-marksheet.pdf":
    process.env.PDF_12TH_PASSWORD,

  "10th-Migration Certificate.pdf":
    process.env.PDF_10TH_MIGRATION_PASSWORD,

  "12th-Migration Certificate.pdf":
    process.env.PDF_MIGRATION_PASSWORD,

  "1st-semester-dmc.pdf":
    process.env.PDF_1ST_SEM_PASSWORD,

  "2nd-semester-dmc.pdf":
    process.env.PDF_2ND_SEM_PASSWORD,

  "resume.pdf":
    process.env.PDF_RESUME_PASSWORD,
};

async function verifyPdfPassword(
  file,
  password,
  fileName
) {
  if (
    await verifyHashedPassword(
      password,
      file.passwordHash,
      file.passwordSalt
    )
  ) {
    return true;
  }

  const legacyPassword =
    LEGACY_ENV_PASSWORDS[fileName];

  return Boolean(
    legacyPassword &&
      password === legacyPassword
  );
}

// --------------------------------------------------
// PDF Settings Helpers
// --------------------------------------------------

function findSlotKeyByFileName(fileName) {
  return PDF_SLOT_ORDER.find(
    (slotKey) =>
      PDF_SLOTS[slotKey].fileName === fileName
  );
}

function createDefaultSetting(slotKey) {
  return {
    fileName: PDF_SLOTS[slotKey].fileName,

    protected:
      DEFAULT_PROTECTION[slotKey] ?? true,

    enabled: true,

    sgpa:
      Object.prototype.hasOwnProperty.call(
        DEFAULT_SGPA,
        slotKey
      )
        ? DEFAULT_SGPA[slotKey]
        : null,

    percentage:
      Object.prototype.hasOwnProperty.call(
        DEFAULT_PERCENTAGE,
        slotKey
      )
        ? DEFAULT_PERCENTAGE[slotKey]
        : null,
  };
}

async function getPdfSecuritySettings() {
  let settings = await PdfSecurity.findOne();

  if (!settings) {
    settings = await PdfSecurity.create({
      masterProtected: true,

      files:
        PDF_SLOT_ORDER.map(
          createDefaultSetting
        ),
    });

    return settings;
  }

  const originalFiles = JSON.stringify(
    settings.files.map((item) =>
      typeof item.toObject === "function" ? item.toObject() : item
    )
  );

  const normalizedFiles =
    PDF_SLOT_ORDER.map((slotKey) => {
      const slot = PDF_SLOTS[slotKey];

      const existing =
        settings.files.find(
          (item) =>
            item.fileName === slot.fileName
        );

      if (!existing) {
        return createDefaultSetting(
          slotKey
        );
      }

      if (
        typeof existing.protected !==
        "boolean"
      ) {
        existing.protected =
          DEFAULT_PROTECTION[slotKey];
      }

      if (
        typeof existing.enabled !==
        "boolean"
      ) {
        existing.enabled = true;
      }

      if (
        SEMESTER_SLOT_KEYS.includes(
          slotKey
        ) &&
        (existing.sgpa === undefined ||
          existing.sgpa === null) &&
        DEFAULT_SGPA[slotKey] !== null
      ) {
        existing.sgpa =
          DEFAULT_SGPA[slotKey];
      }

      if (
        !SEMESTER_SLOT_KEYS.includes(
          slotKey
        )
      ) {
        existing.sgpa = null;
      }

      if (
        Object.prototype.hasOwnProperty.call(
          DEFAULT_PERCENTAGE,
          slotKey
        ) &&
        (existing.percentage ===
          undefined ||
          existing.percentage === null)
      ) {
        existing.percentage =
          DEFAULT_PERCENTAGE[slotKey];
      }

      if (
        !Object.prototype.hasOwnProperty.call(
          DEFAULT_PERCENTAGE,
          slotKey
        )
      ) {
        existing.percentage = null;
      }

      return existing;
    });

  const normalizedSnapshot = JSON.stringify(
    normalizedFiles.map((item) =>
      typeof item.toObject === "function" ? item.toObject() : item
    )
  );

  // Avoid a MongoDB write when the settings are already normalized.
  if (originalFiles !== normalizedSnapshot) {
    settings.files = normalizedFiles;
    await settings.save();
  }

  return settings;
}

async function getPdfByFileName(
  fileName
) {
  if (!PDF_FILE_NAMES.has(fileName)) {
    return null;
  }

  return ProtectedPdf.findOne({
    fileName,
  });
}

async function isEffectivelyProtected(
  fileName
) {
  const settings =
    await getPdfSecuritySettings();

  const setting =
    settings.files.find(
      (item) =>
        item.fileName === fileName
    );

  return Boolean(
    settings.masterProtected &&
      setting?.protected
  );
}

function isKnownSemesterSlot(
  slotKey
) {
  return SEMESTER_SLOT_KEYS.includes(
    slotKey
  );
}

function parseSgpa(value) {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const numeric = Number(value);

  if (
    !Number.isFinite(numeric) ||
    numeric < 0 ||
    numeric > 10
  ) {
    return NaN;
  }

  return (
    Math.round(numeric * 100) /
    100
  );
}

function parsePercentage(value) {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const numeric = Number(value);

  if (
    !Number.isFinite(numeric) ||
    numeric < 0 ||
    numeric > 100
  ) {
    return NaN;
  }

  return (
    Math.round(numeric * 100) /
    100
  );
}

function calculateCgpa(settings) {
  const values =
    settings.files
      .filter((item) =>
        SEMESTER_SLOT_KEYS.some(
          (slotKey) =>
            PDF_SLOTS[slotKey]
              .fileName ===
            item.fileName
        )
      )
      .map((item) => item.sgpa)
      .filter(
        (value) =>
          typeof value === "number" &&
          Number.isFinite(value)
      );

  if (values.length === 0) {
    return null;
  }

  const total = values.reduce(
    (sum, value) =>
      sum + value,
    0
  );

  return (
    Math.round(
      (total / values.length) *
        100
    ) / 100
  );
}

// --------------------------------------------------
// Multer
// --------------------------------------------------

const upload = multer({
  storage:
    multer.memoryStorage(),

  limits: {
    fileSize:
      10 * 1024 * 1024,
  },

  fileFilter(
    _req,
    file,
    callback
  ) {
    const isPdf =
      file.mimetype ===
        "application/pdf" ||
      file.originalname
        .toLowerCase()
        .endsWith(".pdf");

    if (!isPdf) {
      return callback(
        new Error(
          "Only PDF files are allowed."
        )
      );
    }

    callback(null, true);
  },
});

// Optional announcement attachment upload (separate from protected PDF uploads).
// Files are stored in MongoDB with the announcement; no local disk path is required.
const announcementUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    const allowed = new Set([
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/webp",
    ]);
    if (!allowed.has(String(file.mimetype || "").toLowerCase())) {
      return callback(new Error("Announcement attachment must be a PDF, PNG, JPG, or WebP file."));
    }
    callback(null, true);
  },
});

// --------------------------------------------------
// Admin Auth
// --------------------------------------------------

async function requireAdmin(req, res, next) {
  try {
    const provided = String(req.header("X-Admin-Password") || "");
    const emailHeader = normalizeEmail(req.header("X-Admin-Email") || "");

    if (!provided) {
      return res.status(401).json({
        message: "Admin password is required.",
      });
    }

    // Backward compatibility: old Super Admin sessions only sent the password.
    if (!emailHeader) {
      const valid = await verifyAdminPassword(provided);

      if (!valid) {
        return res.status(401).json({
          message: "Incorrect admin password.",
        });
      }

      const credential = await getAdminCredential();
      req.admin = { valid: true, role: "superadmin", email: credential.email, name: "Super Admin" };
      return next();
    }

    const auth = await authenticateAdmin(emailHeader, provided);

    if (!auth.valid) {
      return res.status(401).json({
        message: "Your admin session is no longer valid.",
      });
    }

    req.admin = auth;
    return next();
  } catch (error) {
    console.error("Admin authentication error:", error);

    return res.status(500).json({
      message: "Unable to authenticate admin.",
    });
  }
}

async function requireSuperAdmin(req, res, next) {
  try {
    const provided = String(req.header("X-Admin-Password") || "");
    const emailHeader = normalizeEmail(req.header("X-Admin-Email") || "");
    const credential = await getAdminCredential();

    if (!provided) {
      return res.status(401).json({ message: "Admin password is required." });
    }

    // Super Admin operations always require the primary credential.
    if (emailHeader && emailHeader !== normalizeEmail(credential.email)) {
      return res.status(403).json({ message: "Super Admin access is required." });
    }

    const valid = await verifyAdminPassword(provided);
    if (!valid) {
      return res.status(401).json({ message: "Incorrect Super Admin password." });
    }

    req.admin = { role: "superadmin", email: credential.email };
    return next();
  } catch (error) {
    console.error("Super Admin authentication error:", error);
    return res.status(500).json({ message: "Unable to authenticate Super Admin." });
  }
}

// Announcement routes are kept in their own section module.
require("./sections/announcements")(app, {
  Announcement,
  AdminUser,
  mongoose,
  requireAdmin,
  announcementUpload,
  serializeAnnouncement,
  normalizeEmail,
  getAdminCredential,
});

// --------------------------------------------------
// Home
// --------------------------------------------------

app.get("/", (_req, res) => {
  res.send(
    "Portfolio Backend is running successfully!"
  );
});

// --------------------------------------------------
// Contact Form
// --------------------------------------------------

app.post(
  "/api/contact",
  async (req, res) => {
    try {
      const {
        name,
        email,
        phone,
        purpose,
        message,
      } = req.body || {};

      if (
        !name ||
        !email ||
        !purpose ||
        !message
      ) {
        return res.status(400).json({
          message:
            "Please fill all required fields.",
        });
      }

      const newContact =
        await Contact.create({
          name,
          email,
          phone: phone || "",
          purpose,
          message,
        });

      if (
        resend &&
        process.env.RESEND_TO_EMAIL
      ) {
        try {
          await resend.emails.send({
            from:
              "Portfolio <onboarding@resend.dev>",

            to:
              process.env.RESEND_TO_EMAIL,

            subject:
              `New Portfolio Message from ${name}`,

            html: `
              <div style="
                font-family:Arial,sans-serif;
                max-width:650px;
                margin:0 auto;
                padding:24px
              ">
                <h2>
                  New Portfolio Message
                </h2>

                <p>
                  <strong>Name:</strong>
                  ${name}
                </p>

                <p>
                  <strong>Email:</strong>
                  ${email}
                </p>

                <p>
                  <strong>Phone:</strong>
                  ${phone || "Not provided"}
                </p>

                <p>
                  <strong>Purpose:</strong>
                  ${purpose}
                </p>

                <p>
                  <strong>Message:</strong>
                  ${message}
                </p>
              </div>
            `,
          });
        } catch (emailError) {
          console.error(
            "Resend email error:",
            emailError
          );
        }
      }

      return res.status(201).json({
        message:
          "Message sent successfully!",

        contactId:
          newContact._id,
      });
    } catch (error) {
      console.error(
        "Contact form error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to send message.",
      });
    }
  }
);

// ==================================================
// ADMIN PASSWORD RESET - REQUEST OTP
// ==================================================

app.post(
  "/api/admin/password-reset/request",
  async (req, res) => {
    try {
      const email =
        normalizeEmail(
          req.body?.email
        );

      if (!email) {
        return res.status(400).json({
          message:
            "Admin email is required.",
        });
      }

      const credential =
        await getAdminCredential();

      if (
        email !==
        normalizeEmail(
          credential.email
        )
      ) {
        return res.status(400).json({
          message:
            "This email is not registered for admin password reset.",
        });
      }

      if (!resend) {
        return res.status(500).json({
          message:
            "Email service is not configured. Add RESEND_API_KEY to server/.env.",
        });
      }

      // Prevent repeated OTP requests.
      const recentOtp =
        await AdminOtp.findOne({
          email,
        }).sort({
          createdAt: -1,
        });

      if (
        recentOtp &&
        Date.now() -
          new Date(
            recentOtp.createdAt
          ).getTime() <
          60 * 1000
      ) {
        return res.status(429).json({
          message:
            "Please wait 60 seconds before requesting another OTP.",
        });
      }

      const otp =
        generateOtp();

      const otpHash =
        getOtpHash(
          email,
          otp
        );

      const expiresAt =
        new Date(
          Date.now() +
            10 * 60 * 1000
        );

      // Remove previous OTPs.
      await AdminOtp.deleteMany({
        email,
      });

      await AdminOtp.create({
        email,
        otpHash,
        expiresAt,
        attempts: 0,
        verified: false,
        resetTokenHash: "",
        resetTokenExpiresAt:
          null,
      });

      try {
        await sendAdminOtpEmail(
          email,
          otp
        );
      } catch (emailError) {
        await AdminOtp.deleteMany({
          email,
        });

        console.error(
          "Admin OTP email error:",
          emailError
        );

        return res.status(500).json({
          message:
            "Unable to send OTP email. Check your Resend configuration.",
        });
      }

      return res.json({
        success: true,
        message:
          "OTP sent successfully to your registered admin email.",
        expiresIn: 600,
        resendAfter: 60,
      });
    } catch (error) {
      console.error(
        "Password reset request error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to send password reset OTP.",
      });
    }
  }
);

// ==================================================
// ADMIN PASSWORD RESET - VERIFY OTP
// ==================================================

app.post(
  "/api/admin/password-reset/verify",
  async (req, res) => {
    try {
      const email =
        normalizeEmail(
          req.body?.email
        );

      const otp =
        String(
          req.body?.otp || ""
        ).trim();

      if (!email) {
        return res.status(400).json({
          message:
            "Admin email is required.",
        });
      }

      if (
        !/^\d{6}$/.test(
          otp
        )
      ) {
        return res.status(400).json({
          message:
            "Enter the 6-digit OTP received in your email.",
        });
      }

      const record =
        await AdminOtp.findOne({
          email,
        }).sort({
          createdAt: -1,
        });

      if (!record) {
        return res.status(400).json({
          message:
            "OTP not found. Please request a new OTP.",
        });
      }

      if (
        record.verified
      ) {
        return res.status(400).json({
          message:
            "This OTP has already been verified.",
        });
      }

      if (
        record.expiresAt <
        new Date()
      ) {
        await AdminOtp.deleteOne({
          _id: record._id,
        });

        return res.status(400).json({
          message:
            "OTP has expired. Please request a new OTP.",
        });
      }

      if (
        record.attempts >= 5
      ) {
        return res.status(429).json({
          message:
            "Too many incorrect OTP attempts. Please request a new OTP.",
        });
      }

      const submittedHash =
        getOtpHash(
          email,
          otp
        );

      const valid =
        crypto.timingSafeEqual(
          Buffer.from(
            submittedHash,
            "hex"
          ),
          Buffer.from(
            record.otpHash,
            "hex"
          )
        );

      if (!valid) {
        record.attempts += 1;
        await record.save();

        const remaining =
          Math.max(
            0,
            5 -
              record.attempts
          );

        return res.status(400).json({
          message:
            remaining > 0
              ? `Incorrect OTP. ${remaining} attempt${
                  remaining === 1
                    ? ""
                    : "s"
                } remaining.`
              : "Too many incorrect OTP attempts. Please request a new OTP.",
        });
      }

      const resetToken =
        generateResetToken();

      record.verified = true;

      record.resetTokenHash =
        hashResetToken(
          resetToken
        );

      record.resetTokenExpiresAt =
        new Date(
          Date.now() +
            10 * 60 * 1000
        );

      await record.save();

      return res.json({
        success: true,

        message:
          "OTP verified successfully.",

        resetToken,
        expiresIn: 600,
      });
    } catch (error) {
      console.error(
        "OTP verification error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to verify OTP.",
      });
    }
  }
);

// ==================================================
// ADMIN PASSWORD RESET - COMPLETE
// ==================================================

app.post(
  "/api/admin/password-reset/complete",
  async (req, res) => {
    try {
      const email =
        normalizeEmail(
          req.body?.email
        );

      const resetToken =
        String(
          req.body?.resetToken || ""
        ).trim();

      const newPassword =
        String(
          req.body?.newPassword || ""
        );

      const confirmPassword =
        String(
          req.body?.confirmPassword || ""
        );

      if (!email) {
        return res.status(400).json({
          message:
            "Admin email is required.",
        });
      }

      if (!resetToken) {
        return res.status(400).json({
          message:
            "Password reset verification is required.",
        });
      }

      if (
        newPassword.length < 8
      ) {
        return res.status(400).json({
          message:
            "New password must be at least 8 characters.",
        });
      }

      if (
        newPassword !==
        confirmPassword
      ) {
        return res.status(400).json({
          message:
            "Admin password confirmation does not match.",
        });
      }

      const record =
        await AdminOtp.findOne({
          email,
          verified: true,
        }).sort({
          createdAt: -1,
        });

      if (!record) {
        return res.status(400).json({
          message:
            "Password reset verification not found.",
        });
      }

      if (
        !record.resetTokenHash ||
        !record.resetTokenExpiresAt
      ) {
        return res.status(400).json({
          message:
            "Password reset token is invalid.",
        });
      }

      if (
        record.resetTokenExpiresAt <
        new Date()
      ) {
        await AdminOtp.deleteOne({
          _id: record._id,
        });

        return res.status(400).json({
          message:
            "Password reset session expired. Please start again.",
        });
      }

      const providedTokenHash =
        hashResetToken(
          resetToken
        );

      const validToken =
        crypto.timingSafeEqual(
          Buffer.from(
            providedTokenHash,
            "hex"
          ),
          Buffer.from(
            record.resetTokenHash,
            "hex"
          )
        );

      if (!validToken) {
        return res.status(400).json({
          message:
            "Invalid password reset token.",
        });
      }

      const credential =
        await getAdminCredential();

      if (
        normalizeEmail(
          credential.email
        ) !== email
      ) {
        return res.status(400).json({
          message:
            "Admin email does not match the registered account.",
        });
      }

      await updateAdminPassword(
        newPassword
      );

      await AdminOtp.deleteMany({
        email,
      });

      return res.json({
        success: true,
        message:
          "Admin password changed successfully. You can now log in with your new password.",
      });
    } catch (error) {
      console.error(
        "Password reset completion error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to change admin password.",
      });
    }
  }
);

// --------------------------------------------------
// ADMIN LOGIN
// --------------------------------------------------

app.post(
  "/api/admin/login",
  async (req, res) => {
    try {
      const email = normalizeEmail(req.body?.email || "");
      const provided = String(req.body?.password || "");

      if (!provided) {
        return res.status(401).json({
          message: "Admin password is required.",
        });
      }

      const auth = await authenticateAdmin(email, provided);

      if (!auth.valid) {
        const messages = {
          pending: "Your admin registration is pending Super Admin approval.",
          rejected: "Your admin registration was rejected.",
          disabled: "Your admin account has been disabled by the Super Admin.",
          not_found: "No admin account is registered with this email.",
        };

        return res.status(401).json({
          message: messages[auth.reason] || "Incorrect admin email or password.",
        });
      }

      return res.json({
        success: true,
        message: "Admin login successful.",
        role: auth.role,
        email: auth.email,
        name: auth.name,
      });
    } catch (error) {
      console.error("Admin login error:", error);

      return res.status(500).json({
        message: "Unable to login as admin.",
      });
    }
  }
);


// --------------------------------------------------
// Send Admin Registration Status Email
// --------------------------------------------------
async function sendAdminRegistrationStatusEmail(user, status) {
  if (!resend) throw new Error("RESEND_API_KEY is not configured.");

  const approved = status === "approved";
  const fromEmail = process.env.RESEND_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";
  const title = approved ? "Admin Registration Approved" : "Admin Registration Rejected";
  const message = approved
    ? "Your administrator registration has been approved. You can now sign in using your registered email and password."
    : "Thank you for your interest in registering as an administrator. After reviewing your request, the Super Admin has rejected your registration.";

  const result = await resend.emails.send({
    from: fromEmail,
    to: user.email,
    subject: title,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:28px;background:#f8fafc;border-radius:16px;color:#0f172a">
        <div style="background:#111827;color:#fff;padding:22px;border-radius:12px;text-align:center">
          <h2 style="margin:0">${title}</h2>
        </div>
        <p>Hello ${String(user.name || "there").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[c]))},</p>
        <p>${message}</p>
        <p style="color:#475569;font-size:13px">This is an automated message. Please do not share your password with anyone.</p>
      </div>
    `,
  });
  if (result?.error) throw new Error(result.error.message || "Email provider rejected the message.");
  return result;
}

// --------------------------------------------------
// Admin registration and management routes are mounted from a dedicated module.
require("./sections/adminManagement")(app, {
  AdminUser,
  normalizeEmail,
  getAdminCredential,
  hashPassword,
  requireSuperAdmin,
  sendAdminRegistrationStatusEmail,
});

// --------------------------------------------------
// ADMIN SECURITY - READ
// --------------------------------------------------

// PDF security and public education routes are kept in a dedicated section module.
require("./sections/pdfSecurity")(app, {
  DEFAULT_PERCENTAGE,
  PDF_SLOTS,
  PDF_SLOT_ORDER,
  ProtectedPdf,
  SEMESTER_SLOT_KEYS,
  calculateCgpa,
  findSlotKeyByFileName,
  getPdfByFileName,
  getPdfSecuritySettings,
  hashPassword,
  isEffectivelyProtected,
  isKnownSemesterSlot,
  multer,
  parsePercentage,
  parseSgpa,
  requireAdmin,
  upload,
  verifyPdfPassword
});

// Error Handler
// --------------------------------------------------

app.use(
  (
    error,
    _req,
    res,
    _next
  ) => {
    if (
      error instanceof
      multer.MulterError
    ) {
      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {
        return res.status(400).json({
          message:
            error.field === "attachment"
              ? "File size limit is 2 MB for announcement attachments."
              : "PDF size limit is 10 MB.",
        });
      }

      return res.status(400).json({
        message:
          error.message,
      });
    }

    if (
      error?.message ===
      "Only PDF files are allowed."
    ) {
      return res.status(400).json({
        message:
          error.message,
      });
    }

    if (
      error?.message ===
      "Announcement attachment must be a PDF, PNG, JPG, or WebP file."
    ) {
      return res.status(400).json({ message: error.message });
    }

    if (error?.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "File size limit is 2 MB for announcement attachments." });
    }

    console.error(
      "Unhandled server error:",
      error
    );

    return res.status(500).json({
      message:
        "Internal server error.",
    });
  }
);

// --------------------------------------------------
// Start Server
// --------------------------------------------------

app.listen(
  PORT,
  () => {
    console.log(
      `Backend server running on http://localhost:${PORT}`
    );
  }
);
 

