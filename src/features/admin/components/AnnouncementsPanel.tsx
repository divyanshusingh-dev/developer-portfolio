
import type { Announcement } from "../types/types"

// The parent passes a single, internally controlled props object for this panel.
// Keep this boundary permissive until the panel is split into a dedicated feature API.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Props = Record<string, any>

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
    priorityMenuOpen,
    setPriorityMenuOpen,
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
    "w-full rounded-xl border border-emerald-100 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"

  const filterClass =
    "min-w-0 rounded-xl border border-emerald-100 bg-white/80 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"

  const panelClass =
    "rounded-3xl border border-emerald-100 bg-white/70 p-5 shadow-xl shadow-emerald-950/5 backdrop-blur-xl sm:p-6"

  return (
    <div
      hidden={activeTab !== "announcements"}
      className="mx-auto w-full max-w-7xl space-y-6"
    >
      {/* Page Header */}
      <section
        aria-labelledby="announcements-page-heading"
        className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/10 via-white to-green-100/30 p-6 shadow-2xl shadow-emerald-950/10 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-green-300/20 blur-3xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">
              Communications centre
            </p>

            <h2
              id="announcements-page-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Announcements
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Create priority-based notices for the portfolio. Published
              notices are stored on the server and shared with all visitors.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live Announcements
          </div>
        </div>

        <div className="relative mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm leading-6 text-emerald-900">
          <strong className="block">Server publishing</strong>
          Announcements are published through the protected backend API and
          stored in MongoDB. Active notices appear on the public portfolio.
          Super Admins can delete any announcement. Normal admins can delete
          only their own announcements.
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Create Announcement Form */}
        <form onSubmit={saveAnnouncement} className={panelClass}>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Compose notice
            </p>

            <h3 className="mt-2 text-xl font-bold text-slate-900">
              Create an announcement
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Audience: All Portfolio Visitors
            </p>
          </div>

          <label
            className="mb-2 block text-sm font-semibold text-slate-700"
            htmlFor="announcement-title"
          >
            Title
          </label>

          <input
            id="announcement-title"
            value={announcementTitle}
            onChange={(event) => setAnnouncementTitle(event.target.value)}
            maxLength={100}
            placeholder="e.g. Scheduled maintenance"
            className={`${inputClass} mb-4`}
          />

          <div className="mb-1 flex justify-between gap-3">
            <label
              className="text-sm font-semibold text-slate-700"
              htmlFor="announcement-message"
            >
              Message
            </label>

            <span className="text-xs text-slate-500">
              {announcementMessage.length}/1000
            </span>
          </div>

          <textarea
            id="announcement-message"
            value={announcementMessage}
            onChange={(event) =>
              setAnnouncementMessage(event.target.value)
            }
            maxLength={1000}
            rows={5}
            placeholder="Write a concise message for the admin team..."
            className={`${inputClass} mb-4 resize-y leading-6`}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Priority Selector */}
            <div className="relative">
              <label
                className="mb-2 block text-sm font-semibold text-slate-700"
                id="announcement-priority-label"
              >
                Priority
              </label>

              <button
                type="button"
                aria-labelledby="announcement-priority-label"
                aria-haspopup="listbox"
                aria-expanded={priorityMenuOpen}
                onClick={() =>
                  setPriorityMenuOpen((open: boolean) => !open)
                }
                className="flex w-full items-center justify-between rounded-xl border border-emerald-100 bg-white/80 px-3 py-3 text-left text-sm text-slate-900 transition hover:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      announcementPriority === "urgent"
                        ? "bg-rose-500"
                        : announcementPriority === "important"
                          ? "bg-amber-500"
                          : "bg-slate-400"
                    }`}
                  />

                  {announcementPriority === "urgent"
                    ? "Urgent"
                    : announcementPriority === "important"
                      ? "Important"
                      : "Normal"}
                </span>

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className={`h-4 w-4 text-slate-500 transition-transform ${
                    priorityMenuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                >
                  <path
                    d="m6 9 6 6 6-6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {priorityMenuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close priority menu"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setPriorityMenuOpen(false)}
                  />

                  <div
                    role="listbox"
                    aria-labelledby="announcement-priority-label"
                    className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-emerald-100 bg-white p-1.5 shadow-2xl shadow-emerald-950/10"
                  >
                    {(
                      [
                        {
                          value: "normal",
                          label: "Normal",
                          dot: "bg-slate-400",
                        },
                        {
                          value: "important",
                          label: "Important",
                          dot: "bg-amber-500",
                        },
                        {
                          value: "urgent",
                          label: "Urgent",
                          dot: "bg-rose-500",
                        },
                      ] as const
                    ).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={
                          announcementPriority === option.value
                        }
                        onClick={() => {
                          setAnnouncementPriority(option.value)
                          setPriorityMenuOpen(false)
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                          announcementPriority === option.value
                            ? "bg-emerald-50 text-emerald-800"
                            : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${option.dot}`}
                        />

                        {option.label}

                        {announcementPriority === option.value && (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="ml-auto h-4 w-4 text-emerald-700"
                            aria-hidden="true"
                          >
                            <path
                              d="m5 12 4 4L19 6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Expiry Date */}
            <div>
              <label
                className="mb-2 block text-sm font-semibold text-slate-700"
                htmlFor="announcement-expiry"
              >
                Expiry date{" "}
                <span className="font-normal text-slate-500">
                  (optional)
                </span>
              </label>

              <input
                id="announcement-expiry"
                type="date"
                value={announcementExpiry}
                onChange={(event) =>
                  setAnnouncementExpiry(event.target.value)
                }
                min={new Date().toISOString().slice(0, 10)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Attachment */}
          <div className="mt-4">
            <label
              className="mb-2 block text-sm font-semibold text-slate-700"
              htmlFor="announcement-attachment"
            >
              Attachment{" "}
              <span className="font-normal text-slate-500">
                (optional)
              </span>
            </label>

            <label
              htmlFor="announcement-attachment"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-5 text-center transition hover:border-emerald-500 hover:bg-emerald-50"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="mb-2 h-7 w-7 text-emerald-700"
                aria-hidden="true"
              >
                <path
                  d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <span className="text-sm font-semibold text-slate-800">
                {announcementFile
                  ? announcementFile.name
                  : "Choose a file or click to browse"}
              </span>

              <span className="mt-1 text-xs text-slate-500">
                PDF, PNG, JPG or WebP · Maximum 2 MB
              </span>

              <input
                id="announcement-attachment"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(event) =>
                  setAnnouncementFile(event.target.files?.[0] ?? null)
                }
              />
            </label>

            {announcementFile && (
              <button
                type="button"
                onClick={() => setAnnouncementFile(null)}
                className="mt-2 text-xs font-semibold text-rose-600 transition hover:text-rose-700"
              >
                Remove attachment
              </button>
            )}
          </div>

          {/* Form Feedback */}
          {announcementFormError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {announcementFormError}
            </p>
          )}

          {announcementFormSuccess && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-800"
            >
              {announcementFormSuccess}
            </p>
          )}

          {/* Publish Button */}
          <button
            type="submit"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:from-emerald-700 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M12 5v14M5 12h14"
                strokeLinecap="round"
              />
            </svg>

            Publish announcement
          </button>

          <p className="mt-3 text-center text-xs leading-5 text-slate-500">
            Super Admin: delete any notice · Admin: delete your own notices
            only.
          </p>
        </form>

        {/* Saved Announcements */}
        <div className={panelClass}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Notice archive
              </p>

              <h3 className="mt-2 text-xl font-bold text-slate-900">
                Saved announcements
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {visibleAnnouncements.length} active on the server
              </p>
            </div>

            <span className="w-fit rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              Published announcements
            </span>
          </div>

          {/* Filters */}
          <div className="mt-5 grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <input
              aria-label="Search announcements"
              value={announcementSearch}
              onChange={(event) =>
                setAnnouncementSearch(event.target.value)
              }
              placeholder="Search title or message..."
              className={`${filterClass} sm:col-span-2 xl:col-span-1`}
            />

            <select
              aria-label="Filter by priority"
              value={announcementPriorityFilter}
              onChange={(event) =>
                setAnnouncementPriorityFilter(event.target.value)
              }
              className={filterClass}
            >
              <option value="all">All priorities</option>
              <option value="normal">Normal</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>

            <select
              aria-label="Filter by date"
              value={announcementDateFilter}
              onChange={(event) =>
                setAnnouncementDateFilter(event.target.value)
              }
              className={filterClass}
            >
              <option value="all">All dates</option>
              <option value="today">Today</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="custom">Custom range</option>
            </select>

            {announcementDateFilter === "custom" && (
              <>
                <input
                  aria-label="Date from"
                  type="date"
                  value={announcementDateFrom}
                  onChange={(event) =>
                    setAnnouncementDateFrom(event.target.value)
                  }
                  className={filterClass}
                />

                <input
                  aria-label="Date to"
                  type="date"
                  value={announcementDateTo}
                  onChange={(event) =>
                    setAnnouncementDateTo(event.target.value)
                  }
                  className={filterClass}
                />
              </>
            )}

            <select
              aria-label="Filter by admin"
              value={announcementAdminFilter}
              onChange={(event) =>
                setAnnouncementAdminFilter(event.target.value)
              }
              className={filterClass}
            >
              <option value="all">All admins</option>

              {announcementAdminOptions.map(
                ([key, item]: [string, Announcement]) => (
                  <option key={key} value={key}>
                    {item.createdByName}
                    {item.createdByEmail
                      ? ` (${item.createdByEmail})`
                      : ""}
                  </option>
                ),
              )}
            </select>

            <select
              aria-label="Filter by status"
              value={announcementStatusFilter}
              onChange={(event) =>
                setAnnouncementStatusFilter(event.target.value)
              }
              className={filterClass}
            >
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="all">All statuses</option>
            </select>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2 xl:col-span-3">
              <p className="text-xs text-slate-500">
                Showing {filteredAnnouncements.length} of{" "}
                {announcements.length} announcements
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
                className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                Clear filters
              </button>
            </div>
          </div>

          {/* Announcement List */}
          <div className="mt-3 space-y-3">
            {filteredAnnouncements.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/30 px-4 py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path
                      d="m3 11 18-5-5 17-4-7-9-5Z"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <p className="mt-3 font-semibold text-slate-800">
                  No announcements yet
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Create a notice using the form.
                </p>
              </div>
            ) : (
              filteredAnnouncements.map((item: Announcement) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm shadow-emerald-950/5 transition hover:border-emerald-200 hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          item.priority === "urgent"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : item.priority === "important"
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {item.priority}
                      </span>

                      <span className="text-xs text-slate-500">
                        Created {formatDate(item.createdAt)}
                      </span>
                    </div>

                    {canDeleteAnnouncement(item) && (
                      <button
                        type="button"
                        onClick={() => void deleteAnnouncement(item.id)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  {/* Author Details */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2">
                    <span className="text-xs text-slate-500">
                      Posted by
                    </span>

                    <span className="text-xs font-semibold text-slate-800">
                      {item.createdByName}
                    </span>

                    <span className="rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
                      {item.createdByRole === "superadmin"
                        ? "Super Admin"
                        : "Admin"}
                    </span>

                    {item.createdByEmail && (
                      <span className="text-xs text-slate-500">
                        {item.createdByEmail}
                      </span>
                    )}
                  </div>

                  <h4 className="mt-3 break-words text-base font-bold text-slate-900">
                    {item.title}
                  </h4>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                    {item.message}
                  </p>

                  {/* Attachment Preview */}
                  {item.attachment && (
                    <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="break-all text-sm font-semibold text-slate-900">
                            {item.attachment.fileName}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {formatFileSize(item.attachment.sizeBytes)}
                          </p>
                        </div>

                        <a
                          href={item.attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={item.attachment.fileName}
                          className="inline-flex shrink-0 items-center rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
                        >
                          {item.attachment.mimeType === "application/pdf"
                            ? "View / Download PDF"
                            : "View / Download"}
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
                            className="max-h-64 max-w-full rounded-lg border border-emerald-100 object-contain"
                          />
                        </a>
                      )}
                    </div>
                  )}

                  {item.expiresAt && (
                    <p className="mt-3 text-xs text-slate-500">
                      Expires {formatDate(item.expiresAt)}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
