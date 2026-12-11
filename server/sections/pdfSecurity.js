// PDF security and public education API routes. Shared models, helpers and middleware
// are injected by server/index.js so the original validation and behavior stay intact.
module.exports = function registerPdfSecurityRoutes(app, dependencies) {
  const { DEFAULT_PERCENTAGE,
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
    verifyPdfPassword } = dependencies;

app.get(
  "/api/admin/security",
  requireAdmin,
  async (_req, res) => {
    try {
      const settings =
        await getPdfSecuritySettings();

      const documents =
        await ProtectedPdf.find(
          {},
          {
            fileName: 1,
            displayName: 1,
            mimeType: 1,
            sizeBytes: 1,
            createdAt: 1,
            updatedAt: 1,
          }
        ).lean();

      const documentMap =
        new Map(
          documents.map(
            (document) => [
              document.fileName,
              document,
            ]
          )
        );

      const files =
        PDF_SLOT_ORDER.map(
          (slotKey) => {
            const slot =
              PDF_SLOTS[
                slotKey
              ];

            const setting =
              settings.files.find(
                (file) =>
                  file.fileName ===
                  slot.fileName
              );

            const document =
              documentMap.get(
                slot.fileName
              );

            return {
              slot: slotKey,

              fileName:
                slot.fileName,

              displayName:
                slot.displayName,

              isSemester:
                isKnownSemesterSlot(
                  slotKey
                ),

              protected:
                Boolean(
                  setting?.protected
                ),

              enabled:
                setting?.enabled !==
                false,

              effectiveProtected:
                Boolean(
                  settings.masterProtected &&
                    setting?.protected
                ),

              sgpa:
                typeof setting?.sgpa ===
                "number"
                  ? setting.sgpa
                  : null,

              sizeBytes:
                document?.sizeBytes ||
                0,

              uploadedAt:
                document?.updatedAt ||
                document?.createdAt ||
                null,

              builtIn: true,

              hasFile:
                Boolean(document),

              available:
                Boolean(
                  document &&
                    setting?.enabled !==
                      false
                ),
            };
          }
        );

      return res.json({
        masterProtected:
          Boolean(
            settings.masterProtected
          ),

        files,

        overallCgpa:
          calculateCgpa(
            settings
          ),
      });
    } catch (error) {
      console.error(
        "Admin security read error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load PDF security settings.",
      });
    }
  }
);

// --------------------------------------------------
// MASTER PROTECTION
// --------------------------------------------------

app.patch(
  "/api/admin/security/master",
  requireAdmin,
  async (req, res) => {
    try {
      const settings =
        await getPdfSecuritySettings();

      settings.masterProtected =
        Boolean(
          req.body?.protected
        );

      await settings.save();

      return res.json({
        success: true,

        masterProtected:
          settings.masterProtected,

        message:
          settings.masterProtected
            ? "Password protection enabled for all PDFs."
            : "Password protection disabled for all PDFs.",
      });
    } catch (error) {
      console.error(
        "Master protection error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update master protection.",
      });
    }
  }
);

// --------------------------------------------------
// INDIVIDUAL PROTECTION
// --------------------------------------------------

app.patch(
  "/api/admin/security/pdf/:fileName",
  requireAdmin,
  async (req, res) => {
    try {
      const fileName =
        decodeURIComponent(
          req.params.fileName
        );

      const settings =
        await getPdfSecuritySettings();

      const target =
        settings.files.find(
          (file) =>
            file.fileName ===
            fileName
        );

      if (!target) {
        return res.status(404).json({
          message:
            "PDF slot not found.",
        });
      }

      target.protected =
        Boolean(
          req.body?.protected
        );

      await settings.save();

      const slotKey =
        findSlotKeyByFileName(
          fileName
        );

      return res.json({
        success: true,

        fileName,

        protected:
          target.protected,

        message: `${
          slotKey
            ? PDF_SLOTS[
                slotKey
              ].displayName
            : fileName
        } protection ${
          target.protected
            ? "enabled"
            : "disabled"
        }.`,
      });
    } catch (error) {
      console.error(
        "Individual protection error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update PDF protection.",
      });
    }
  }
);

