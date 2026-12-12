import { useState } from "react"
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
  onUpdateAdminRequest: (
    id: string,
    action: "approve" | "reject",
  ) => void
  onUpdateRegisteredAdmin: (
    id: string,
    action: "disable" | "enable" | "delete",
  ) => void
  onExportAdminReport: () => void
  formatDate: (value: string | null) => string
}

const inputClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-green-600 focus:ring-4 focus:ring-green-600/10"

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: string
  className?: string
}) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  }

  switch (name) {
    case "users":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      )

    case "shield":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )

    case "clock":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
      )

    case "activity":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M3 12h4l3-9 4 18 3-9h4" />
        </svg>
      )

    case "refresh":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M20 7v5h-5M4 17v-5h5" />
          <path d="M5.64 9A8 8 0 0 1 19 7l1 5M4 12l1 5a8 8 0 0 0 13.36-2" />
        </svg>
      )

    case "download":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="m7 10 5 5 5-5M12 15V3" />
        </svg>
      )

    case "search":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
      )

    case "check":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      )

    case "x":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      )

    case "trash":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
        </svg>
      )

    case "user":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      )

    case "chevron":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      )

    case "file":
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </svg>
      )

    default:
      return null
  }
}

/* Custom Status Dropdown */

type FilterOption = {
  label: string
  value: string
}

function FilterDropdown({
  value,
  options,
  onChange,
}: {
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)

  return (
    <div className="relative min-w-0 sm:w-52">
      <button
        type="button"
        aria-label="Filter administrator status"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-12 w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 text-left transition-all duration-200 ${
          open
            ? "border-green-400 shadow-[0_0_0_3px_rgba(34,197,94,0.10)]"
            : "border-slate-200 shadow-sm hover:border-green-300 hover:shadow-md"
        }`}
      >
        <span className="truncate text-sm font-medium text-slate-700">
          {selected?.label ?? "All statuses"}
        </span>

        <Icon
          name="chevron"
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180 text-green-600" : ""
          }`}
        />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close status options"
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div
            role="listbox"
            aria-label="Administrator status"
            className="absolute right-0 top-full z-40 mt-2 max-h-64 w-full min-w-[190px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
          >
            {options.map((option) => {
              const active = option.value === value

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                    active
                      ? "bg-green-50 font-semibold text-green-800"
                      : "text-slate-600 hover:bg-green-50 hover:text-green-800"
                  }`}
                >
                  {option.label}

                  {active && (
                    <Icon
                      name="check"
                      className="h-4 w-4 text-green-600"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

/* Status Badge */

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase()

  const styles =
    normalized === "approved" || normalized === "active"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : normalized === "disabled"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : normalized === "rejected"
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-slate-200 bg-slate-100 text-slate-600"

  const dot =
    normalized === "approved" || normalized === "active"
      ? "bg-emerald-500"
      : normalized === "disabled"
        ? "bg-amber-500"
        : normalized === "rejected"
          ? "bg-rose-500"
          : "bg-slate-400"

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize tracking-wide ${styles}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  )
}

/* Statistic Card */

function StatCard({
  label,
  value,
  description,
  icon,
  color,
}: {
  label: string
  value: number
  description: string
  icon: string
  color: "green" | "violet" | "amber" | "emerald"
}) {
  const styles = {
    green: "bg-green-50 text-green-700 ring-green-100",
    violet: "bg-green-50 text-green-700 ring-green-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-lg hover:shadow-green-100/50">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ring-1 ${styles[color]}`}>
          <Icon name={icon} className="h-5 w-5" />
        </div>
      </div>
    </div>
  )
}

/* Administrator Overview Graph */

