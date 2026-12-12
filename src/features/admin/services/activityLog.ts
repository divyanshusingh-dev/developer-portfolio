import type { ActivityLogEntry } from "../components/AdminManagement"

const ACTIVITY_LOG_STORAGE_KEY = "admin_panel_activity_log"
const SEEN_PENDING_STORAGE_KEY = "admin_panel_seen_pending"

/**
 * Read the locally saved activity history,
 * tolerating unavailable or malformed storage.
 */
export function loadActivityLog(): ActivityLogEntry[] {
  try {
    const stored = localStorage.getItem(ACTIVITY_LOG_STORAGE_KEY)

    if (!stored) {
      return []
    }

    const parsed: unknown = JSON.parse(stored)

    return Array.isArray(parsed)
      ? (parsed.slice(0, 30) as ActivityLogEntry[])
      : []
  } catch {
    return []
  }
}

/**
 * Read the number of pending requests already
 * acknowledged by the current browser.
 */
export function loadSeenPendingCount(): number {
  try {
    return Number(
      localStorage.getItem(SEEN_PENDING_STORAGE_KEY) || "0",
    )
  } catch {
    return 0
  }
}

// Create Activity Log Entry
export function createActivityLogEntry(
  action: string,
  detail: string,
): ActivityLogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    detail,
    at: new Date().toISOString(),
  }
}

// Save Activity Log
export function saveActivityLog(
  entries: ActivityLogEntry[],
): void {
  try {
    localStorage.setItem(
      ACTIVITY_LOG_STORAGE_KEY,
      JSON.stringify(entries),
    )
  } catch {
    // Storage may be unavailable; the in-memory activity log still works.
  }
}

// Save Seen Pending Count
export function saveSeenPendingCount(count: number): void {
  try {
    localStorage.setItem(
      SEEN_PENDING_STORAGE_KEY,
      String(count),
    )
  } catch {
    // Storage may be unavailable; the in-memory notification state still works.
  }
}