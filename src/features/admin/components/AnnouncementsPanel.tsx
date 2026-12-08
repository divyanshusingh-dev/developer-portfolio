import type { Announcement } from "../types/types"

// The parent passes a single, internally controlled props object for this panel.
// Keep this boundary permissive until the panel is split into a dedicated feature API.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Props = Record<string, any>

export default function AnnouncementsPanel(props: Props) {
  const {
    announcementAdminOptions,
    activeTab, saveAnnouncement, announcementTitle, setAnnouncementTitle,
    announcementMessage, setAnnouncementMessage, announcementPriority,
    setAnnouncementPriority, priorityMenuOpen, setPriorityMenuOpen,
    announcementExpiry, setAnnouncementExpiry, announcementFile, setAnnouncementFile,
    announcementFormError, announcementFormSuccess, visibleAnnouncements,
    filteredAnnouncements, announcements, setAnnouncementSearch,
    setAnnouncementPriorityFilter, setAnnouncementDateFilter, setAnnouncementDateFrom,
    setAnnouncementDateTo, setAnnouncementAdminFilter, setAnnouncementStatusFilter,
    announcementSearch, announcementPriorityFilter, announcementDateFilter,
    announcementDateFrom, announcementDateTo, announcementAdminFilter,
    announcementStatusFilter, formatDate, formatFileSize, canDeleteAnnouncement,
    deleteAnnouncement,
  } = props
  return (
      <div hidden={activeTab !== "announcements"} className="mx-auto w-full max-w-7xl space-y-6">
        <section aria-labelledby="announcements-page-heading" className="overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-white to-blue-100/5 p-6 shadow-2xl shadow-violet-950/10 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.22em] text-violet-300">Communications centre</p><h2 id="announcements-page-heading" className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Announcements</h2><p className="mt-3 text-sm leading-6 text-slate-500">Create priority-based notices for the portfolio. Published notices are stored on the server and shared with all visitors.</p></div>
            <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/5 px-3 py-2 text-xs font-semibold text-emerald-200"><span className="h-2 w-2 rounded-full bg-emerald-300" /> Live Announcements</div>
          </div>
          <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm leading-6 text-emerald-100"><strong className="block">Server publishing</strong>Announcements are published through the protected backend API and stored in MongoDB. Active notices appear on the public portfolio. Super Admins can delete any announcement. Normal admins can delete only their own announcements.</div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <form onSubmit={saveAnnouncement} className="rounded-3xl border border-slate-200 bg-slate-100 p-5 shadow-xl sm:p-6">
            <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Compose notice</p><h3 className="mt-2 text-xl font-bold text-slate-900">Create an announcement</h3><p className="mt-1 text-sm text-slate-500">Audience : All Portfolio Visitors</p></div>
            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="announcement-title">Title</label>
            <input id="announcement-title" value={announcementTitle} onChange={(event) => setAnnouncementTitle(event.target.value)} maxLength={100} placeholder="e.g. Scheduled maintenance" className="mb-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-600 focus:border-blue-500" />
            <div className="mb-1 flex justify-between gap-3"><label className="text-sm font-semibold text-slate-700" htmlFor="announcement-message">Message</label><span className="text-xs text-slate-600">{announcementMessage.length}/1000</span></div>
            <textarea id="announcement-message" value={announcementMessage} onChange={(event) => setAnnouncementMessage(event.target.value)} maxLength={1000} rows={5} placeholder="Write a concise message for the admin teamÃ¢â‚¬Â¦" className="mb-4 w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none placeholder:text-slate-600 focus:border-blue-500" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="relative"><label className="mb-2 block text-sm font-semibold text-slate-700" id="announcement-priority-label">Priority</label><button type="button" aria-labelledby="announcement-priority-label" aria-haspopup="listbox" aria-expanded={priorityMenuOpen} onClick={() => setPriorityMenuOpen((open: boolean) => !open)} className="flex w-full items-center justify-between rounded-xl border border-blue-200 bg-white px-3 py-3 text-left text-sm text-slate-900 shadow-[0_0_0_1px_rgba(34,211,238,0.08)] transition hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"><span className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${announcementPriority === "urgent" ? "bg-rose-400" : announcementPriority === "important" ? "bg-amber-400" : "bg-slate-400"}`} />{announcementPriority === "urgent" ? "Urgent" : announcementPriority === "important" ? "Important" : "Normal"}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`h-4 w-4 text-slate-500 transition-transform ${priorityMenuOpen ? "rotate-180" : ""}`} aria-hidden="true"><path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg></button>{priorityMenuOpen && <><button type="button" aria-label="Close priority menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setPriorityMenuOpen(false)} /><div role="listbox" aria-labelledby="announcement-priority-label" className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-1.5 shadow-2xl shadow-black/40 animate-in fade-in slide-in-from-top-1 duration-150">{([{value:"normal",label:"Normal",dot:"bg-slate-400"},{value:"important",label:"Important",dot:"bg-amber-400"},{value:"urgent",label:"Urgent",dot:"bg-rose-400"}] as const).map((option) => <button key={option.value} type="button" role="option" aria-selected={announcementPriority === option.value} onClick={() => { setAnnouncementPriority(option.value); setPriorityMenuOpen(false) }} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition ${announcementPriority === option.value ? "bg-blue-50 text-blue-800" : "text-slate-700 hover:bg-slate-200 hover:text-blue-700"}`}><span className={`h-2.5 w-2.5 rounded-full ${option.dot}`} />{option.label}{announcementPriority === option.value && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-auto h-4 w-4 text-blue-700" aria-hidden="true"><path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round"/></svg>}</button>)}</div></>}</div>
              <div><label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="announcement-expiry">Expiry date <span className="font-normal text-slate-500">(optional)</span></label><input id="announcement-expiry" type="date" value={announcementExpiry} onChange={(event) => setAnnouncementExpiry(event.target.value)} min={new Date().toISOString().slice(0, 10)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-blue-500" /></div>
            </div>
            <div className="mt-4"><label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="announcement-attachment">Attachment <span className="font-normal text-slate-500">(optional)</span></label><label htmlFor="announcement-attachment" className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-blue-200 bg-white px-4 py-5 text-center transition hover:border-blue-300 hover:bg-blue-50"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="mb-2 h-7 w-7 text-blue-700" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" strokeLinejoin="round"/></svg><span className="text-sm font-semibold text-slate-800">{announcementFile ? announcementFile.name : "Choose a file or click to browse"}</span><span className="mt-1 text-xs text-slate-500">PDF, PNG, JPG or WebP Ã‚Â· Maximum 2 MB</span><input id="announcement-attachment" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => setAnnouncementFile(event.target.files?.[0] ?? null)} /></label>{announcementFile && <button type="button" onClick={() => setAnnouncementFile(null)} className="mt-2 text-xs font-semibold text-rose-300 transition hover:text-rose-200">Remove attachment</button>}</div>
            {announcementFormError && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{announcementFormError}</p>}
            {announcementFormSuccess && <p role="status" className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm leading-6 text-emerald-200">{announcementFormSuccess}</p>}
            <button type="submit" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-blue-600"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><path d="M12 5v14M5 12h14" strokeLinecap="round"/></svg>Publish announcement</button>
            <p className="mt-3 text-center text-xs leading-5 text-slate-500">Super Admin: delete any notice Ã‚Â· Admin: delete your own notices only.</p>
          </form>

          <div className="rounded-3xl border border-slate-200 bg-slate-100 p-5 shadow-xl sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-300">Notice archive</p><h3 className="mt-2 text-xl font-bold text-slate-900">Saved announcements</h3><p className="mt-1 text-sm text-slate-500">{visibleAnnouncements.length} active on the server</p></div><span className="w-fit rounded-full border border-emerald-400/20 px-3 py-1 text-xs text-emerald-300">Published announcement</span></div>
            <div className="mt-5 grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <input aria-label="Search announcements" value={announcementSearch} onChange={(event) => setAnnouncementSearch(event.target.value)} placeholder="Search title or messageÃ¢â‚¬Â¦" className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-500 sm:col-span-2 xl:col-span-1" />
              <select aria-label="Filter by priority" value={announcementPriorityFilter} onChange={(event) => setAnnouncementPriorityFilter(event.target.value)} className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="all">All priorities</option><option value="normal">Normal</option><option value="important">Important</option><option value="urgent">Urgent</option></select>
              <select aria-label="Filter by date" value={announcementDateFilter} onChange={(event) => setAnnouncementDateFilter(event.target.value)} className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="all">All dates</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="custom">Custom range</option></select>
              {announcementDateFilter === "custom" && <><input aria-label="Date from" type="date" value={announcementDateFrom} onChange={(event) => setAnnouncementDateFrom(event.target.value)} className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"/><input aria-label="Date to" type="date" value={announcementDateTo} onChange={(event) => setAnnouncementDateTo(event.target.value)} className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"/></>}
              <select aria-label="Filter by admin" value={announcementAdminFilter} onChange={(event) => setAnnouncementAdminFilter(event.target.value)} className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="all">All admins</option>{announcementAdminOptions.map(([key, item]: [string, Announcement]) => <option key={key} value={key}>{item.createdByName}{item.createdByEmail ? ` (${item.createdByEmail})` : ""}</option>)}</select>
              <select aria-label="Filter by status" value={announcementStatusFilter} onChange={(event) => setAnnouncementStatusFilter(event.target.value)} className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"><option value="active">Active</option><option value="expired">Expired</option><option value="all">All statuses</option></select>
              <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2 xl:col-span-3"><p className="text-xs text-slate-500">Showing {filteredAnnouncements.length} of {announcements.length} announcements</p><button type="button" onClick={() => { setAnnouncementSearch(""); setAnnouncementPriorityFilter("all"); setAnnouncementDateFilter("all"); setAnnouncementDateFrom(""); setAnnouncementDateTo(""); setAnnouncementAdminFilter("all"); setAnnouncementStatusFilter("active") }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200">Clear filters</button></div>
            </div>
            <div className="mt-3 space-y-3">
              {filteredAnnouncements.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200 text-slate-500"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden="true"><path d="m3 11 18-5-5 17-4-7-9-5Z" strokeLinejoin="round"/></svg></div><p className="mt-3 font-semibold text-slate-700">No announcements yet</p><p className="mt-1 text-sm text-slate-500">Create a notice using the form.</p></div> : filteredAnnouncements.map((item: Announcement) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${item.priority === "urgent" ? "border-red-400/30 bg-red-400/10 text-red-300" : item.priority === "important" ? "border-amber-400/30 bg-amber-400/10 text-amber-200" : "border-blue-200 bg-blue-50 text-blue-700"}`}>{item.priority}</span><span className="text-xs text-slate-500">Created {formatDate(item.createdAt)}</span></div>{canDeleteAnnouncement(item) && <button type="button" onClick={() => void deleteAnnouncement(item.id)} className="rounded-lg border border-red-400/20 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-400/10">Delete</button>}</div><div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2"><span className="text-xs text-slate-500">Posted by</span><span className="text-xs font-semibold text-slate-700">{item.createdByName}</span><span className="rounded-full border border-violet-400/20 bg-violet-400/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-200">{item.createdByRole === "superadmin" ? "Super Admin" : "Admin"}</span>{item.createdByEmail && <span className="text-xs text-slate-500">{item.createdByEmail}</span>}</div><h4 className="mt-3 break-words text-base font-bold text-slate-900">{item.title}</h4><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">{item.message}</p>{item.attachment && (
                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all text-sm font-semibold text-slate-900">{item.attachment.fileName}</p>
                      <p className="mt-1 text-xs text-slate-500">{formatFileSize(item.attachment.sizeBytes)}</p>
                    </div>
                    <a
                      href={item.attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={item.attachment.fileName}
                      className="inline-flex shrink-0 items-center rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
                    >
                      {item.attachment.mimeType === "application/pdf" ? "View / Download PDF" : "View / Download"}
                    </a>
                  </div>
                  {item.attachment.mimeType.startsWith("image/") && (
                    <a href={item.attachment.url} target="_blank" rel="noopener noreferrer" className="mt-3 block">
                      <img src={item.attachment.url} alt={item.attachment.fileName} className="max-h-64 max-w-full rounded-lg border border-slate-200 object-contain" />
                    </a>
                  )}
                </div>
              )}{item.expiresAt && <p className="mt-3 text-xs text-slate-500">Expires {formatDate(item.expiresAt)}</p>}</article>)}
            </div>
          </div>
        </div>
      </div>
  )
}