// --------------------------------------------------
// ENABLE / DISABLE PORTFOLIO SLOT
// --------------------------------------------------

app.patch(
  "/api/admin/security/slot/:slotKey/enabled",
  requireAdmin,
  async (req, res) => {
    try {
      const slotKey =
        String(
          req.params.slotKey ||
            ""
        );

      const slot =
        PDF_SLOTS[slotKey];

      if (!slot) {
        return res.status(404).json({
          message:
            "PDF slot not found.",
        });
      }

      const settings =
        await getPdfSecuritySettings();

      const target =
        settings.files.find(
          (file) =>
            file.fileName ===
            slot.fileName
        );

      if (!target) {
        return res.status(404).json({
          message:
            "PDF slot setting not found.",
        });
      }

      target.enabled =
        Boolean(
          req.body?.enabled
        );

      await settings.save();

      return res.json({
        success: true,

        slot: slotKey,

        enabled:
          target.enabled,

        available:
          target.enabled &&
          Boolean(
            await getPdfByFileName(
              slot.fileName
            )
          ),

        message: `${slot.displayName} is now ${
          target.enabled
            ? "enabled"
            : "disabled"
        } in the portfolio.`,
      });
    } catch (error) {
      console.error(
        "Slot enable/disable error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update PDF slot status.",
      });
    }
  }
);

// --------------------------------------------------
// UPDATE SGPA FOR ONE SEMESTER
// --------------------------------------------------

app.patch(
  "/api/admin/security/slot/:slotKey/sgpa",
  requireAdmin,
  async (req, res) => {
    try {
      const slotKey =
        String(
          req.params.slotKey ||
            ""
        );

      if (
        !isKnownSemesterSlot(
          slotKey
        )
      ) {
        return res.status(400).json({
          message:
            "SGPA can only be updated for semester slots.",
        });
      }

      const parsed =
        parseSgpa(
          req.body?.sgpa
        );

      if (
        parsed === null ||
        Number.isNaN(parsed)
      ) {
        return res.status(400).json({
          message:
            "Enter a valid SGPA between 0 and 10.",
        });
      }

      const settings =
        await getPdfSecuritySettings();

      const fileName =
        PDF_SLOTS[
          slotKey
        ].fileName;

      const target =
        settings.files.find(
          (file) =>
            file.fileName ===
            fileName
        );

      if (!target) {
        return res.status(404).json({
          message:
            "PDF slot setting not found.",
        });
      }

      target.sgpa = parsed;

      await settings.save();

      return res.json({
        success: true,

        slot: slotKey,

        sgpa: parsed,

        overallCgpa:
          calculateCgpa(
            settings
          ),

        message: `${PDF_SLOTS[slotKey].displayName} SGPA saved as ${parsed}.`,
      });
    } catch (error) {
      console.error(
        "SGPA update error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update SGPA.",
      });
    }
  }
);

// --------------------------------------------------
// UPDATE PERCENTAGE FOR CLASS X / CLASS XII
// --------------------------------------------------

app.patch(
  "/api/admin/security/slot/:slotKey/percentage",
  requireAdmin,
  async (req, res) => {
    try {
      const slotKey =
        String(
          req.params.slotKey ||
            ""
        );

      if (
        !Object.prototype.hasOwnProperty.call(
          DEFAULT_PERCENTAGE,
          slotKey
        )
      ) {
        return res.status(400).json({
          message:
            "Percentage can only be updated for Class X or Class XII.",
        });
      }

      const parsed =
        parsePercentage(
          req.body?.percentage
        );

      if (
        parsed === null ||
        Number.isNaN(parsed)
      ) {
        return res.status(400).json({
          message:
            "Enter a valid percentage between 0 and 100.",
        });
      }

      const settings =
        await getPdfSecuritySettings();

      const fileName =
        PDF_SLOTS[
          slotKey
        ].fileName;

      const target =
        settings.files.find(
          (file) =>
            file.fileName ===
            fileName
        );

      if (!target) {
        return res.status(404).json({
          message:
            "PDF slot setting not found.",
        });
      }

      target.percentage =
        parsed;

      await settings.save();

      return res.json({
        success: true,

        slot: slotKey,

        percentage: parsed,

        message: `${PDF_SLOTS[slotKey].displayName} percentage saved as ${parsed}%.`,
      });
    } catch (error) {
      console.error(
        "Percentage update error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update percentage.",
      });
    }
  }
);