function AdminOverviewGraph({
  registeredAdmins,
  pendingRequests,
}: {
  registeredAdmins: AdminUser[]
  pendingRequests: number
}) {
  const statuses = [
    {
      label: "Approved",
      value: registeredAdmins.filter(
        (admin) => admin.status.toLowerCase() === "approved",
      ).length,
      color: "#16a34a",
    },
    {
      label: "Disabled",
      value: registeredAdmins.filter(
        (admin) => admin.status.toLowerCase() === "disabled",
      ).length,
      color: "#f59e0b",
    },
    {
      label: "Rejected",
      value: registeredAdmins.filter(
        (admin) => admin.status.toLowerCase() === "rejected",
      ).length,
      color: "#f43f5e",
    },
    {
      label: "Other",
      value: registeredAdmins.filter(
        (admin) =>
          !["approved", "disabled", "rejected"].includes(
            admin.status.toLowerCase(),
          ),
      ).length,
      color: "#94a3b8",
    },
  ]

  const total = registeredAdmins.length
  const maxValue = Math.max(...statuses.map((item) => item.value), 1)

  const chartWidth = 640
  const chartHeight = 250
  const left = 38
  const right = 20
  const top = 20
  const bottom = 45
  const plotHeight = chartHeight - top - bottom
  const plotWidth = chartWidth - left - right
  const ticks = 4

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-green-100">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-green-700">
            Data visualization
          </p>

          <h3 className="mt-1.5 text-lg font-bold text-slate-900">
            Administrator Overview
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Account status distribution across all registered administrators.
          </p>
        </div>

        <span className="rounded-full border border-green-100 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
          Live overview
        </span>
      </div>

      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_220px] lg:items-center">
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">
              Account distribution
            </p>

            <p className="text-xs text-slate-400">
              Total: {total}
            </p>
          </div>

          {total > 0 ? (
            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="h-auto w-full"
                role="img"
                aria-label="Bar chart showing administrator account statuses"
              >
                {Array.from({ length: ticks + 1 }).map((_, index) => {
                  const y = top + (plotHeight / ticks) * index
                  const value = Math.round(
                    maxValue - (maxValue / ticks) * index,
                  )

                  return (
                    <g key={index}>
                      <line
                        x1={left}
                        y1={y}
                        x2={chartWidth - right}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="4 5"
                      />

                      <text
                        x={left - 10}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="11"
                        fill="#94a3b8"
                      >
                        {value}
                      </text>
                    </g>
                  )
                })}

                {statuses.map((item, index) => {
                  const slotWidth = plotWidth / statuses.length
                  const barWidth = Math.min(58, slotWidth * 0.48)
                  const x =
                    left +
                    slotWidth * index +
                    (slotWidth - barWidth) / 2
                  const barHeight =
                    (item.value / maxValue) * plotHeight
                  const y = top + plotHeight - barHeight

                  return (
                    <g key={item.label}>
                      <rect
                        x={x}
                        y={top}
                        width={barWidth}
                        height={plotHeight}
                        rx="7"
                        fill="#f0fdf4"
                      />

                      {item.value > 0 && (
                        <rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          rx="7"
                          fill={item.color}
                        />
                      )}

                      <text
                        x={x + barWidth / 2}
                        y={Math.max(y - 9, 12)}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="700"
                        fill="#334155"
                      >
                        {item.value}
                      </text>

                      <text
                        x={x + barWidth / 2}
                        y={chartHeight - 14}
                        textAnchor="middle"
                        fontSize="11"
                        fill="#64748b"
                      >
                        {item.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          ) : (
            <div className="flex h-56 items-center justify-center rounded-xl bg-slate-50">
              <p className="text-sm text-slate-400">
                No administrator data available.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-xs font-medium text-green-700">
              Total administrators
            </p>

            <p className="mt-1 text-3xl font-bold text-green-900">
              {total}
            </p>
          </div>

          {statuses.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="text-sm text-slate-600">
                  {item.label}
                </span>
              </div>

              <span className="text-sm font-bold tabular-nums text-slate-900">
                {item.value}

                <span className="ml-1 text-xs font-medium text-slate-400">
                  ({total > 0
                    ? Math.round((item.value / total) * 100)
                    : 0}%)
                </span>
              </span>
            </div>
          ))}

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Pending requests
              </span>

              <span className="text-sm font-bold text-amber-600">
                {pendingRequests}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* Main Admin Management */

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
    const matchesSearch =
      !query ||
      admin.name.toLowerCase().includes(query) ||
      admin.email.toLowerCase().includes(query)

    const matchesStatus =
      adminStatusFilter === "all" ||
      admin.status.toLowerCase() === adminStatusFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  const approvedCount = registeredAdmins.filter(
    (admin) => admin.status.toLowerCase() === "approved",
  ).length

  const disabledCount = registeredAdmins.filter(
    (admin) => admin.status.toLowerCase() === "disabled",
  ).length

  const confirm = (
    title: string,
    message: string,
    confirmLabel: string,
    onConfirm: () => void,
    danger = false,
  ) => {
    setConfirmationModal({
      title,
      message,
      confirmLabel,
      onConfirm: () => {
        setConfirmationModal(null)
        onConfirm()
      },
      danger,
    })
  }

  return (
    <section className="mx-auto w-full max-w-[1500px] space-y-6 text-slate-900">

      {/* Executive Header */}

      <header className="relative isolate overflow-hidden rounded-3xl bg-green-900 px-6 py-7 shadow-xl shadow-green-900/10 sm:px-9 sm:py-9">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[50px] border-green-500/10" />

        <div className="pointer-events-none absolute -bottom-36 right-32 h-72 w-72 rounded-full bg-green-500/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />

              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-green-300">
                Administration / Security
              </p>
            </div>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Administrator Management
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              Manage administrator access, review account requests and
              monitor important administrative activities.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-green-400/20 bg-green-400/10 px-3 py-1.5 text-green-300">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                Access control active
              </span>

              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                {adminDataLastRefreshed
                  ? `Updated ${formatDate(adminDataLastRefreshed)}`
                  : "Not yet refreshed"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadAdminManagement}
              disabled={adminManagementLoading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Icon
                name="refresh"
                className={`h-4 w-4 ${
                  adminManagementLoading ? "animate-spin" : ""
                }`}
              />

              {adminManagementLoading ? "Refreshing..." : "Refresh"}
            </button>

            <button
              type="button"
              onClick={onExportAdminReport}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-xs font-bold text-white shadow-lg shadow-green-900/20 transition hover:-translate-y-0.5 hover:bg-green-500"
            >
              <Icon name="download" className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>
      </header>

      {/* Statistics */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total administrators"
          value={registeredAdmins.length}
          description="Registered administrator accounts"
          icon="users"
          color="green"
        />

        <StatCard
          label="Approved accounts"
          value={approvedCount}
          description="Accounts with approved status"
          icon="shield"
          color="emerald"
        />

        <StatCard
          label="Pending requests"
          value={pendingAdminRequests.length}
          description="Waiting for your review"
          icon="clock"
          color="amber"
        />

        <StatCard
          label="Disabled accounts"
          value={disabledCount}
          description="Currently disabled accounts"
          icon="user"
          color="violet"
        />
      </section>

      {/* Administrator Overview Graph */}

      <AdminOverviewGraph
        registeredAdmins={registeredAdmins}
        pendingRequests={pendingAdminRequests.length}
      />

      {/* Pending Requests */}

      {pendingAdminRequests.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-100 bg-amber-50/70 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Icon name="clock" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Pending access requests
                </h3>

                <p className="mt-0.5 text-xs text-slate-500">
                  {pendingAdminRequests.length} requests require your attention
                </p>
              </div>
            </div>

            {pendingAdminRequests.length > seenPendingCount && (
              <button
                type="button"
                onClick={onMarkPendingNotificationsSeen}
                className="rounded-lg px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
              >
                Mark notifications seen
              </button>
            )}
          </div>

          <div className="grid gap-3 p-4 sm:p-5 xl:grid-cols-2">
            {pendingAdminRequests.map((request) => (
              <article
                key={request.id}
                className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-green-200 hover:shadow-md hover:shadow-green-100/40"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-sm font-bold uppercase text-green-700">
                      {request.name?.slice(0, 1) || "A"}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {request.name}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-500">
                        {request.email}
                      </p>

                      <span className="mt-2 inline-flex rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                        Awaiting approval
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      disabled={adminManagementLoading}
                      onClick={() =>
                        confirm(
                          "Approve admin request?",
                          `Approve access for ${request.name}?`,
                          "Approve",
                          () => onUpdateAdminRequest(request.id, "approve"),
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
                    >
                      <Icon name="check" className="h-3.5 w-3.5" />
                      Approve
                    </button>

                    <button
                      type="button"
                      disabled={adminManagementLoading}
                      onClick={() =>
                        confirm(
                          "Reject admin request?",
                          `Reject the request from ${request.name}?`,
                          "Reject",
                          () => onUpdateAdminRequest(request.id, "reject"),
                          true,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      <Icon name="x" className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Registered Administrators */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-green-700">
              Account directory
            </p>

            <h3 className="mt-1.5 text-lg font-bold text-slate-900">
              Registered administrators
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Search, review and manage administrator accounts.
            </p>
          </div>

          <span className="w-fit rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600">
            {filteredAdmins.length} matching records
          </span>
        </div>

        {/* Search and Filters */}

        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:p-5">
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Icon name="search" className="h-4 w-4" />
            </span>

            <input
              value={adminSearch}
              onChange={(event) => setAdminSearch(event.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search administrators"
              className={`${inputClass} pl-10`}
            />
          </div>

          <FilterDropdown
            value={adminStatusFilter}
            onChange={setAdminStatusFilter}
            options={[
              { label: "All statuses", value: "all" },
              { label: "Approved", value: "approved" },
              { label: "Rejected", value: "rejected" },
              { label: "Disabled", value: "disabled" },
            ]}
          />
        </div>

        {/* Administrator Table */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Administrator
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Role
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Status
                </th>

                <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Account actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredAdmins.map((admin) => (
                <tr
                  key={admin.id}
                  className="transition hover:bg-green-50/40"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-xs font-bold uppercase text-green-700">
                        {admin.name?.slice(0, 1) || "A"}
                      </div>

                      <div className="min-w-0">
                        <p className="font-bold text-slate-800">
                          {admin.name}
                        </p>

                        <p className="mt-1 break-all text-xs text-slate-400">
                          {admin.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold capitalize text-slate-600">
                      {admin.role}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={admin.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {admin.status.toLowerCase() === "disabled" ? (
                        <button
                          type="button"
                          disabled={adminManagementLoading}
                          onClick={() =>
                            confirm(
                              "Enable administrator?",
                              `Enable ${admin.name}'s account?`,
                              "Enable account",
                              () =>
                                onUpdateRegisteredAdmin(admin.id, "enable"),
                            )
                          }
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                        >
                          Enable
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={adminManagementLoading}
                          onClick={() =>
                            confirm(
                              "Disable administrator?",
                              `Disable ${admin.name}'s account?`,
                              "Disable account",
                              () =>
                                onUpdateRegisteredAdmin(admin.id, "disable"),
                              true,
                            )
                          }
                          className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                        >
                          Disable
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={adminManagementLoading}
                        onClick={() =>
                          confirm(
                            "Delete administrator?",
                            `Permanently delete ${admin.name}'s account?`,
                            "Delete account",
                            () =>
                              onUpdateRegisteredAdmin(admin.id, "delete"),
                            true,
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                        aria-label={`Delete ${admin.name}`}
                        title="Delete administrator"
                      >
                        <Icon name="trash" className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredAdmins.length === 0 && (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <Icon name="users" className="h-6 w-6" />
              </div>

              <h4 className="mt-3 text-sm font-bold text-slate-800">
                No administrators found
              </h4>

              <p className="mt-1 text-xs text-slate-500">
                Try changing your search or status filter.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-bold text-slate-800">
              {filteredAdmins.length}
            </span>{" "}
            of {registeredAdmins.length} administrator accounts
          </p>

          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Secure account management
          </span>
        </div>
      </section>

      {/* Activity Log */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700 ring-1 ring-green-100">
              <Icon name="activity" />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">
                Admin activity log
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Recent administrative actions recorded in this browser.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowActivityLog(!showActivityLog)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700"
            >
              {showActivityLog ? "Hide log" : "View log"} ({activityLog.length})
            </button>

            <button
              type="button"
              onClick={() =>
                confirm(
                  "Clear activity log?",
                  "This will clear the locally stored activity history.",
                  "Clear log",
                  onClearActivityLog,
                  true,
                )
              }
              disabled={activityLog.length === 0}
              className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear
            </button>
          </div>
        </div>

        {showActivityLog && (
          <div className="border-t border-slate-100 bg-slate-50/50 p-4 sm:p-5">
            {activityLog.length > 0 ? (
              <div className="relative space-y-3">
                {activityLog.map((entry) => (
                  <article
                    key={entry.id}
                    className="relative rounded-xl border border-slate-200 bg-white p-4 transition hover:border-green-200 hover:shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-700">
                          <Icon name="activity" className="h-4 w-4" />
                        </div>

                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-800">
                            {entry.action}
                          </h4>

                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {entry.detail}
                          </p>
                        </div>
                      </div>

                      <time className="shrink-0 text-[10px] font-medium text-slate-400">
                        {formatDate(entry.at)}
                      </time>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-green-600 ring-1 ring-green-100">
                  <Icon name="activity" className="h-6 w-6" />
                </div>

                <h4 className="mt-3 text-sm font-bold text-slate-800">
                  No activity recorded
                </h4>

                <p className="mt-1 text-xs text-slate-500">
                  Administrative actions will appear here.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Footer */}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
        <p className="text-[11px] text-slate-400">
          Administrator Management · Portfolio Administration
        </p>

        <p className="text-[11px] font-medium text-slate-500">
          Secure access · Controlled permissions
        </p>
      </footer>
    </section>
  )
}