
import { useState } from "react"

type Announcement = {
  id: string
  title: string
  message: string
  priority: "normal" | "important" | "urgent"
  createdAt: string
  createdByName: string
  createdByEmail?: string
  createdByRole: string
  expiresAt?: string
  attachment?: {
    fileName: string
    sizeBytes: number
    url: string
    mimeType: string
  }
}

// The parent passes a single, internally controlled props object.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Props = Record<string, any>

type DropdownOption = {
  value: string
  label: string
}

function StyledDropdown({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: string
  onChange: (value: string) => void
  options: DropdownOption[]
  ariaLabel: string
}) {
  const [isOpen, setIsOpen] = useState(false)

  const selectedOption = options.find((option) => option.value === value)

  return (
    <div className="relative min-w-0">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3.5 text-left text-sm outline-none transition-all duration-200 ${
          isOpen
            ? "border-green-500 ring-4 ring-green-100 shadow-sm"
            : "border-slate-200 shadow-sm hover:border-green-300 hover:shadow-md"
        }`}
      >
        <span
          className={
            selectedOption
              ? "font-medium text-slate-700"
              : "text-slate-400"
          }
        >
          {selectedOption?.label || "Select an option"}
        </span>

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-green-600" : ""
          }`}
        >
          <path
            d="m6 9 6 6 6-6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label={`Close ${ariaLabel} dropdown`}
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div
            role="listbox"
            aria-label={ariaLabel}
            className="absolute left-0 top-full z-40 mt-2 max-h-64 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_16px_40px_rgba(15,23,42,0.14)] animate-in fade-in slide-in-from-top-2 duration-200"
          >
            {options.map((option) => {
              const isSelected = value === option.value

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value)
                    setIsOpen(false)
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left text-sm transition-all duration-150 ${
                    isSelected
                      ? "bg-green-50 font-semibold text-green-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-green-700"
                  }`}
                >
                  <span>{option.label}</span>

                  {isSelected && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4 text-green-600"
                    >
                      <path
                        d="m5 12 4 4L19 6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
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

export default function AnnouncementsPanel(props: Props) {
  const {
    announcementAdminOptions,
    activeTab,
    saveAnnouncement,
    announcementTitle,
    setAnnouncementTitle,
    announcementMessage,
    setAnnouncementMessage,
    announcementPriority,
    setAnnouncementPriority,
    announcementExpiry,
    setAnnouncementExpiry,
    announcementFile,
    setAnnouncementFile,
    announcementFormError,
    announcementFormSuccess,
    visibleAnnouncements,
    filteredAnnouncements,
    announcements,
    setAnnouncementSearch,
    setAnnouncementPriorityFilter,
    setAnnouncementDateFilter,
    setAnnouncementDateFrom,
    setAnnouncementDateTo,
    setAnnouncementAdminFilter,
    setAnnouncementStatusFilter,
    announcementSearch,
    announcementPriorityFilter,
    announcementDateFilter,
    announcementDateFrom,
    announcementDateTo,
    announcementAdminFilter,
    announcementStatusFilter,
    formatDate,
    formatFileSize,
    canDeleteAnnouncement,
    deleteAnnouncement,
  } = props

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-green-200 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"

  const priorityStyles = {
    urgent: "border-red-200 bg-red-50 text-red-700",
    important: "border-amber-200 bg-amber-50 text-amber-700",
    normal: "border-green-200 bg-green-50 text-green-700",
  }

  const priorityDots = {
    urgent: "bg-red-500",
    important: "bg-amber-500",
    normal: "bg-green-500",
  }

  return (
    <div
      hidden={activeTab !== "announcements"}
      className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden"
    >
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-80 w-80 rounded-full bg-green-100/70 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-20 -z-10 h-80 w-80 rounded-full bg-green-50 blur-[120px]" />

      {/* Page header */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.03)] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-green-100/60 blur-[80px]" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-green-200 bg-green-50 px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-600 opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-600" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-green-700">
                Communications Centre
              </span>
            </div>

            <h2 className="text-3xl font-semibold tracking-[-0.04em] text-slate-900 sm:text-4xl">
              Announcements<span className="text-green-600">.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">
              Create and manage priority-based notices for your portfolio.
              Published announcements are stored securely on the server and
              shared with all visitors.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">
                <span className="h-2 w-2 rounded-full bg-green-600" />
                Live Announcements
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-green-600">
                  <path d="M12 3 4 6v5c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z" strokeLinejoin="round" />
                  <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Protected Publishing
              </span>
            </div>
          </div>

          <div className="relative flex shrink-0 items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-600 text-white shadow-lg shadow-green-600/15">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path d="M12 3v18M3 12h18" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-green-800">Notice Management</p>
              <p className="mt-1 text-[11px] text-green-700/75">Portfolio communication</p>
            </div>
          </div>
        </div>

        {/* Server information */}
        <div className="relative z-10 mt-7 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50/80 p-4 sm:p-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-white text-green-700">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <rect x="3" y="4" width="18" height="6" rx="2" />
              <rect x="3" y="14" width="18" height="6" rx="2" />
              <path d="M7 7h.01M7 17h.01M11 7h6M11 17h6" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-green-900">Server publishing enabled</p>
            <p className="mt-1 text-xs leading-6 text-green-800/80">
              Announcements are published through the protected backend API and
              stored in MongoDB. Active notices appear on the public portfolio.
              Super Admins can delete any announcement. Normal admins can delete
              only their own announcements.
            </p>
          </div>
        </div>
      </section>

      {/* Main layout */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">

        {/* Create announcement */}
        <section className="overflow-visible rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-300 hover:border-green-200 sm:p-7">
          <div className="mb-7 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-700">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-green-600">
                Compose Notice
              </p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                Create an Announcement
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Audience: All Portfolio Visitors
              </p>
            </div>
          </div>

          <form onSubmit={saveAnnouncement} className="space-y-5">
            <div>
              <label htmlFor="announcement-title" className="mb-2 block text-sm font-semibold text-slate-700">
                Title <span className="text-green-600">*</span>
              </label>
              <input
                id="announcement-title"
                value={announcementTitle}
                onChange={(event) => setAnnouncementTitle(event.target.value)}
                maxLength={100}
                placeholder="e.g. Scheduled maintenance"
                className={inputClass}
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="announcement-message" className="block text-sm font-semibold text-slate-700">
                  Message <span className="text-green-600">*</span>
                </label>
                <span className={`text-xs font-medium ${announcementMessage.length >= 1000 ? "text-red-500" : "text-slate-400"}`}>
                  {announcementMessage.length}/1000
                </span>
              </div>
              <textarea
                id="announcement-message"
                value={announcementMessage}
                onChange={(event) => setAnnouncementMessage(event.target.value)}
                maxLength={1000}
                rows={5}
                placeholder="Write a clear message for your portfolio visitors..."
                className={`${inputClass} min-h-32 resize-y leading-6`}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* Custom Priority dropdown */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Priority
                </label>

                <StyledDropdown
                  ariaLabel="Announcement priority"
                  value={announcementPriority}
                  onChange={setAnnouncementPriority}
                  options={[
                    { value: "normal", label: "🟢  Normal" },
                    { value: "important", label: "🟠  Important" },
                    { value: "urgent", label: "🔴  Urgent" },
                  ]}
                />
              </div>

              {/* Expiry */}
              <div>
                <label htmlFor="announcement-expiry" className="mb-2 block text-sm font-semibold text-slate-700">
                  Expiry Date <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="announcement-expiry"
                  type="date"
                  value={announcementExpiry}
                  onChange={(event) => setAnnouncementExpiry(event.target.value)}
                  min={new Date().toISOString().slice(0, 10)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Attachment */}
            <div>
              <label htmlFor="announcement-attachment" className="mb-2 block text-sm font-semibold text-slate-700">
                Attachment <span className="font-normal text-slate-400">(Optional)</span>
              </label>

              <label
                htmlFor="announcement-attachment"
                className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-green-300 bg-green-50/60 px-4 py-7 text-center transition-all duration-300 hover:border-green-500 hover:bg-green-50"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-green-200 bg-white text-green-600 transition-transform duration-300 group-hover:-translate-y-1">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-6 w-6">
                    <path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="break-all text-sm font-semibold text-slate-800">
                  {announcementFile ? announcementFile.name : "Choose a file or click to browse"}
                </span>
                <span className="mt-2 text-xs text-slate-500">
                  PDF, PNG, JPG or WebP · Maximum 2 MB
                </span>
                <input
                  id="announcement-attachment"
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(event) => setAnnouncementFile(event.target.files?.[0] ?? null)}
                />
              </label>

              {announcementFile && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-green-700">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                        <path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                        <path d="M14 3v5h5M8 13h8M8 17h6" strokeLinecap="round" />
                      </svg>
                    </div>
                    <p className="truncate text-xs font-semibold text-slate-700">{announcementFile.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAnnouncementFile(null)}
                    className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Feedback */}
            {announcementFormError && (
              <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-0.5 h-5 w-5 shrink-0">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v5m0 3h.01" strokeLinecap="round" />
                </svg>
                {announcementFormError}
              </div>
            )}

            {announcementFormSuccess && (
              <div role="status" className="flex items-start gap-2.5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-0.5 h-5 w-5 shrink-0">
                  <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="12" r="10" />
                </svg>
                {announcementFormSuccess}
              </div>
            )}

            <button
              type="submit"
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-green-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-green-600/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-green-600/25 focus:outline-none focus:ring-4 focus:ring-green-200"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1">
                <path d="M5 12h14m-7-7 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Publish Announcement
            </button>

            <p className="text-center text-[11px] leading-5 text-slate-400">
              Super Admin: delete any notice · Admin: delete your own notices only.
            </p>
          </form>
        </section>

        {/* Announcement archive */}
        <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.03)] sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-700">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path d="M4 5h16v15H4zM4 9h16M8 5V3m8 2V3M8 13h8M8 16h5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-green-600">
                  Notice Archive
                </p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                  Saved Announcements
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {visibleAnnouncements.length} active on the server
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-[10px] font-semibold text-green-700">
              <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
              Published Announcements
            </span>
          </div>

          {/* Filters */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-green-600">
                <path d="M4 5h16l-6 7v6l-4 2v-8L4 5Z" strokeLinejoin="round" />
              </svg>
              <p className="text-xs font-semibold text-slate-700">Search & Filter Notices</p>
            </div>

            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <input
                aria-label="Search announcements"
                value={announcementSearch}
                onChange={(event) => setAnnouncementSearch(event.target.value)}
                placeholder="Search title or message..."
                className={`${inputClass} sm:col-span-2`}
              />

              {/* Priority filter */}
              <StyledDropdown
                ariaLabel="Filter by priority"
                value={announcementPriorityFilter}
                onChange={setAnnouncementPriorityFilter}
                options={[
                  { value: "all", label: "All Priorities" },
                  { value: "normal", label: "Normal" },
                  { value: "important", label: "Important" },
                  { value: "urgent", label: "Urgent" },
                ]}
              />

              {/* Date filter */}
              <StyledDropdown
                ariaLabel="Filter by date"
                value={announcementDateFilter}
                onChange={setAnnouncementDateFilter}
                options={[
                  { value: "all", label: "All Dates" },
                  { value: "today", label: "Today" },
                  { value: "7", label: "Last 7 Days" },
                  { value: "30", label: "Last 30 Days" },
                  { value: "custom", label: "Custom Range" },
                ]}
              />

              {announcementDateFilter === "custom" && (
                <>
                  <input
                    aria-label="Date from"
                    type="date"
                    value={announcementDateFrom}
                    onChange={(event) => setAnnouncementDateFrom(event.target.value)}
                    className={inputClass}
                  />
                  <input
                    aria-label="Date to"
                    type="date"
                    value={announcementDateTo}
                    onChange={(event) => setAnnouncementDateTo(event.target.value)}
                    className={inputClass}
                  />
                </>
              )}

              {/* Admin filter */}
              <StyledDropdown
                ariaLabel="Filter by admin"
                value={announcementAdminFilter}
                onChange={setAnnouncementAdminFilter}
                options={[
                  { value: "all", label: "All Admins" },
                  ...announcementAdminOptions.map(([key, item]: [string, Announcement]) => ({
                    value: key,
                    label: `${item.createdByName}${item.createdByEmail ? ` (${item.createdByEmail})` : ""}`,
                  })),
                ]}
              />

              {/* Status filter */}
              <StyledDropdown
                ariaLabel="Filter by status"
                value={announcementStatusFilter}
                onChange={setAnnouncementStatusFilter}
                options={[
                  { value: "active", label: "Active" },
                  { value: "expired", label: "Expired" },
                  { value: "all", label: "All Statuses" },
                ]}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <p className="text-xs text-slate-500">
                Showing <span className="font-semibold text-slate-800">{filteredAnnouncements.length}</span> of {announcements.length} announcements
              </p>
              <button
                type="button"
                onClick={() => {
                  setAnnouncementSearch("")
                  setAnnouncementPriorityFilter("all")
                  setAnnouncementDateFilter("all")
                  setAnnouncementDateFrom("")
                  setAnnouncementDateTo("")
                  setAnnouncementAdminFilter("all")
                  setAnnouncementStatusFilter("active")
                }}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-all duration-300 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Announcement list */}
          <div className="mt-5 space-y-4">
            {filteredAnnouncements.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-green-200 bg-green-50 text-green-600">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                    <path d="M4 5h16v15H4zM8 9h8M8 13h8M8 17h4" strokeLinecap="round" />
                  </svg>
                </div>
                <p className="mt-4 font-semibold text-slate-800">No announcements found</p>
                <p className="mt-1 text-xs leading-6 text-slate-500">
                  Try changing your filters or create a new announcement.
                </p>
              </div>
            ) : (
              filteredAnnouncements.map((item: Announcement) => (
                <article
                  key={item.id}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-[0_12px_35px_rgba(34,197,94,0.07)] sm:p-5"
                >
                  <div className={`absolute left-0 top-0 h-full w-1 ${
                    item.priority === "urgent"
                      ? "bg-red-500"
                      : item.priority === "important"
                        ? "bg-amber-500"
                        : "bg-green-500"
                  }`} />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${priorityStyles[item.priority] || priorityStyles.normal}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${priorityDots[item.priority] || priorityDots.normal}`} />
                        {item.priority}
                      </span>
                      <span className="text-xs text-slate-400">
                        Created {formatDate(item.createdAt)}
                      </span>
                    </div>

                    {canDeleteAnnouncement(item) && (
                      <button
                        type="button"
                        onClick={() => void deleteAnnouncement(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition-all duration-300 hover:border-red-300 hover:bg-red-50"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
                          <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Delete
                      </button>
                    )}
                  </div>

                  {/* Author */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-green-200 bg-green-50 text-xs font-bold text-green-700">
                      {item.createdByName?.charAt(0)?.toUpperCase() || "A"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-800">
                          {item.createdByName}
                        </span>
                        <span className="rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-green-700">
                          {item.createdByRole === "superadmin" ? "Super Admin" : "Admin"}
                        </span>
                      </div>
                      {item.createdByEmail && (
                        <p className="mt-0.5 break-all text-[11px] text-slate-400">
                          {item.createdByEmail}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <h4 className="mt-4 break-words text-base font-semibold leading-6 text-slate-900">
                    {item.title}
                  </h4>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-500">
                    {item.message}
                  </p>

                  {/* Attachment */}
                  {item.attachment && (
                    <div className="mt-4 rounded-xl border border-green-200 bg-green-50/60 p-3 sm:p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-white text-green-700">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                              <path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                              <path d="M14 3v5h5M8 13h8M8 17h6" strokeLinecap="round" />
                            </svg>
                          </div>
                          <div className="min-w-0">
                            <p className="break-all text-xs font-semibold text-slate-800">
                              {item.attachment.fileName}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-400">
                              {formatFileSize(item.attachment.sizeBytes)}
                            </p>
                          </div>
                        </div>

                        <a
                          href={item.attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={item.attachment.fileName}
                          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-2 text-xs font-semibold text-green-700 transition-all duration-300 hover:border-green-400 hover:bg-green-100"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                            <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          {item.attachment.mimeType === "application/pdf" ? "View / Download PDF" : "View / Download"}
                        </a>
                      </div>

                      {item.attachment.mimeType.startsWith("image/") && (
                        <a
                          href={item.attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 block"
                        >
                          <img
                            src={item.attachment.url}
                            alt={item.attachment.fileName}
                            className="max-h-64 max-w-full rounded-xl border border-green-100 bg-white object-contain"
                          />
                        </a>
                      )}
                    </div>
                  )}

                  {item.expiresAt && (
                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-400">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 text-green-600">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" strokeLinecap="round" />
                      </svg>
                      Expires {formatDate(item.expiresAt)}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
