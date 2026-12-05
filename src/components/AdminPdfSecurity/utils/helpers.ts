import type { Announcement } from "./types"
import { API_BASE } from "./constants"

async function readApiResponse(response: Response): Promise<any> {
  const responseText = await response.text()
  if (!responseText.trim()) return {}

  try {
    return JSON.parse(responseText)
  } catch {
    const endpointHint = response.url || "the API endpoint"
    if (responseText.trimStart().startsWith("<")) {
      throw new Error(
        `The server returned an HTML page instead of JSON (${response.status}). Check that the latest backend is deployed and the API route exists: ${endpointHint}`,
      )
    }
    throw new Error(`The server returned an invalid response (${response.status}).`)
  }
}

function normalizeAnnouncement(raw: any): Announcement {
  const rawAttachment = raw?.attachment
  const attachmentUrl = typeof rawAttachment?.url === "string"
    ? (rawAttachment.url.startsWith("http") ? rawAttachment.url : `${API_BASE}${rawAttachment.url}`)
    : ""

  return {
    ...raw,
    id: String(raw?.id ?? raw?._id ?? ""),
    title: String(raw?.title ?? ""),
    message: String(raw?.message ?? ""),
    priority: raw?.priority === "urgent" || raw?.priority === "important" ? raw.priority : "normal",
    createdAt: String(raw?.createdAt ?? new Date().toISOString()),
    expiresAt: raw?.expiresAt ? String(raw.expiresAt) : null,
    // Supports the common API shapes used for creator metadata. The backend
    // must populate these fields from the authenticated admin, never the form.
    createdById: String(
      raw?.createdById ?? raw?.createdBy?._id ?? raw?.createdBy?.id ?? raw?.postedBy?._id ?? "",
    ),
    createdByName: String(
      raw?.createdByName ||
      raw?.postedByName ||
      raw?.createdBy?.name ||
      raw?.postedBy?.name ||
      raw?.adminName ||
      (typeof raw?.createdBy === "string" && !raw.createdBy.includes("@") ? raw.createdBy : "") ||
      "Unknown admin",
    ),
    createdByEmail: String(
      raw?.createdByEmail ?? raw?.postedByEmail ?? raw?.createdBy?.email ?? raw?.postedBy?.email ?? raw?.adminEmail ?? "",
    ).toLowerCase(),
    createdByRole: String(
      raw?.createdByRole ?? raw?.postedByRole ?? raw?.createdBy?.role ?? raw?.postedBy?.role ?? "admin",
    ),
    attachment: rawAttachment && attachmentUrl ? {
      fileName: String(rawAttachment.name || rawAttachment.originalName || "attachment"),
      mimeType: String(rawAttachment.mimeType || "application/octet-stream"),
      sizeBytes: Number(rawAttachment.sizeBytes || 0),
      url: attachmentUrl,
    } : null,
  }
}

function formatFileSize(bytes: number) {
  if (!bytes) return "Not available"
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDate(value: string | null) {
  if (!value) return "Not updated"

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

export { readApiResponse, normalizeAnnouncement, formatFileSize, formatDate }
