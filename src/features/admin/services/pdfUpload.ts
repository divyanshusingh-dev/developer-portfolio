
type UploadAdminPdfOptions = {
  apiBase: string
  file: File
  slot: string
  password: string
  protected: boolean
  sgpa?: string
  percentage?: string
  adminPassword: string
  adminEmail: string
}

type UploadAdminPdfResponse = {
  message?: string
}

export async function uploadAdminPdf(
  options: UploadAdminPdfOptions,
): Promise<UploadAdminPdfResponse> {
  const formData = new FormData()

  formData.append("pdf", options.file)
  formData.append("slot", options.slot)
  formData.append("password", options.password)
  formData.append(
    "protected",
    options.protected ? "true" : "false",
  )

  if (options.sgpa !== undefined) {
    formData.append("sgpa", options.sgpa)
  }

  if (options.percentage !== undefined) {
    formData.append("percentage", options.percentage)
  }

  const response = await fetch(
    `${options.apiBase}/api/admin/pdf/upload`,
    {
      method: "POST",
      headers: {
        "X-Admin-Password": options.adminPassword,
        "X-Admin-Email": options.adminEmail,
      },
      body: formData,
    },
  )

  const data = (await response.json()) as UploadAdminPdfResponse

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to upload PDF.",
    )
  }

  return data
}