// --------------------------------------------------
// UPLOAD / REPLACE PDF
// --------------------------------------------------

app.post(
  "/api/admin/pdf/upload",
  requireAdmin,
  upload.single("pdf"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message:
            "Please select a PDF file.",
        });
      }

      const slotKey =
        String(
          req.body?.slot || ""
        ).trim();

      const slot =
        PDF_SLOTS[slotKey];

      if (!slot) {
        return res.status(400).json({
          message:
            "Please select a valid PDF slot.",
        });
      }

      const protectedValue =
        String(
          req.body?.protected
        ) !== "false";

      const uploadPassword =
        String(
          req.body?.password ||
            ""
        );

      if (
        protectedValue &&
        !uploadPassword.trim()
      ) {
        return res.status(400).json({
          message:
            "Password is required when protection is ON.",
        });
      }

      const settings =
        await getPdfSecuritySettings();

      const existingSetting =
        settings.files.find(
          (file) =>
            file.fileName ===
            slot.fileName
        );

      let sgpa =
        existingSetting?.sgpa ??
        null;

      let percentage =
        existingSetting?.percentage ??
        null;

      if (
        Object.prototype.hasOwnProperty.call(
          DEFAULT_PERCENTAGE,
          slotKey
        )
      ) {
        const submittedPercentage =
          parsePercentage(
            req.body?.percentage
          );

        if (
          submittedPercentage !==
          null
        ) {
          if (
            Number.isNaN(
              submittedPercentage
            )
          ) {
            return res.status(400).json({
              message:
                "Percentage must be between 0 and 100.",
            });
          }

          percentage =
            submittedPercentage;
        }

        if (
          percentage === null
        ) {
          percentage =
            DEFAULT_PERCENTAGE[
              slotKey
            ];
        }
      }

      if (
        isKnownSemesterSlot(
          slotKey
        )
      ) {
        const submittedSgpa =
          parseSgpa(
            req.body?.sgpa
          );

        if (
          submittedSgpa !==
          null
        ) {
          if (
            Number.isNaN(
              submittedSgpa
            )
          ) {
            return res.status(400).json({
              message:
                "SGPA must be between 0 and 10.",
            });
          }

          sgpa =
            submittedSgpa;
        }

        if (sgpa === null) {
          return res.status(400).json({
            message: `${slot.displayName} requires an SGPA between 0 and 10.`,
          });
        }
      }

      const passwordData =
        protectedValue
          ? hashPassword(
              uploadPassword
            )
          : {
              hash: "",
              salt: "",
            };

      const existing =
        await ProtectedPdf.findOne({
          fileName:
            slot.fileName,
        });

      if (existing) {
        existing.displayName =
          slot.displayName;

        existing.mimeType =
          "application/pdf";

        existing.sizeBytes =
          req.file.buffer.length;

        existing.data =
          req.file.buffer;

        existing.passwordHash =
          passwordData.hash;

        existing.passwordSalt =
          passwordData.salt;

        await existing.save();
      } else {
        await ProtectedPdf.create({
          fileName:
            slot.fileName,

          displayName:
            slot.displayName,

          mimeType:
            "application/pdf",

          sizeBytes:
            req.file.buffer.length,

          data:
            req.file.buffer,

          passwordHash:
            passwordData.hash,

          passwordSalt:
            passwordData.salt,
        });
      }

      const setting =
        settings.files.find(
          (file) =>
            file.fileName ===
            slot.fileName
        );

      if (setting) {
        setting.protected =
          protectedValue;

        setting.enabled =
          true;

        if (
          isKnownSemesterSlot(
            slotKey
          )
        ) {
          setting.sgpa =
            sgpa;
        } else if (
          Object.prototype.hasOwnProperty.call(
            DEFAULT_PERCENTAGE,
            slotKey
          )
        ) {
          setting.percentage =
            percentage;
        } else {
          setting.percentage =
            null;
        }
      } else {
        settings.files.push({
          fileName:
            slot.fileName,

          protected:
            protectedValue,

          enabled: true,

          sgpa:
            isKnownSemesterSlot(
              slotKey
            )
              ? sgpa
              : null,

          percentage:
            Object.prototype.hasOwnProperty.call(
              DEFAULT_PERCENTAGE,
              slotKey
            )
              ? percentage
              : null,
        });
      }

      await settings.save();

      return res.status(201).json({
        success: true,

        replaced:
          Boolean(existing),

        message:
          existing
            ? `${slot.displayName} replaced successfully.`
            : `${slot.displayName} uploaded successfully.`,

        file: {
          slot: slotKey,

          fileName:
            slot.fileName,

          displayName:
            slot.displayName,

          protected:
            protectedValue,

          enabled: true,

          sgpa:
            isKnownSemesterSlot(
              slotKey
            )
              ? sgpa
              : null,

          percentage:
            Object.prototype.hasOwnProperty.call(
              DEFAULT_PERCENTAGE,
              slotKey
            )
              ? percentage
              : null,

          effectiveProtected:
            Boolean(
              settings.masterProtected
            ) &&
            protectedValue,

          sizeBytes:
            req.file.buffer.length,

          overallCgpa:
            calculateCgpa(
              settings
            ),
        },
      });
    } catch (error) {
      console.error(
        "PDF upload error:",
        error
      );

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
              "PDF size limit is 10 MB.",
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

      return res.status(500).json({
        message:
          "Unable to upload PDF.",
      });
    }
  }
);

