export type AnnouncementUploadOptions = {
  title: string
  message: string
  priority: string
  expiry: string
  file: File | null
}

export function buildAnnouncementFormData(
  options: AnnouncementUploadOptions,
): FormData {
  if (options.file) {
    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/webp",
    ]

    if (!allowedTypes.includes(options.file.type)) {
      throw new Error("Choose a PDF, PNG, JPG, or WebP file.")
    }

    if (options.file.size > 2 * 1024 * 1024) {
      throw new Error("Attachment must be 2 MB or smaller.")
    }
  }

  // Backend expects multipart/form-data with the uploaded file in req.file.
  const formData = new FormData()

  formData.append("title", options.title)
  formData.append("message", options.message)
  formData.append("priority", options.priority)

  formData.append(
    "expiresAt",
    options.expiry
      ? new Date(`${options.expiry}T23:59:59`).toISOString()
      : "",
  )

  if (options.file) {
    formData.append("attachment", options.file)
  }

  return formData
}