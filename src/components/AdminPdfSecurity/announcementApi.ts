import { normalizeAnnouncement, readApiResponse } from "./utils"
import type { Announcement } from "./types"

type ApiHeaders = Record<string, string>
type ApiResult = { message?: string }

export async function fetchAnnouncements(apiBase: string): Promise<Announcement[]> {
  const response = await fetch(`${apiBase}/api/announcements`, {
    headers: { Accept: "application/json" },
  })
  const data = await readApiResponse(response)
  if (!response.ok) {
    throw new Error(data.message || `Unable to load announcements (HTTP ${response.status}).`)
  }
  const parsed = Array.isArray(data.announcements)
    ? data.announcements.map(normalizeAnnouncement).filter((item: Announcement) => item.id)
    : []
  return parsed.slice(0, 50)
}

export async function publishAnnouncement(
  apiBase: string,
  body: FormData,
  headers: ApiHeaders,
): Promise<ApiResult> {
  const response = await fetch(`${apiBase}/api/admin/announcements`, {
    method: "POST",
    headers,
    body,
  })
  const data = await readApiResponse(response)
  if (!response.ok) {
    throw new Error(data.message || `Unable to publish announcement (HTTP ${response.status}).`)
  }
  return data
}

export async function removeAnnouncement(
  apiBase: string,
  id: string,
  headers: ApiHeaders,
): Promise<ApiResult> {
  const response = await fetch(`${apiBase}/api/admin/announcements/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers,
  })
  const data = await readApiResponse(response)
  if (!response.ok) {
    throw new Error(data.message || `Unable to delete announcement (HTTP ${response.status}).`)
  }
  return data
}
