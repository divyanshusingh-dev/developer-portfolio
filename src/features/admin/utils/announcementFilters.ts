import type { Announcement } from "../types/types"

type AnnouncementFilters = {
  search: string
  priority: string
  date: string
  dateFrom: string
  dateTo: string
  admin: string
  status: string
}

/** Builds the active list, filtered archive, and admin filter options. */
export function getAnnouncementViewData(
  announcements: Announcement[],
  filters: AnnouncementFilters,
) {
  const visibleAnnouncements = announcements.filter(
    (item) => !item.expiresAt || new Date(item.expiresAt).getTime() >= Date.now(),
  )

  const filteredAnnouncements = announcements.filter((item) => {
    const now = new Date()
    const created = new Date(item.createdAt)
    const expiry = item.expiresAt ? new Date(item.expiresAt) : null
    const expired = Boolean(expiry && expiry.getTime() < now.getTime())
    const query = filters.search.trim().toLowerCase()
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.message.toLowerCase().includes(query)
    const matchesPriority = filters.priority === "all" || item.priority === filters.priority
    const matchesStatus =
      filters.status === "all" ||
      (filters.status === "active" ? !expired : expired)

    let matchesDate = true
    if (filters.date === "today") {
      matchesDate = created.toDateString() === now.toDateString()
    } else if (filters.date === "7" || filters.date === "30") {
      const days = Number(filters.date)
      const start = new Date(now)
      start.setDate(start.getDate() - days)
      start.setHours(0, 0, 0, 0)
      matchesDate = created >= start && created <= now
    } else if (filters.date === "custom") {
      const from = filters.dateFrom ? new Date(`${filters.dateFrom}T00:00:00`) : null
      const to = filters.dateTo ? new Date(`${filters.dateTo}T23:59:59.999`) : null
      matchesDate = (!from || created >= from) && (!to || created <= to)
    }

    const adminKey = item.createdByEmail || item.createdById || item.createdByName
    const matchesAdmin = filters.admin === "all" || adminKey === filters.admin
    return matchesSearch && matchesPriority && matchesDate && matchesAdmin && matchesStatus
  })

  const announcementAdminOptions = Array.from(
    new Map(
      announcements.map((item) => [
        item.createdByEmail || item.createdById || item.createdByName,
        item,
      ]),
    ).entries(),
  )

  return { visibleAnnouncements, filteredAnnouncements, announcementAdminOptions }
}

