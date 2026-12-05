import type { Dispatch, SetStateAction } from "react"

export type AdminRequest = {
  _id: string
  name: string
  email: string
  status: "pending" | "approved" | "rejected" | "disabled"
  createdAt: string
}

export type AdminUser = AdminRequest & {
  role: string
  updatedAt: string
}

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

type AdminManagementProps = {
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
  setShowActivityLog: Dispatch<SetStateAction<boolean>>
  setConfirmationModal: (value: AdminConfirmation | null) => void
  onClearActivityLog: () => void
  onLoadAdminManagement: () => void
  seenPendingCount: number
  onMarkPendingNotificationsSeen: () => void
  onUpdateAdminRequest: (id: string, action: "approve" | "reject") => void
  onUpdateRegisteredAdmin: (id: string, action: "disable" | "enable" | "delete") => void
  onExportAdminReport: () => void
  formatDate: (value: string | null) => string
}

function AdminManagement({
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
}: AdminManagementProps) {
  const approvedAdminCount = registeredAdmins.filter((user) => user.status === "approved").length
  const rejectedAdminCount = registeredAdmins.filter((user) => user.status === "rejected").length
  const filteredAdmins = registeredAdmins.filter((user) => {
    const query = adminSearch.trim().toLowerCase()
    const matchesQuery = !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)
    const matchesStatus = adminStatusFilter === "all" || user.status === adminStatusFilter
    return matchesQuery && matchesStatus
  })

  return (
          <section className="mb-8 space-y-6">
            <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-100 p-5 shadow-xl sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">Super Admin</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Admin Access Management</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Review registration requests and manage approved administrator accounts.</p>
              </div>
              <div className="flex flex-col items-start gap-1.5 sm:items-end">
                <button type="button" onClick={() => onLoadAdminManagement()} disabled={adminManagementLoading} className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-700 disabled:opacity-50">
                  <svg className={`h-4 w-4 ${adminManagementLoading ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.7-2L20 12M4 12l2.7 5a7 7 0 0 0 11.7-2"/></svg>
                  {adminManagementLoading ? "Refreshing..." : "Refresh"}
                </button>
                <p className="text-[11px] text-slate-500" aria-live="polite">{adminManagementLoading ? "Updating administrator dataâ€¦" : adminDataLastRefreshed ? `Last updated ${new Date(adminDataLastRefreshed).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Data not refreshed yet"}</p>
              </div>
              <button type="button" onClick={onMarkPendingNotificationsSeen} className="relative inline-flex w-fit items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/5 px-4 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-400/10" aria-label={`${Math.max(0, pendingAdminRequests.length - seenPendingCount)} new pending request notifications; mark as seen`}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>
                Notifications{pendingAdminRequests.length > seenPendingCount && <span className="rounded-full bg-amber-300 px-1.5 py-0.5 text-[10px] font-black text-slate-950">{pendingAdminRequests.length - seenPendingCount}</span>}
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="relative overflow-hidden rounded-2xl border border-amber-400/20 bg-slate-100 p-5 shadow-lg sm:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Pending Requests</p>
                    <p className="mt-3 text-4xl font-bold tracking-tight text-slate-900">{pendingAdminRequests.length}</p>
                    <p className="mt-2 text-xs text-slate-500">Awaiting your review</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300">
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M19 8v6m-3-3h6"/></svg>
                  </div>
                </div>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${pendingAdminRequests.length ? 100 : 0}%` }} /></div>
              </div>
              <div className="relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-slate-100 p-5 shadow-lg sm:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Registered Admins</p>
                    <p className="mt-3 text-4xl font-bold tracking-tight text-slate-900">{registeredAdmins.length}</p>
                    <p className="mt-2 text-xs text-slate-500">Administrator accounts</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 8v6m-3-3h6"/></svg>
                  </div>
                </div>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${registeredAdmins.length ? 100 : 0}%` }} /></div>
              </div>
            </div>

            <div className="grid items-stretch gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-100 p-5 shadow-lg sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Administrator Status Overview</h3>
                    <p className="mt-1 text-xs text-slate-500">Current account distribution</p>
                  </div>
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700">Live data</span>
                </div>
                <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
                  <div className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(#34d399 ${registeredAdmins.length ? (approvedAdminCount / registeredAdmins.length) * 360 : 0}deg, #fbbf24 0deg)` }}>
                    <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-slate-100">
                      <span className="text-3xl font-bold text-slate-900">{registeredAdmins.length}</span>
                      <span className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">Total admins</span>
                    </div>
                  </div>
                  <div className="w-full flex-1 space-y-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400"/>Approved</span><span className="font-semibold text-slate-900">{approvedAdminCount}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${registeredAdmins.length ? (approvedAdminCount / registeredAdmins.length) * 100 : 0}%` }}/></div>
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full bg-amber-400"/>Disabled</span><span className="font-semibold text-slate-900">{registeredAdmins.filter((u) => u.status === "disabled").length}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-amber-400" style={{ width: `${registeredAdmins.length ? (registeredAdmins.filter((u) => u.status === "disabled").length / registeredAdmins.length) * 100 : 0}%` }}/></div>
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full bg-rose-400"/>Rejected</span><span className="font-semibold text-slate-900">{rejectedAdminCount}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-rose-400" style={{ width: `${registeredAdmins.length ? (rejectedAdminCount / registeredAdmins.length) * 100 : 0}%` }}/></div>
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full bg-blue-600"/>Pending requests</span><span className="font-semibold text-slate-900">{pendingAdminRequests.length}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-blue-600" style={{ width: `${pendingAdminRequests.length ? 100 : 0}%` }}/></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-100 p-5 shadow-lg sm:p-6">
                <h3 className="text-base font-bold text-slate-900">Pending Registration Requests</h3>
                <p className="mt-1 text-xs text-slate-500">Review and respond to new admin applications.</p>
                <div className="mt-5 space-y-3">
                  {pendingAdminRequests.length === 0 ? (
                    <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-4 py-6 text-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-200 text-slate-500"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 5h16v14H4z"/><path d="m4 7 8 6 8-6"/></svg></div>
                      <p className="mt-3 text-sm font-medium text-slate-600">No pending registration requests</p>
                      <p className="mt-1 text-xs text-slate-500">New requests will appear here.</p>
                    </div>
                  ) : pendingAdminRequests.map((request) => (
                    <div key={request._id} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0"><p className="font-semibold text-slate-900">{request.name}</p><p className="mt-1 break-all text-sm text-slate-500">{request.email}</p><p className="mt-1 text-xs text-slate-600">Requested {formatDate(request.createdAt)}</p></div>
                        <div className="flex shrink-0 gap-2"><button type="button" onClick={() => onUpdateAdminRequest(request._id, "approve")} disabled={adminManagementLoading} className="rounded-lg bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50">Approve</button><button type="button" onClick={() => onUpdateAdminRequest(request._id, "reject")} disabled={adminManagementLoading} className="rounded-lg border border-red-400/30 px-3.5 py-2 text-xs font-bold text-red-300 hover:bg-red-400/10 disabled:opacity-50">Reject</button></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-100 p-5 shadow-lg sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div><h3 className="text-lg font-bold text-slate-900">Registered Administrators</h3><p className="mt-1 text-sm text-slate-500">Search, filter, export and manage administrator access.</p></div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500">{registeredAdmins.length} total</span>
                  <button type="button" onClick={onExportAdminReport} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50">Export CSV</button>
                  <button type="button" onClick={() => setShowActivityLog((value) => !value)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-blue-200">{showActivityLog ? "Hide activity" : `Activity log (${activityLog.length})`}</button>
                  {activityLog.length > 0 && <button type="button" onClick={() => setConfirmationModal({ title: "Clear activity log?", message: "This will remove the activity history stored in this browser. This action cannot be undone.", confirmLabel: "Clear log", danger: true, onConfirm: () => { onClearActivityLog() } })} className="rounded-lg border border-red-400/30 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-400/10">Clear log</button>}
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_190px]">
                <label className="block"><span className="sr-only">Search administrators</span><input value={adminSearch} onChange={(event) => setAdminSearch(event.target.value)} placeholder="Search by name or emailâ€¦" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus:border-blue-500" /></label>
                <label className="block"><span className="sr-only">Filter by status</span><select value={adminStatusFilter} onChange={(event) => setAdminStatusFilter(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-blue-500"><option value="all">All statuses</option><option value="approved">Approved</option><option value="disabled">Disabled</option><option value="pending">Pending</option><option value="rejected">Rejected</option></select></label>
              </div>
              {showActivityLog && <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4"><div className="mb-3 flex items-center justify-between gap-3"><h4 className="text-sm font-bold text-slate-900">Recent activity on this browser</h4><span className="text-[11px] text-amber-300">Local log Â· not a secure audit trail</span></div>{activityLog.length === 0 ? <p className="text-sm text-slate-500">No actions recorded in this browser yet.</p> : <div className="space-y-3">{activityLog.map((item) => <div key={item.id} className="flex flex-col gap-1 border-b border-slate-200 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm font-medium text-slate-700">{item.action}</p><p className="text-xs text-slate-500">{item.detail}</p></div><time className="shrink-0 text-[11px] text-slate-600">{formatDate(item.at)}</time></div>)}</div>}</div>}
              <div className="mt-5 grid gap-4 xl:grid-cols-2">
                {filteredAdmins.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 xl:col-span-2">{registeredAdmins.length === 0 ? "No additional administrators have been approved yet." : "No administrators match your search and filter."}</div>
                ) : filteredAdmins.map((user) => (
                  <div key={user._id} className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-200 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">{user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-slate-900">{user.name}</p><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${user.status === "approved" ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-300" : user.status === "disabled" ? "border-amber-400/20 bg-amber-400/5 text-amber-300" : "border-slate-200 bg-slate-100 text-slate-500"}`}>{user.status}</span></div>
                        <p className="mt-1 break-all text-sm text-slate-500">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2 sm:justify-end">
                      {user.status === "disabled" ? (
                        <button type="button" onClick={() => onUpdateRegisteredAdmin(user._id, "enable")} disabled={adminManagementLoading} className="rounded-lg border border-emerald-400/30 px-3.5 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-400/10 disabled:opacity-50">Enable</button>
                      ) : (
                        <button type="button" onClick={() => setConfirmationModal({ title: "Disable admin access?", message: `Are you sure you want to disable access for ${user.name} (${user.email})? They will no longer be able to access the admin panel until enabled again.`, confirmLabel: "Disable Access", danger: true, onConfirm: () => { setConfirmationModal(null); onUpdateRegisteredAdmin(user._id, "disable") } })} disabled={adminManagementLoading} className="rounded-lg border border-amber-400/30 px-3.5 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400/10 disabled:opacity-50">Disable</button>
                      )}
                      <button type="button" onClick={() => setConfirmationModal({ title: "Delete administrator?", message: `This will permanently delete the administrator account for ${user.name} (${user.email}). This action may not be reversible.`, confirmLabel: "Delete Admin", danger: true, onConfirm: () => { setConfirmationModal(null); onUpdateRegisteredAdmin(user._id, "delete") } })} disabled={adminManagementLoading} className="rounded-lg border border-red-400/30 px-3.5 py-2 text-xs font-bold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
  )
}

export default AdminManagement

