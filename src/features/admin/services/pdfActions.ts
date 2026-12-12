
import type { PdfSetting } from "../types/types"

async function fetchAdminPdf(
  apiBase: string,
  file: PdfSetting,
  password: string,
  email: string,
  preview: boolean,
): Promise<Blob> {
  if (!file.hasFile) {
    throw new Error(
      `${file.displayName} has not been uploaded yet.`,
    )
  }

  const endpoint = preview
    ? `/api/admin/pdf/preview/${encodeURIComponent(file.fileName)}`
    : `/api/admin/pdf/${encodeURIComponent(file.fileName)}`

  const response = await fetch(`${apiBase}${endpoint}`, {
    headers: {
      "X-Admin-Password": password,
      "X-Admin-Email": email,
    },
  })

  if (!response.ok) {
    let message = preview
      ? "Unable to preview PDF."
      : "Unable to download PDF."

    try {
      const data = await response.json()

      if (data && typeof data.message === "string") {
        message = data.message
      }
    } catch {
      // Keep the fallback message when the server response is not JSON.
    }

    throw new Error(message)
  }

  return response.blob()
}

// Download Admin PDF
export async function downloadAdminPdf(
  apiBase: string,
  file: PdfSetting,
  password: string,
  email: string,
): Promise<void> {
  const blob = await fetchAdminPdf(
    apiBase,
    file,
    password,
    email,
    false,
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  link.href = url
  link.download = file.fileName

  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

// Preview Admin PDF
export async function previewAdminPdf(
  apiBase: string,
  file: PdfSetting,
  password: string,
  email: string,
): Promise<void> {
  const blob = await fetchAdminPdf(
    apiBase,
    file,
    password,
    email,
    true,
  )

  const url = URL.createObjectURL(blob)

  window.open(url, "_blank", "noopener,noreferrer")

  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 60_000)
}
