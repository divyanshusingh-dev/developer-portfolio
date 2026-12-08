import type { Dispatch, SetStateAction } from "react"

export type AdminUser = {
  id: string
  name: string
  email: string
  role: string
  status: string
  createdAt?: string
  updatedAt?: string
}

export type AdminRequest = AdminUser

export type ActivityLogEntry = {
  id: string
  action: string
  detail: string
  at: string
}

export type AdminConfirmation = {
  title: string
  message: string
  confirmLabel: string
  danger?: boolean
  onConfirm: () => void
}

type Props = {
  pendingAdminRequests: AdminRequest[]
  registeredAdmins: AdminUser[]
  adminManagementLoading: boolean
  adminDataLastRefreshed: string | null
  adminSearch: string
  setAdminSearch: (value: string) => void
  adminStatusFilter: string
  setAdminStatusFilter: (value: string) => void
  activityLog: ActivityLogEntry[]
  showActivityLog: boolean
  setShowActivityLog: (value: boolean) => void
  setConfirmationModal: Dispatch<SetStateAction<AdminConfirmation | null>>
  onClearActivityLog: () => void
  onLoadAdminManagement: () => void
  seenPendingCount: number
  onMarkPendingNotificationsSeen: () => void
  onUpdateAdminRequest: (id: string, action: "approve" | "reject") => void
  onUpdateRegisteredAdmin: (id: string, action: "disable" | "enable" | "delete") => void
  onExportAdminReport: () => void
  formatDate: (value: string | null) => string
}

export default function AdminManagement({
  pendingAdminRequests,
  registeredAdmins,
  adminManagementLoading,
  adminDataLastRefreshed,
  adminSearch,
  setAdminSearch,
  adminStatusFilter,
  setAdminStatusFilter,
  activityLog,
  showActivityLog,
  setShowActivityLog,
  setConfirmationModal,
  onClearActivityLog,
  onLoadAdminManagement,
  seenPendingCount,
  onMarkPendingNotificationsSeen,
  onUpdateAdminRequest,
  onUpdateRegisteredAdmin,
  onExportAdminReport,
  formatDate,
}: Props) {
  const query = adminSearch.trim().toLowerCase()
  const filteredAdmins = registeredAdmins.filter((admin) => {
    const matchesSearch = !query || admin.name.toLowerCase().includes(query) || admin.email.toLowerCase().includes(query)
    const matchesStatus = adminStatusFilter === "all" || admin.status === adminStatusFilter
    return matchesSearch && matchesStatus
  })

  const confirm = (title: string, message: string, confirmLabel: string, onConfirm: () => void, danger = false) => {
    setConfirmationModal({ title, message, confirmLabel, onConfirm, danger })
  }

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">Access control</p>
          <h2 className="mt-1 text-xl font-bold">Administrator management</h2>
          <p className="mt-1 text-sm text-slate-500">Review access requests and manage administrator accounts.</p>
          <p className="mt-1 text-xs text-slate-400">Last refreshed: {adminDataLastRefreshed ? formatDate(adminDataLastRefreshed) : "Not yet refreshed"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onLoadAdminManagement} disabled={adminManagementLoading} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50">{adminManagementLoading ? "Refreshingâ€¦" : "Refresh"}</button>
          <button type="button" onClick={onExportAdminReport} className="rounded-xl border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700">Export CSV</button>
        </div>
      </div>

      {pendingAdminRequests.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-amber-900">Pending requests ({pendingAdminRequests.length})</h3>
            {pendingAdminRequests.length > seenPendingCount && <button type="button" onClick={onMarkPendingNotificationsSeen} className="text-xs font-semibold text-amber-800 underline">Mark notifications seen</button>}
          </div>
          <div className="mt-3 space-y-2">
            {pendingAdminRequests.map((request) => (
              <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white p-3">
                <div><p className="text-sm font-semibold">{request.name}</p><p className="text-xs text-slate-500">{request.email}</p></div>
                <div className="flex gap-2">
                  <button type="button" disabled={adminManagementLoading} onClick={() => confirm("Approve admin request?", `Approve access for ${request.name}?`, "Approve", () => onUpdateAdminRequest(request.id, "approve"))} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">Approve</button>
                  <button type="button" disabled={adminManagementLoading} onClick={() => confirm("Reject admin request?", `Reject the request from ${request.name}?`, "Reject", () => onUpdateAdminRequest(request.id, "reject"), true)} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <input value={adminSearch} onChange={(event) => setAdminSearch(event.target.value)} placeholder="Search name or email" className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500" />
        <select value={adminStatusFilter} onChange={(event) => setAdminStatusFilter(event.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm">
          <option value="all">All statuses</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="disabled">Disabled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Administrator</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
          <tbody>{filteredAdmins.map((admin) => (
            <tr key={admin.id} className="border-t border-slate-200">
              <td className="px-4 py-3"><p className="font-semibold">{admin.name}</p><p className="text-xs text-slate-500">{admin.email}</p></td>
              <td className="px-4 py-3 text-slate-600">{admin.role}</td><td className="px-4 py-3 text-slate-600">{admin.status}</td>
              <td className="px-4 py-3"><div className="flex gap-3">
                {admin.status === "disabled" ? <button type="button" onClick={() => confirm("Enable administrator?", `Enable ${admin.name}'s account?`, "Enable", () => onUpdateRegisteredAdmin(admin.id, "enable"))} className="text-xs font-semibold text-emerald-700">Enable</button> : <button type="button" onClick={() => confirm("Disable administrator?", `Disable ${admin.name}'s account?`, "Disable", () => onUpdateRegisteredAdmin(admin.id, "disable"), true)} className="text-xs font-semibold text-amber-700">Disable</button>}
                <button type="button" onClick={() => confirm("Delete administrator?", `Permanently delete ${admin.name}'s account?`, "Delete", () => onUpdateRegisteredAdmin(admin.id, "delete"), true)} className="text-xs font-semibold text-red-700">Delete</button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
        {filteredAdmins.length === 0 && <p className="p-5 text-center text-sm text-slate-500">No administrator records match the current filters.</p>}
      </div>

      <div className="rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold">Admin activity log</h3><p className="text-xs text-slate-500">Recent administrative actions recorded in this browser.</p></div><div className="flex gap-3"><button type="button" onClick={() => setShowActivityLog(!showActivityLog)} className="text-xs font-semibold text-blue-700">{showActivityLog ? "Hide" : "Show"} log ({activityLog.length})</button><button type="button" onClick={() => confirm("Clear activity log?", "This will clear the locally stored activity history.", "Clear log", onClearActivityLog, true)} className="text-xs font-semibold text-red-700">Clear</button></div></div>
        {showActivityLog && <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">{activityLog.length ? activityLog.map((entry) => <div key={entry.id} className="rounded-lg bg-slate-50 p-3"><div className="flex flex-wrap justify-between gap-2"><span className="text-sm font-semibold">{entry.action}</span><time className="text-xs text-slate-500">{formatDate(entry.at)}</time></div><p className="mt-1 text-xs text-slate-600">{entry.detail}</p></div>) : <p className="text-sm text-slate-500">No activity recorded.</p>}</div>}
      </div>
    </section>
  )
}

