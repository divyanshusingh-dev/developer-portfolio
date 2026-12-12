import { normalizeAnnouncement, readApiResponse } from "../utils/utils"
import type { Announcement } from "../types/types"

type ApiHeaders = Record<string, string>

type ApiResult = {
  message?: string
  [key: string]: unknown
}

function asApiRecord(value: unknown): Record<string, unknown> {
  if (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  ) {
    return value as Record<string, unknown>
  }

  return {}
}

// Fetch Announcements
export async function fetchAnnouncements(
  apiBase: string,
): Promise<Announcement[]> {
  const response = await fetch(`${apiBase}/api/announcements`, {
    headers: {
      Accept: "application/json",
    },
  })

  const data = asApiRecord(await readApiResponse(response))

  if (!response.ok) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : `Unable to load announcements (HTTP ${response.status}).`,
    )
  }

  const parsed: Announcement[] = Array.isArray(data.announcements)
    ? data.announcements
        .map(normalizeAnnouncement)
        .filter((item) => Boolean(item.id))
    : []

  return parsed.slice(0, 50)
}

// Publish Announcement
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

  const data = asApiRecord(await readApiResponse(response))

  if (!response.ok) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : `Unable to publish announcement (HTTP ${response.status}).`,
    )
  }

  return data
}

// Remove Announcement
export async function removeAnnouncement(
  apiBase: string,
  id: string,
  headers: ApiHeaders,
): Promise<ApiResult> {
  const response = await fetch(
    `${apiBase}/api/admin/announcements/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers,
    },
  )

  const data = asApiRecord(await readApiResponse(response))

  if (!response.ok) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : `Unable to delete announcement (HTTP ${response.status}).`,
    )
  }

  return data
}