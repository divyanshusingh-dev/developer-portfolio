import type { AdminUser } from "../components/AdminManagement"

/** Build the administrator CSV using the same columns and escaping as the admin panel. */
export function buildAdminReportCsv(users: AdminUser[]): string {
  const rows = [
    ["Name", "Email", "Role", "Status", "Created At", "Updated At"],
    ...users.map((user) => [user.name, user.email, user.role, user.status, user.createdAt, user.updatedAt]),
  ]
  return rows
    .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\r\n")
}

