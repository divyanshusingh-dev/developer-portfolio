import type { AdminUser } from "../components/AdminManagement"

/** Filters administrator records by name, email, and status. */
export function getFilteredAdmins(
  registeredAdmins: AdminUser[],
  search: string,
  statusFilter: string,
): AdminUser[] {
  const query = search.trim().toLowerCase()
  return registeredAdmins.filter((user) => {
    const matchesQuery =
      !query ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    return matchesQuery && matchesStatus
  })
}