// --------------------------------------------------
// CHANGE PASSWORD FOR ONE PDF
// --------------------------------------------------

app.patch(
  "/api/admin/security/password/:fileName",
  requireAdmin,
  async (req, res) => {
    try {
      const fileName =
        decodeURIComponent(
          req.params.fileName
        );

      const newPassword =
        String(
          req.body?.password ||
            ""
        ).trim();

      if (!newPassword) {
        return res.status(400).json({
          message:
            "New password is required.",
        });
      }

      if (
        newPassword.length < 4
      ) {
        return res.status(400).json({
          message:
            "Password must be at least 4 characters.",
        });
      }

      const file =
        await getPdfByFileName(
          fileName
        );

      if (!file) {
        return res.status(404).json({
          message:
            "PDF is not uploaded yet.",
        });
      }

      const passwordData =
        hashPassword(
          newPassword
        );

      file.passwordHash =
        passwordData.hash;

      file.passwordSalt =
        passwordData.salt;

      await file.save();

      return res.json({
        success: true,

        message: `${file.displayName} password changed successfully.`,
      });
    } catch (error) {
      console.error(
        "Individual password change error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to change PDF password.",
      });
    }
  }
);

// --------------------------------------------------
// CHANGE PASSWORD FOR ALL UPLOADED PDFs
// --------------------------------------------------

app.patch(
  "/api/admin/security/password/all",
  requireAdmin,
  async (req, res) => {
    try {
      const newPassword =
        String(
          req.body?.password ||
            ""
        ).trim();

      if (!newPassword) {
        return res.status(400).json({
          message:
            "New password is required.",
        });
      }

      if (
        newPassword.length < 4
      ) {
        return res.status(400).json({
          message:
            "Password must be at least 4 characters.",
        });
      }

      const passwordData =
        hashPassword(
          newPassword
        );

      const files =
        await ProtectedPdf.find(
          {}
        );

      if (files.length === 0) {
        return res.status(400).json({
          message:
            "No uploaded PDFs found.",
        });
      }

      for (
        const file of files
      ) {
        file.passwordHash =
          passwordData.hash;

        file.passwordSalt =
          passwordData.salt;

        await file.save();
      }

      return res.json({
        success: true,

        updatedCount:
          files.length,

        message:
          `Password changed for ${files.length} uploaded PDF${
            files.length === 1
              ? ""
              : "s"
          }.`,
      });
    } catch (error) {
      console.error(
        "All password change error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to change passwords for all PDFs.",
      });
    }
  }
);

// --------------------------------------------------
// ADMIN PDF DOWNLOAD
// --------------------------------------------------

