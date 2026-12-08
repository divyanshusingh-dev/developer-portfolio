
import { API_BASE } from "../config/config"
import type { Announcement } from "../types/types"

export async function readApiResponse(response: Response): Promise<unknown> {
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

type ApiRecord = Record<string, unknown>

function asRecord(value: unknown): ApiRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as ApiRecord
    : {}
}

export function normalizeAnnouncement(value: unknown): Announcement {
  const raw = asRecord(value)
  const rawAttachment = asRecord(raw.attachment)

  const attachmentUrl = typeof rawAttachment.url === "string"
    ? (rawAttachment.url.startsWith("http")
        ? rawAttachment.url
        : `${API_BASE}${rawAttachment.url}`)
    : ""

  return {
    ...raw,
    id: String(raw.id ?? raw._id ?? ""),
    title: String(raw.title ?? ""),
    message: String(raw.message ?? ""),
    priority:
      raw.priority === "urgent" || raw.priority === "important"
        ? raw.priority
        : "normal",
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    expiresAt: raw.expiresAt ? String(raw.expiresAt) : null,

    createdById: String(
      raw.createdById ??
      asRecord(raw.createdBy)._id ??
      asRecord(raw.createdBy).id ??
      asRecord(raw.postedBy)._id ??
      "",
    ),

    createdByName: String(
      raw.createdByName ||
      raw.postedByName ||
      asRecord(raw.createdBy).name ||
      asRecord(raw.postedBy).name ||
      raw.adminName ||
      (typeof raw.createdBy === "string" && !raw.createdBy.includes("@")
        ? raw.createdBy
        : "") ||
      "Unknown admin",
    ),

    createdByEmail: String(
      raw.createdByEmail ??
      raw.postedByEmail ??
      asRecord(raw.createdBy).email ??
      asRecord(raw.postedBy).email ??
      raw.adminEmail ??
      "",
    ).toLowerCase(),

    createdByRole: String(
      raw.createdByRole ??
      raw.postedByRole ??
      asRecord(raw.createdBy).role ??
      asRecord(raw.postedBy).role ??
      "admin",
    ),

    attachment: attachmentUrl
      ? {
          fileName: String(
            rawAttachment.name || rawAttachment.originalName || "attachment",
          ),
          mimeType: String(
            rawAttachment.mimeType || "application/octet-stream",
          ),
          sizeBytes: Number(rawAttachment.sizeBytes || 0),
          url: attachmentUrl,
        }
      : null,
  }
}

export function formatFileSize(bytes: number): string {
  if (!bytes) return "Not available"

  if (bytes < 1024) return `${bytes} B`

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatDate(value: string | null): string {
  if (!value) return "Not updated"

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