function sendPdf(
  res,
  file,
  inline
) {
  res.setHeader(
    "Content-Type",
    "application/pdf"
  );

  res.setHeader(
    "Content-Disposition",
    `${
      inline
        ? "inline"
        : "attachment"
    }; filename="${file.fileName}"`
  );

  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  return res.send(
    file.data
  );
}

app.get(
  "/api/admin/pdf/:fileName",
  requireAdmin,
  async (req, res) => {
    try {
      const fileName =
        decodeURIComponent(
          req.params.fileName
        );

      const file =
        await getPdfByFileName(
          fileName
        );

      if (!file) {
        return res.status(404).json({
          message:
            "PDF is not uploaded yet.",
        });
      }

      return sendPdf(
        res,
        file,
        false
      );
    } catch (error) {
      console.error(
        "Admin PDF download error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to download PDF.",
      });
    }
  }
);

// --------------------------------------------------
// ADMIN PDF PREVIEW
// --------------------------------------------------

app.get(
  "/api/admin/pdf/preview/:fileName",
  requireAdmin,
  async (req, res) => {
    try {
      const fileName =
        decodeURIComponent(
          req.params.fileName
        );

      const file =
        await getPdfByFileName(
          fileName
        );

      if (!file) {
        return res.status(404).json({
          message:
            "PDF is not uploaded yet.",
        });
      }

      return sendPdf(
        res,
        file,
        true
      );
    } catch (error) {
      console.error(
        "Admin PDF preview error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to preview PDF.",
      });
    }
  }
);

// --------------------------------------------------
// DELETE PDF FROM SLOT
// --------------------------------------------------

app.delete(
  "/api/admin/pdf/:fileName",
  requireAdmin,
  async (req, res) => {
    try {
      const fileName =
        decodeURIComponent(
          req.params.fileName
        );

      const slotKey =
        findSlotKeyByFileName(
          fileName
        );

      if (!slotKey) {
        return res.status(404).json({
          message:
            "PDF slot not found.",
        });
      }

      const deleted =
        await ProtectedPdf.findOneAndDelete(
          {
            fileName,
          }
        );

      if (!deleted) {
        return res.status(404).json({
          message:
            "PDF is not uploaded yet.",
        });
      }

      return res.json({
        success: true,

        message: `${PDF_SLOTS[slotKey].displayName} PDF deleted successfully.`,

        slot: slotKey,

        fileName,
      });
    } catch (error) {
      console.error(
        "PDF delete error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to delete PDF.",
      });
    }
  }
);

// --------------------------------------------------
// PUBLIC EDUCATION DATA
// --------------------------------------------------

app.get(
  "/api/public/education",
  async (_req, res) => {
    try {
      const settings =
        await getPdfSecuritySettings();

      const documents =
        await ProtectedPdf.find(
          {},
          {
            fileName: 1,
          }
        ).lean();

      const fileSet =
        new Set(
          documents.map(
            (document) =>
              document.fileName
          )
        );

      const semesters =
        SEMESTER_SLOT_KEYS.map(
          (slotKey) => {
            const slot =
              PDF_SLOTS[
                slotKey
              ];

            const setting =
              settings.files.find(
                (item) =>
                  item.fileName ===
                  slot.fileName
              );

            const hasFile =
              fileSet.has(
                slot.fileName
              );

            return {
              slot: slotKey,

              name:
                slot.displayName,

              fileName:
                slot.fileName,

              sgpa:
                typeof setting?.sgpa ===
                "number"
                  ? setting.sgpa
                  : null,

              enabled:
                setting?.enabled !==
                false,

              hasFile,

              available:
                hasFile &&
                setting?.enabled !==
                  false,
            };
          }
        );

      const classMarksheets =
        [
          "classX",
          "classXII",
        ].map(
          (slotKey) => {
            const slot =
              PDF_SLOTS[
                slotKey
              ];

            const setting =
              settings.files.find(
                (item) =>
                  item.fileName ===
                  slot.fileName
              );

            const hasFile =
              fileSet.has(
                slot.fileName
              );

            return {
              slot: slotKey,

              name:
                slot.displayName,

              fileName:
                slot.fileName,

              percentage:
                typeof setting?.percentage ===
                "number"
                  ? setting.percentage
                  : null,

              enabled:
                setting?.enabled !==
                false,

              hasFile,

              available:
                hasFile &&
                setting?.enabled !==
                  false,
            };
          }
        );

      // The Education frontend expects these two top-level percentage fields.
      // Derive them from the same settings used by the admin panel so saved
      // percentages are displayed publicly instead of always falling back.
      const class10Percentage =
        classMarksheets.find(
          (item) => item.slot === "classX"
        )?.percentage ?? DEFAULT_PERCENTAGE.classX;

      const class12Percentage =
        classMarksheets.find(
          (item) => item.slot === "classXII"
        )?.percentage ?? DEFAULT_PERCENTAGE.classXII;

      return res.json({
        semesters,
        classMarksheets,
        class10Percentage,
        class12Percentage,
        overallCgpa: calculateCgpa(settings),
      });
    } catch (error) {
      console.error(
        "Public education data error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load education data.",
      });
    }
  }
);

// --------------------------------------------------
// PUBLIC PDF STATUS
// --------------------------------------------------


// --------------------------------------------------
// PUBLIC PDF STATUS
// --------------------------------------------------

app.get(
  "/api/protected-pdf/status/:fileName",
  async (req, res) => {
    console.log(
      "[PDF STATUS ROUTE HIT]",
      req.method,
      req.originalUrl
    );

    try {
      const fileName = decodeURIComponent(
        req.params.fileName
      );

      // Check whether PDF exists in database
      const file = await getPdfByFileName(fileName);

      // Get PDF security settings
      const settings = await getPdfSecuritySettings();

      const fileSetting = settings.files.find(
        (item) => item.fileName === fileName
      );

      // Find matching PDF slot
      const slotKey = findSlotKeyByFileName(fileName);

      // PDF is not uploaded
      // Return 200 instead of 404
      if (!file) {
        return res.status(200).json({
          success: true,
          fileName,
          protected: Boolean(
            settings.masterProtected &&
            fileSetting?.protected
          ),
          enabled: fileSetting?.enabled !== false,
          available: false,
          hasFile: false,
          displayName: slotKey
            ? PDF_SLOTS[slotKey].displayName
            : fileName,
          slot: slotKey || null,
          message: "PDF has not been uploaded yet.",
        });
      }

      // PDF exists
      const protectedNow = Boolean(
        settings.masterProtected &&
        fileSetting?.protected
      );

      const enabledNow =
        fileSetting?.enabled !== false;

      return res.status(200).json({
        success: true,
        fileName,
        protected: protectedNow,
        enabled: enabledNow,
        available: enabledNow,
        hasFile: true,
        displayName:
          file.displayName || fileName,
        slot: slotKey || null,
      });
    } catch (error) {
      console.error(
        "PDF status error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to check PDF protection status.",
      });
    }
  }
);


// --------------------------------------------------
// PUBLIC PDF DOWNLOAD
// --------------------------------------------------

app.post(
  "/api/protected-pdf",
  async (req, res) => {
    try {
      const fileName =
        String(
          req.body?.fileName ||
            ""
        ).trim();

      const password =
        String(
          req.body?.password ||
            ""
        );

      if (!fileName) {
        return res.status(400).json({
          message:
            "PDF file name is required.",
        });
      }

      const file =
        await getPdfByFileName(
          fileName
        );

      if (!file) {
        return res.status(404).json({
          message:
            "PDF not found.",
        });
      }

      const settings =
        await getPdfSecuritySettings();

      const setting =
        settings.files.find(
          (item) =>
            item.fileName ===
            fileName
        );

      if (
        setting?.enabled ===
        false
      ) {
        return res.status(404).json({
          message:
            "This PDF is currently disabled.",
        });
      }

      const protectedNow =
        await isEffectivelyProtected(
          fileName
        );

      if (protectedNow) {
        const validPassword =
          await verifyPdfPassword(
            file,
            password,
            fileName
          );

        if (!validPassword) {
          return res.status(401).json({
            message:
              "Incorrect PDF password.",
          });
        }
      }

      return sendPdf(
        res,
        file,
        false
      );
    } catch (error) {
      console.error(
        "Protected PDF error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to download PDF.",
      });
    }
  }
);

// --------------------------------------------------
};
