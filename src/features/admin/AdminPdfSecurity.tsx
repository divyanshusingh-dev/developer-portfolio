import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import type {
  ChangeEvent,
  FormEvent,
} from "react"
import AdminLogin from "./components/AdminLogin"
import AdminManagement from "./components/AdminManagement"
import AnnouncementsPanel from "./components/AnnouncementsPanel"
import type { AdminRequest, AdminUser, ActivityLogEntry, AdminConfirmation } from "./components/AdminManagement"


// Admin section support: shared types, configuration, utilities and API services are
// colocated here to keep the dashboard section self-contained.
// ---- Inlined from types/types.ts ----
type PdfSetting = {
  slot: string
  fileName: string
  displayName: string
  isSemester: boolean
  protected: boolean
  enabled: boolean
  effectiveProtected: boolean
  sgpa: number | null
  percentage: number | null
  sizeBytes: number
  uploadedAt: string | null
  builtIn: boolean
  hasFile: boolean
  available: boolean
}

 type SecurityResponse = {
  masterProtected: boolean
  files: PdfSetting[]
  overallCgpa: number | null
}

 type Announcement = {
  id: string
  title: string
  message: string
  priority: "normal" | "important" | "urgent"
  createdAt: string
  expiresAt: string | null
  createdById?: string
  createdByName: string
  createdByEmail: string
  createdByRole: string
  attachment?: { fileName: string; mimeType: string; sizeBytes: number; url: string } | null
}

// ---- Inlined from config/config.ts ----
const API_BASE =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000"
    : "https://developer-portfolio-8.onrender.com"

// Read API responses safely. If the server/proxy returns an HTML error page,
// show a useful message instead of the confusing "Unexpected token '<'" error.
 const PDF_OPTIONS = [
  {
    slot: "classX",
    label: "10th Marksheet",
    fileName: "10th-marksheet.pdf",
  },
  {
    slot: "classXII",
    label: "12th Marksheet",
    fileName: "12th-marksheet.pdf",
  },
  {
    slot: "classXMigration",
    label: "10th Migration Certificate",
    fileName: "10th-Migration Certificate.pdf",
  },
  {
    slot: "classXIIMigration",
    label: "12th Migration Certificate",
    fileName: "12th-Migration Certificate.pdf",
  },
  {
    slot: "firstSemester",
    label: "1st Semester",
    fileName: "1st-semester-dmc.pdf",
  },
  {
    slot: "secondSemester",
    label: "2nd Semester",
    fileName: "2nd-semester-dmc.pdf",
  },
  {
    slot: "thirdSemester",
    label: "3rd Semester",
    fileName: "3rd-semester-dmc.pdf",
  },
  {
    slot: "fourthSemester",
    label: "4th Semester",
    fileName: "4th-semester-dmc.pdf",
  },
  {
    slot: "fifthSemester",
    label: "5th Semester",
    fileName: "5th-semester-dmc.pdf",
  },
  {
    slot: "sixthSemester",
    label: "6th Semester",
    fileName: "6th-semester-dmc.pdf",
  },
  {
    slot: "degreeCertificate",
    label: "Degree Certificate",
    fileName: "degree-certificate.pdf",
  },
  {
    slot: "resume",
    label: "Resume",
    fileName: "resume.pdf",
  },
]

 const SEMESTER_SLOTS = new Set([
  "firstSemester",
  "secondSemester",
  "thirdSemester",
  "fourthSemester",
  "fifthSemester",
  "sixthSemester",
])

 const SCHOOL_MARKSHEET_SLOTS = new Set([
  "classX",
  "classXII",
])

// ---- Inlined from utils/utils.ts ----
async function readApiResponse(response: Response): Promise<unknown> {
  const responseText = await response.text()

  if (!responseText.trim()) return {}

  try {
    return JSON.parse(responseText)
  } catch {
    const endpointHint = response.url || "the API endpoint"

    if (responseText.trimStart().startsWith("<")) {
      throw new Error(
        `The server returned an HTML page instead of JSON (${response.status}). Check that the latest backend is deployed and the API route exists: ${endpointHint}`,
      )
    }

    throw new Error(`The server returned an invalid response (${response.status}).`)
  }
}

type ApiRecord = Record<string, unknown>

function asRecord(value: unknown): ApiRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as ApiRecord
    : {}
}

 function normalizeAnnouncement(value: unknown): Announcement {
  const raw = asRecord(value)
  const rawAttachment = asRecord(raw.attachment)

  const attachmentUrl = typeof rawAttachment.url === "string"
    ? (rawAttachment.url.startsWith("http")
        ? rawAttachment.url
        : `${API_BASE}${rawAttachment.url}`)
    : ""

  return {
    ...raw,
    id: String(raw.id ?? raw._id ?? ""),
    title: String(raw.title ?? ""),
    message: String(raw.message ?? ""),
    priority:
      raw.priority === "urgent" || raw.priority === "important"
        ? raw.priority
        : "normal",
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    expiresAt: raw.expiresAt ? String(raw.expiresAt) : null,

    createdById: String(
      raw.createdById ??
      asRecord(raw.createdBy)._id ??
      asRecord(raw.createdBy).id ??
      asRecord(raw.postedBy)._id ??
      "",
    ),

    createdByName: String(
      raw.createdByName ||
      raw.postedByName ||
      asRecord(raw.createdBy).name ||
      asRecord(raw.postedBy).name ||
      raw.adminName ||
      (typeof raw.createdBy === "string" && !raw.createdBy.includes("@")
        ? raw.createdBy
        : "") ||
      "Unknown admin",
    ),

    createdByEmail: String(
      raw.createdByEmail ??
      raw.postedByEmail ??
      asRecord(raw.createdBy).email ??
      asRecord(raw.postedBy).email ??
      raw.adminEmail ??
      "",
    ).toLowerCase(),

    createdByRole: String(
      raw.createdByRole ??
      raw.postedByRole ??
      asRecord(raw.createdBy).role ??
      asRecord(raw.postedBy).role ??
      "admin",
    ),

    attachment: attachmentUrl
      ? {
          fileName: String(
            rawAttachment.name || rawAttachment.originalName || "attachment",
          ),
          mimeType: String(
            rawAttachment.mimeType || "application/octet-stream",
          ),
          sizeBytes: Number(rawAttachment.sizeBytes || 0),
          url: attachmentUrl,
        }
      : null,
  }
}

 function formatFileSize(bytes: number): string {
  if (!bytes) return "Not available"

  if (bytes < 1024) return `${bytes} B`

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

 function formatDate(value: string | null): string {
  if (!value) return "Not updated"

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

// ---- Inlined from utils/announcementFilters.ts ----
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
 function getAnnouncementViewData(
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

// ---- Inlined from utils/adminFilters.ts ----
/** Filters administrator records by name, email, and status. */
 function getFilteredAdmins(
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

// ---- Inlined from utils/adminReport.ts ----
/** Build the administrator CSV using the same columns and escaping as the admin panel. */
 function buildAdminReportCsv(users: AdminUser[]): string {
  const rows = [
    ["Name", "Email", "Role", "Status", "Created At", "Updated At"],
    ...users.map((user) => [user.name, user.email, user.role, user.status, user.createdAt, user.updatedAt]),
  ]
  return rows
    .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\r\n")
}

// ---- Inlined from services/activityLog.ts ----
const ACTIVITY_LOG_STORAGE_KEY = "admin_panel_activity_log"
const SEEN_PENDING_STORAGE_KEY = "admin_panel_seen_pending"

/** Read the locally saved activity history, tolerating unavailable or malformed storage. */
 function loadActivityLog(): ActivityLogEntry[] {
  try {
    const stored = localStorage.getItem(ACTIVITY_LOG_STORAGE_KEY)
    if (!stored) return []
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? (parsed.slice(0, 30) as ActivityLogEntry[]) : []
  } catch {
    return []
  }
}

/** Read the number of pending requests already acknowledged by the current browser. */
 function loadSeenPendingCount(): number {
  try {
    return Number(localStorage.getItem(SEEN_PENDING_STORAGE_KEY) || "0")
  } catch {
    return 0
  }
}

 function createActivityLogEntry(action: string, detail: string): ActivityLogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    detail,
    at: new Date().toISOString(),
  }
}

 function saveActivityLog(entries: ActivityLogEntry[]): void {
  try {
    localStorage.setItem(ACTIVITY_LOG_STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // Storage may be unavailable; the in-memory activity log still works.
  }
}

 function saveSeenPendingCount(count: number): void {
  try {
    localStorage.setItem(SEEN_PENDING_STORAGE_KEY, String(count))
  } catch {
    // Storage may be unavailable; the in-memory notification state still works.
  }
}

// ---- Inlined from services/pdfActions.ts ----
async function fetchAdminPdf(
  apiBase: string,
  file: PdfSetting,
  password: string,
  email: string,
  preview: boolean,
): Promise<Blob> {
  if (!file.hasFile) {
    throw new Error(`${file.displayName} has not been uploaded yet.`)
  }

  const endpoint = preview
    ? `/api/admin/pdf/preview/${encodeURIComponent(file.fileName)}`
    : `/api/admin/pdf/${encodeURIComponent(file.fileName)}`
  const response = await fetch(`${apiBase}${endpoint}`, {
    headers: {
      "X-Admin-Password": password,
      "X-Admin-Email": email,
    },
  })

  if (!response.ok) {
    let message = preview ? "Unable to preview PDF." : "Unable to download PDF."
    try {
      const data = await response.json()
      if (data && typeof data.message === "string") message = data.message
    } catch {
      // Keep the fallback message when the server response is not JSON.
    }
    throw new Error(message)
  }

  return response.blob()
}

 async function downloadAdminPdf(
  apiBase: string,
  file: PdfSetting,
  password: string,
  email: string,
): Promise<void> {
  const blob = await fetchAdminPdf(apiBase, file, password, email, false)
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = file.fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

 async function previewAdminPdf(
  apiBase: string,
  file: PdfSetting,
  password: string,
  email: string,
): Promise<void> {
  const blob = await fetchAdminPdf(apiBase, file, password, email, true)
  const url = URL.createObjectURL(blob)
  window.open(url, "_blank", "noopener,noreferrer")
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

// ---- Inlined from services/pdfManagementApi.ts ----
type AdminCredentials = { password: string; email: string }
type ApiResponse = { message?: string; [key: string]: unknown }

async function sendPdfManagementRequest(
  path: string,
  method: "DELETE" | "PATCH",
  credentials: AdminCredentials,
  body?: Record<string, string>
): Promise<ApiResponse> {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      "X-Admin-Password": credentials.password,
      "X-Admin-Email": credentials.email,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })

  const data = (await response.json()) as ApiResponse
  if (!response.ok) {
    throw new Error(data.message || "Unable to update PDF settings.")
  }
  return data
}

 function deleteAdminPdf(
  fileName: string,
  credentials: AdminCredentials
): Promise<ApiResponse> {
  return sendPdfManagementRequest(
    `/api/admin/pdf/${encodeURIComponent(fileName)}`,
    "DELETE",
    credentials
  )
}

 function changeAdminPdfPassword(
  fileName: string,
  nextPassword: string,
  credentials: AdminCredentials
): Promise<ApiResponse> {
  return sendPdfManagementRequest(
    `/api/admin/security/password/${encodeURIComponent(fileName)}`,
    "PATCH",
    credentials,
    { password: nextPassword }
  )
}

 function changeAllAdminPdfPasswords(
  nextPassword: string,
  credentials: AdminCredentials
): Promise<ApiResponse> {
  return sendPdfManagementRequest(
    "/api/admin/security/password/all",
    "PATCH",
    credentials,
    { password: nextPassword }
  )
}

// ---- Inlined from services/pdfUpload.ts ----
type UploadAdminPdfOptions = {
  apiBase: string
  file: File
  slot: string
  password: string
  protected: boolean
  sgpa?: string
  percentage?: string
  adminPassword: string
  adminEmail: string
}

type UploadAdminPdfResponse = {
  message?: string
}

 async function uploadAdminPdf(
  options: UploadAdminPdfOptions,
): Promise<UploadAdminPdfResponse> {
  const formData = new FormData()
  formData.append("pdf", options.file)
  formData.append("slot", options.slot)
  formData.append("password", options.password)
  formData.append("protected", options.protected ? "true" : "false")

  if (options.sgpa !== undefined) {
    formData.append("sgpa", options.sgpa)
  }

  if (options.percentage !== undefined) {
    formData.append("percentage", options.percentage)
  }

  const response = await fetch(`${options.apiBase}/api/admin/pdf/upload`, {
    method: "POST",
    headers: {
      "X-Admin-Password": options.adminPassword,
      "X-Admin-Email": options.adminEmail,
    },
    body: formData,
  })

  const data = (await response.json()) as UploadAdminPdfResponse

  if (!response.ok) {
    throw new Error(data.message || "Unable to upload PDF.")
  }

  return data
}

// ---- Inlined from services/announcementUpload.ts ----
type AnnouncementUploadOptions = {
  title: string
  message: string
  priority: string
  expiry: string
  file: File | null
}

 function buildAnnouncementFormData(options: AnnouncementUploadOptions): FormData {
  if (options.file) {
    const allowedTypes = ["application/pdf", "image/png", "image/jpeg", "image/webp"]
    if (!allowedTypes.includes(options.file.type)) {
      throw new Error("Choose a PDF, PNG, JPG, or WebP file.")
    }
    if (options.file.size > 2 * 1024 * 1024) {
      throw new Error("Attachment must be 2 MB or smaller.")
    }
  }

  // Backend expects multipart/form-data with the uploaded file in req.file.
  const formData = new FormData()
  formData.append("title", options.title)
  formData.append("message", options.message)
  formData.append("priority", options.priority)
  formData.append(
    "expiresAt",
    options.expiry ? new Date(`${options.expiry}T23:59:59`).toISOString() : "",
  )
  if (options.file) formData.append("attachment", options.file)
  return formData
}

// ---- Inlined from services/announcementApi.ts ----
type ApiHeaders = Record<string, string>
type ApiResult = { message?: string; [key: string]: unknown }

function asApiRecord(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return {}
}

 async function fetchAnnouncements(apiBase: string): Promise<Announcement[]> {
  const response = await fetch(`${apiBase}/api/announcements`, {
    headers: { Accept: "application/json" },
  })

  const data = asApiRecord(await readApiResponse(response))

  if (!response.ok) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : `Unable to load announcements (HTTP ${response.status}).`,
    )
  }

  const parsed: Announcement[] = Array.isArray(data.announcements)
    ? data.announcements.map(normalizeAnnouncement).filter((item) => Boolean(item.id))
    : []

  return parsed.slice(0, 50)
}

 async function publishAnnouncement(
  apiBase: string,
  body: FormData,
  headers: ApiHeaders,
): Promise<ApiResult> {
  const response = await fetch(`${apiBase}/api/admin/announcements`, {
    method: "POST",
    headers,
    body,
  })

  const data = asApiRecord(await readApiResponse(response))

  if (!response.ok) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : `Unable to publish announcement (HTTP ${response.status}).`,
    )
  }

  return data
}

 async function removeAnnouncement(
  apiBase: string,
  id: string,
  headers: ApiHeaders,
): Promise<ApiResult> {
  const response = await fetch(
    `${apiBase}/api/admin/announcements/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers,
    },
  )

  const data = asApiRecord(await readApiResponse(response))

  if (!response.ok) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : `Unable to delete announcement (HTTP ${response.status}).`,
    )
  }

  return data
}

// ---- Inlined from services/passwordResetApi.ts ----
type ApiMessage = { message?: string }
type VerifyOtpResponse = ApiMessage & { resetToken: string }
type CompleteResetInput = {
  email: string
  resetToken: string
  newPassword: string
  confirmPassword: string
}

async function postPasswordReset<T extends ApiMessage>(
  endpoint: string,
  body: Record<string, string>,
  fallbackMessage: string,
  tolerateInvalidJson = false,
): Promise<T> {
  const response = await fetch(`${API_BASE}/api/admin/password-reset/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  const data = tolerateInvalidJson
    ? await response.json().catch(() => ({} as T)) as T
    : await response.json() as T

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage)
  }

  return data
}

 function requestAdminPasswordOtp(email: string): Promise<ApiMessage> {
  return postPasswordReset("request", { email }, "Unable to send OTP.")
}

 function verifyAdminPasswordOtp(
  email: string,
  otp: string,
): Promise<VerifyOtpResponse> {
  return postPasswordReset("verify", { email, otp }, "Invalid OTP.")
}

 function completeAdminPasswordReset(
  input: CompleteResetInput,
): Promise<ApiMessage> {
  return postPasswordReset("complete", input, "Unable to change admin password.", true)
}

// ---- Inlined from services/adminManagementApi.ts ----
type AdminManagementApiMessage = { message?: string }

async function readJson<T extends AdminManagementApiMessage>(response: Response, fallback: string): Promise<T> {
  const data = (await response.json()) as T
  if (!response.ok) throw new Error(data.message || fallback)
  return data
}

 function buildAdminHeaders(
  passwordValue = "",
  emailValue = "",
  includeJson = false,
): Record<string, string> {
  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    "X-Admin-Password": passwordValue,
    ...(emailValue ? { "X-Admin-Email": emailValue } : {}),
  }
}

 async function fetchAdminManagement(
  apiBase: string,
  headers: Record<string, string>,
): Promise<{ requests: AdminRequest[]; users: AdminUser[] }> {
  const [requestsResponse, usersResponse] = await Promise.all([
    fetch(`${apiBase}/api/admin/requests`, { headers }),
    fetch(`${apiBase}/api/admin/users`, { headers }),
  ])
  const [requestsData, usersData] = await Promise.all([
    readJson<{ requests?: AdminRequest[] } & AdminManagementApiMessage>(requestsResponse, "Unable to load admin requests."),
    readJson<{ users?: Array<AdminUser & { _id?: string }> } & AdminManagementApiMessage>(
      usersResponse,
      "Unable to load registered admins.",
    ),
  ])

  // MongoDB documents may arrive with only _id. The UI action handlers use id.
  const users: AdminUser[] = (usersData.users || []).map((user) => ({
    ...user,
    id: user.id || user._id || "",
  }))

  return { requests: requestsData.requests || [], users }
}

 async function submitAdminRegistrationApi(
  apiBase: string,
  payload: { name: string; email: string; password: string; confirmPassword: string },
): Promise<AdminManagementApiMessage> {
  const response = await fetch(`${apiBase}/api/admin/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  return readJson<AdminManagementApiMessage>(response, "Unable to submit registration.")
}

 async function updateAdminRequestApi(
  apiBase: string,
  id: string,
  action: "approve" | "reject",
  headers: Record<string, string>,
): Promise<AdminManagementApiMessage> {
  const response = await fetch(`${apiBase}/api/admin/requests/${id}/${action}`, { method: "POST", headers })
  return readJson<AdminManagementApiMessage>(response, `Unable to ${action} admin request.`)
}

 async function updateRegisteredAdminApi(
  apiBase: string,
  id: string,
  action: "disable" | "enable" | "delete",
  headers: Record<string, string>,
): Promise<AdminManagementApiMessage> {
  const method = action === "delete" ? "DELETE" : "POST"
  const response = await fetch(`${apiBase}/api/admin/users/${id}${action === "delete" ? "" : `/${action}`}`, { method, headers })
  return readJson<AdminManagementApiMessage>(response, `Unable to ${action} admin.`)
}

function AdminPdfSecurity() {
  const [password, setPassword] = useState(() => sessionStorage.getItem("admin_panel_password") || "")
const [adminEmail, setAdminEmail] = useState(() => sessionStorage.getItem("admin_panel_email") || "")
const [adminRole, setAdminRole] = useState<"superadmin" | "admin" | "">(() => {
  const savedPassword = sessionStorage.getItem("admin_panel_password")
  if (!savedPassword) return ""
  return (sessionStorage.getItem("admin_panel_role") ||
    (sessionStorage.getItem("admin_panel_email") ? "admin" : "superadmin")) as "superadmin" | "admin"
})
const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(sessionStorage.getItem("admin_panel_password")))
  
  
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  
  const [masterProtected, setMasterProtected] = useState(true)
  const [files, setFiles] = useState<PdfSetting[]>([])
  const [overallCgpa, setOverallCgpa] = useState<number | null>(null)

  const [selectedSlot, setSelectedSlot] = useState("firstSemester")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadPassword, setUploadPassword] = useState("")
  const [uploadProtected, setUploadProtected] = useState(true)
  const [uploadSgpa, setUploadSgpa] = useState("")
  const [uploadPercentage, setUploadPercentage] = useState("")

  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [successPopup, setSuccessPopup] = useState<{
  title: string
  message: string
} | null>(null)

  // Automatically dismiss success messages without requiring another click.
  useEffect(() => {
    if (!successPopup) return
    const timer = window.setTimeout(() => setSuccessPopup(null), 2500)
    return () => window.clearTimeout(timer)
  }, [successPopup])

  const [passwordModalFile, setPasswordModalFile] =
    useState<PdfSetting | null>(null)
  const [newPdfPassword, setNewPdfPassword] = useState("")

  const [academicEdit, setAcademicEdit] = useState<{ file: PdfSetting; type: "sgpa" | "percentage" } | null>(null)
  const [academicEditValue, setAcademicEditValue] = useState("")

  const [showAllPasswordModal, setShowAllPasswordModal] =
    useState(false)
  const [allPdfPassword, setAllPdfPassword] = useState("")
  const [allPdfPasswordConfirm, setAllPdfPasswordConfirm] =
    useState("")

  const [showAdminPasswordReset, setShowAdminPasswordReset] =
    useState(false)
  const [resetStep, setResetStep] =
    useState<"email" | "otp" | "password">("email")
  const [resetEmail, setResetEmail] = useState("")
  const [resetOtp, setResetOtp] = useState("")
  const [resetToken, setResetToken] = useState("")
  const [newAdminPassword, setNewAdminPassword] = useState("")
  const [confirmAdminPassword, setConfirmAdminPassword] = useState("")
  const [showNewAdminPassword, setShowNewAdminPassword] = useState(false)
  const [showConfirmAdminPassword, setShowConfirmAdminPassword] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [resetError, setResetError] = useState("")
  const [resetSuccess, setResetSuccess] = useState("")
  const [otpCooldown, setOtpCooldown] = useState(0)

  const [showAdminRegistration, setShowAdminRegistration] = useState(false)
  const [registrationName, setRegistrationName] = useState("")
  const [registrationEmail, setRegistrationEmail] = useState("")
  const [registrationPassword, setRegistrationPassword] = useState("")
  const [registrationConfirmPassword, setRegistrationConfirmPassword] = useState("")
  const [showRegistrationPassword, setShowRegistrationPassword] = useState(false)
  const [showRegistrationConfirmPassword, setShowRegistrationConfirmPassword] = useState(false)
  const [registrationLoading, setRegistrationLoading] = useState(false)
  const [registrationError, setRegistrationError] = useState("")
  const [registrationSuccess, setRegistrationSuccess] = useState("")

  const [pendingAdminRequests, setPendingAdminRequests] = useState<AdminRequest[]>([])
  const [registeredAdmins, setRegisteredAdmins] = useState<AdminUser[]>([])
  const [adminManagementLoading, setAdminManagementLoading] = useState(false)
  const [adminDataLastRefreshed, setAdminDataLastRefreshed] = useState<string | null>(null)
  const [adminSearch, setAdminSearch] = useState("")
  const [adminStatusFilter, setAdminStatusFilter] = useState("all")
  
  const [showActivityLog, setShowActivityLog] = useState(false)
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(() => loadActivityLog())
const [seenPendingCount, setSeenPendingCount] = useState(() => loadSeenPendingCount())
  const [confirmationModal, setConfirmationModal] = useState<AdminConfirmation | null>(null)
  const [activeTab, setActiveTab] = useState<"dashboard" | "announcements">("dashboard")
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [announcementSearch, setAnnouncementSearch] = useState("")
  const [announcementPriorityFilter, setAnnouncementPriorityFilter] = useState("all")
  const [announcementDateFilter, setAnnouncementDateFilter] = useState("all")
  const [announcementDateFrom, setAnnouncementDateFrom] = useState("")
  const [announcementDateTo, setAnnouncementDateTo] = useState("")
  const [announcementAdminFilter, setAnnouncementAdminFilter] = useState("all")
  const [announcementStatusFilter, setAnnouncementStatusFilter] = useState("active")
  const [announcementTitle, setAnnouncementTitle] = useState("")
  const [announcementMessage, setAnnouncementMessage] = useState("")
  const [announcementPriority, setAnnouncementPriority] = useState<Announcement["priority"]>("normal")
  const [announcementExpiry, setAnnouncementExpiry] = useState("")
  const [announcementFile, setAnnouncementFile] = useState<File | null>(null)
  const [priorityMenuOpen, setPriorityMenuOpen] = useState(false)
  const [announcementFormError, setAnnouncementFormError] = useState("")
  const [announcementFormSuccess, setAnnouncementFormSuccess] = useState("")

  const loadAnnouncements = async (): Promise<boolean> => {
    try {
      const parsed = await fetchAnnouncements(API_BASE)
      setAnnouncements(parsed)
      setAnnouncementFormError("")
      return true
    } catch (loadError) {
      setAnnouncementFormError(loadError instanceof Error ? loadError.message : "Unable to load announcements from the server.")
      return false
    }
  }

  useEffect(() => {
  let isMounted = true

  const load = async () => {
    try {
      const parsed = await fetchAnnouncements(API_BASE)

      if (!isMounted) return

      setAnnouncements(parsed)
      setAnnouncementFormError("")
    } catch (loadError) {
      if (!isMounted) return

      setAnnouncementFormError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load announcements from the server."
      )
    }
  }

  void load()

  return () => {
    isMounted = false
  }
}, [])

  const saveAnnouncement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAnnouncementFormError("")
    setAnnouncementFormSuccess("")
    const title = announcementTitle.trim()
    const message = announcementMessage.trim()
    if (!title || !message) {
      setAnnouncementFormError("Enter both an announcement title and message.")
      return
    }
    if (title.length > 100 || message.length > 1000) {
      setAnnouncementFormError("Title must be 100 characters or fewer and message 1,000 characters or fewer.")
      return
    }
    try {
      const formData = buildAnnouncementFormData({
        title,
        message,
        priority: announcementPriority,
        expiry: announcementExpiry,
        file: announcementFile,
      })

      const data = await publishAnnouncement(API_BASE, formData, getAdminHeaders(password, adminEmail))
      const refreshSucceeded = await loadAnnouncements()
      if (!refreshSucceeded) {
        throw new Error("The server accepted the announcement, but the list could not refresh. Check the API status before publishing again.")
      }
      setAnnouncementTitle("")
      setAnnouncementMessage("")
      setAnnouncementPriority("normal")
      setAnnouncementExpiry("")
      setAnnouncementFile(null)
      setAnnouncementFormSuccess(data.message || "Announcement published successfully.")
      recordActivity("Announcement published", title)
    } catch (saveError) {
      setAnnouncementFormError(saveError instanceof Error ? saveError.message : "Unable to publish announcement.")
    }
  }

  const canDeleteAnnouncement = (item: Announcement) => {
    if (adminRole === "superadmin") return true
    return Boolean(
      adminRole === "admin" &&
      item.createdByEmail &&
      item.createdByEmail === adminEmail.trim().toLowerCase(),
    )
  }

  const deleteAnnouncement = async (id: string) => {
    const item = announcements.find((announcement) => announcement.id === id)
    if (!item) return
    if (!canDeleteAnnouncement(item)) {
      setAnnouncementFormError("You can delete only announcements published by your own admin account.")
      return
    }
    if (!window.confirm(`Delete the announcement "${item.title}" from the live portfolio?`)) return
    setAnnouncementFormError("")
    setAnnouncementFormSuccess("")
    try {
      const data = await removeAnnouncement(API_BASE, id, getAdminHeaders(password, adminEmail))
      setAnnouncements((current) => current.filter((announcement) => announcement.id !== id))
      setAnnouncementFormSuccess(data.message || "Announcement deleted.")
      recordActivity("Announcement deleted", item.title)
    } catch (deleteError) {
      setAnnouncementFormError(deleteError instanceof Error ? deleteError.message : "Unable to delete announcement.")
    }
  }

  const { visibleAnnouncements, filteredAnnouncements, announcementAdminOptions } = getAnnouncementViewData(announcements, {
    search: announcementSearch,
    priority: announcementPriorityFilter,
    date: announcementDateFilter,
    dateFrom: announcementDateFrom,
    dateTo: announcementDateTo,
    admin: announcementAdminFilter,
    status: announcementStatusFilter,
  })

  useEffect(() => {
    if (pendingAdminRequests.length > seenPendingCount) {
      // In-app notification indicator; server-side push/email notifications require backend support.
    }
  }, [pendingAdminRequests.length, seenPendingCount])

  const recordActivity = (action: string, detail: string) => {
    const entry = createActivityLogEntry(action, detail)
    setActivityLog((current) => {
      const next = [entry, ...current].slice(0, 30)
      saveActivityLog(next)
      return next
    })
  }

  const markPendingNotificationsSeen = () => {
    setSeenPendingCount(pendingAdminRequests.length)
    saveSeenPendingCount(pendingAdminRequests.length)
  }

  const filteredAdmins = getFilteredAdmins(registeredAdmins, adminSearch, adminStatusFilter)

  const exportAdminReport = () => {
    const csv = buildAdminReportCsv(filteredAdmins)
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `admin-report-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    recordActivity("Report exported", `${filteredAdmins.length} administrator record(s) exported to CSV`)
  }

  const selectedOption = useMemo(
    () => PDF_OPTIONS.find((option) => option.slot === selectedSlot),
    [selectedSlot]
  )

  const selectedExistingFile = useMemo(
    () => files.find((file) => file.slot === selectedSlot),
    [files, selectedSlot]
  )

  const [isPdfDropdownOpen, setIsPdfDropdownOpen] = useState(false)
  const pdfDropdownRef = useRef<HTMLDivElement | null>(null)

    

  useEffect(() => {
    if (otpCooldown <= 0) return

    const timer = window.setInterval(() => {
      setOtpCooldown((current) => Math.max(0, current - 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [otpCooldown])

  const resetAdminPasswordFlow = () => {
    setShowAdminPasswordReset(true)
    setResetStep("email")
    setResetEmail("")
    setResetOtp("")
    setResetToken("")
    setNewAdminPassword("")
    setConfirmAdminPassword("")
    setResetError("")
    setResetSuccess("")
    setOtpCooldown(0)
  }

  const closeAdminPasswordReset = () => {
    if (resetLoading) return
    setShowAdminPasswordReset(false)
    setResetError("")
    setResetSuccess("")
  }

  const requestAdminOtp = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault()
    setResetError("")
    setResetSuccess("")

    const email = resetEmail.trim().toLowerCase()
    if (!email || !email.includes("@")) {
      setResetError("Please enter your registered admin email address.")
      return
    }

    try {
      setResetLoading(true)
      const data = await requestAdminPasswordOtp(email)

      setResetStep("otp")
      setOtpCooldown(60)
      setResetSuccess(data.message || "OTP sent to your email address.")
    } catch (err) {
      setResetError(err instanceof Error ? err.message : "Unable to send OTP.")
    } finally {
      setResetLoading(false)
    }
  }

  const verifyAdminOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setResetError("")
    setResetSuccess("")

    const otp = resetOtp.trim()
    if (!/^\d{6}$/.test(otp)) {
      setResetError("Enter the 6-digit OTP received in your email.")
      return
    }

    try {
      setResetLoading(true)
      const data = await verifyAdminPasswordOtp(resetEmail.trim().toLowerCase(), otp)

      setResetToken(data.resetToken)
      setResetStep("password")
      setResetSuccess("OTP verified. Create your new admin password.")
    } catch (err) {
      setResetError(err instanceof Error ? err.message : "Unable to verify OTP.")
    } finally {
      setResetLoading(false)
    }
  }

  const submitAdminPasswordReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setResetError("")
    setResetSuccess("")

    

    // Read the actual DOM input values at submit time. This avoids browser
    // autofill/FormData inconsistencies with controlled password inputs.
    const formNewAdminPassword = newAdminPassword
const formConfirmAdminPassword = confirmAdminPassword

    if (!formNewAdminPassword) {

      setResetError("Please enter a new admin password.")
      return
    }

    if (!formConfirmAdminPassword) {
      setResetError("Please confirm your new admin password.")
      return
    }

    if (formNewAdminPassword.length < 8) {
      setResetError("New admin password must be at least 8 characters.")
      return
    }

    if (formNewAdminPassword !== formConfirmAdminPassword) {
      setResetError(
        `Passwords do not match. New password: ${formNewAdminPassword.length} characters, confirmation: ${formConfirmAdminPassword.length} characters.`
      )
      return
    }

    if (!resetEmail.trim()) {
      setResetError("Admin email is required.")
      return
    }

    if (!resetToken) {
      setResetError("Your OTP verification session has expired. Please request a new OTP.")
      return
    }

    try {
      setResetLoading(true)
      const data = await completeAdminPasswordReset({
        email: resetEmail.trim().toLowerCase(),
        resetToken,
        newPassword: formNewAdminPassword,
        confirmPassword: formConfirmAdminPassword,
      })

      setResetSuccess(data.message || "Admin password changed successfully.")
    
      setSuccessPopup({
  title: "Password Changed!",
  message: data.message || "Your admin password has been changed successfully.",
})
      setPassword("")
      sessionStorage.removeItem("admin_panel_password")
      setTimeout(() => {
        setShowAdminPasswordReset(false)
        setResetStep("email")
        setResetEmail("")
        setResetOtp("")
        setResetToken("")
        setNewAdminPassword("")
        setConfirmAdminPassword("")
        setResetSuccess("")
      }, 1200)
    } catch (err) {
      setResetError(err instanceof Error ? err.message : "Unable to change admin password.")
    } finally {
      setResetLoading(false)
    }
  }

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        pdfDropdownRef.current &&
        !pdfDropdownRef.current.contains(event.target as Node)
      ) {
        setIsPdfDropdownOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsPdfDropdownOpen(false)
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const getAdminHeaders = useCallback(
  (passwordValue = password, emailValue = adminEmail, includeJson = false) =>
    buildAdminHeaders(passwordValue, emailValue, includeJson),
  [password, adminEmail]
)

const loadAdminManagement = useCallback(
  async (adminPassword = password, emailValue = adminEmail) => {
    try {
      setAdminManagementLoading(true)
      const headers = buildAdminHeaders(adminPassword, emailValue)
      const data = await fetchAdminManagement(API_BASE, headers)
      setPendingAdminRequests(data.requests)
      setRegisteredAdmins(data.users)
      setAdminDataLastRefreshed(new Date().toISOString())
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load admin management.")
    } finally {
      setAdminManagementLoading(false)
    }
  },
  [password, adminEmail]
)

  const submitAdminRegistration = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRegistrationError("")
    setRegistrationSuccess("")

    const name = registrationName.trim()
    const email = registrationEmail.trim().toLowerCase()

    if (!name) {
      setRegistrationError("Please enter your full name.")
      return
    }
    if (!email || !email.includes("@")) {
      setRegistrationError("Please enter a valid email address.")
      return
    }
    if (registrationPassword.length < 8) {
      setRegistrationError("Password must be at least 8 characters.")
      return
    }
    if (registrationPassword !== registrationConfirmPassword) {
      setRegistrationError("Password and confirm password do not match.")
      return
    }

    try {
      setRegistrationLoading(true)
      const data = await submitAdminRegistrationApi(API_BASE, {
        name,
        email,
        password: registrationPassword,
        confirmPassword: registrationConfirmPassword,
      })

      setSuccessPopup({
  title: "Request Submitted!",
  message: data.message || "Your admin access request has been submitted successfully.",
})

setRegistrationSuccess(data.message || "Registration submitted successfully.")
setRegistrationName("")
setRegistrationEmail("")
setRegistrationPassword("")
setRegistrationConfirmPassword("")
setShowAdminRegistration(false)
    } catch (err) {
      setRegistrationError(err instanceof Error ? err.message : "Unable to submit registration.")
    } finally {
      setRegistrationLoading(false)
    }
  }

  const updateAdminRequest = async (id: string, action: "approve" | "reject") => {
    try {
      setAdminManagementLoading(true)
      setError("")
      const data = await updateAdminRequestApi(API_BASE, id, action, getAdminHeaders())
      setSuccess(data.message || `Admin request ${action}d successfully.`)
      recordActivity(`Request ${action}d`, `Registration request ${id}`)
      await loadAdminManagement()
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to ${action} admin request.`)
    } finally {
      setAdminManagementLoading(false)
    }
  }

  const updateRegisteredAdmin = async (id: string, action: "disable" | "enable" | "delete") => {
    try {
      setAdminManagementLoading(true)
      setError("")
      const data = await updateRegisteredAdminApi(API_BASE, id, action, getAdminHeaders())
      const successMessage = data.message || `Admin ${action}d successfully.`
      setSuccess(successMessage)
      setSuccessPopup({
        title: action === "enable" ? "Administrator Enabled!" : action === "disable" ? "Administrator Disabled!" : "Administrator Deleted!",
        message: successMessage,
      })
      recordActivity(`Admin ${action}d`, `Administrator ${id}`)
      await loadAdminManagement()
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to ${action} admin.`)
    } finally {
      setAdminManagementLoading(false)
    }
  }

  const loadSecuritySettings = useCallback(
  async (adminPassword: string, emailValue = adminEmail) => {
    try {
      setIsLoading(true)
      setError("")

      const response = await fetch(`${API_BASE}/api/admin/security`, {
        headers: buildAdminHeaders(adminPassword, emailValue),
      })

      const data = (await response.json()) as SecurityResponse & {
        message?: string
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to load PDF security settings.")
      }

      setMasterProtected(Boolean(data.masterProtected))
      const loadedFiles = data.files || []
      setFiles(loadedFiles)
      const selectedFileData = loadedFiles.find((file) => file.slot === selectedSlot)
      setUploadSgpa(
        selectedFileData?.isSemester && selectedFileData.sgpa != null
          ? String(selectedFileData.sgpa)
          : ""
      )
      setUploadPercentage(
        selectedFileData?.slot && SCHOOL_MARKSHEET_SLOTS.has(selectedFileData.slot) &&
          selectedFileData.percentage != null
          ? String(selectedFileData.percentage)
          : ""
      )
      setOverallCgpa(data.overallCgpa ?? null)
    } catch (err) {
      sessionStorage.removeItem("admin_panel_password")
      sessionStorage.removeItem("admin_panel_email")
      sessionStorage.removeItem("admin_panel_role")
      setIsLoggedIn(false)
      setPassword("")
      setFiles([])
      setOverallCgpa(null)
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load PDF security settings."
      )
    } finally {
      setIsLoading(false)
    }
  },
  [adminEmail, selectedSlot]
)
  useEffect(() => {
    const savedPassword = sessionStorage.getItem("admin_panel_password")
    const savedEmail = sessionStorage.getItem("admin_panel_email") || ""
    const savedRole = (sessionStorage.getItem("admin_panel_role") ||
      (savedEmail ? "admin" : "superadmin")) as "admin" | "superadmin"

    if (!savedPassword) return

    const timer = window.setTimeout(() => {
      void loadSecuritySettings(savedPassword, savedEmail)

      if (savedRole === "superadmin") {
        void loadAdminManagement(savedPassword, savedEmail)
      }
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadSecuritySettings, loadAdminManagement])
  const handleLogin = async (event: FormEvent<HTMLFormElement>): Promise<boolean> => {
    event.preventDefault()
    setError("")
    setSuccess("")

    const email = adminEmail.trim().toLowerCase()

    if (!email || !email.includes("@")) {
      setError("Please enter your registered admin email address.")
      return false
    }

    if (!password.trim()) {
      setError("Please enter the admin password.")
      return false
    }

    try {
      setIsLoading(true)

      const response = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || "Incorrect admin email or password.")
      }

      const role = data.role === "superadmin" ? "superadmin" : "admin"
      sessionStorage.setItem("admin_panel_password", password)
      sessionStorage.setItem("admin_panel_email", email)
      sessionStorage.setItem("admin_panel_role", role)
      setAdminEmail(email)
      setAdminRole(role)
      setSuccessPopup({
  title: "Login Successful!",
  message: "Welcome back! You have successfully logged in to the admin panel.",
})
      setIsLoggedIn(true)
      await loadSecuritySettings(password, email)
      if (role === "superadmin") {
        await loadAdminManagement(password, email)
      }
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem("admin_panel_password")
    sessionStorage.removeItem("admin_panel_email")
    sessionStorage.removeItem("admin_panel_role")
    setIsLoggedIn(false)
    setPassword("")
    setAdminEmail("")
    setAdminRole("")
    setFiles([])
    setOverallCgpa(null)
    setError("")
    setSuccess("")
  }

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0] || null

    setSelectedFile(file)
    setError("")
    setSuccess("")

    if (!file) return

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf")

    if (!isPdf) {
      setSelectedFile(null)
      event.target.value = ""
      setError("Only PDF files are allowed.")
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setSelectedFile(null)
      event.target.value = ""
      setError("PDF size must be 10 MB or less.")
    }
  }

  const resetUploadForm = () => {
    setSelectedFile(null)
    setUploadPassword("")
    setUploadProtected(true)

    const currentFile = selectedExistingFile

    if (SEMESTER_SLOTS.has(selectedSlot)) {
      setUploadSgpa(
        currentFile?.sgpa !== null && currentFile?.sgpa !== undefined
          ? String(currentFile.sgpa)
          : ""
      )
    } else {
      setUploadSgpa("")
    }

    if (SCHOOL_MARKSHEET_SLOTS.has(selectedSlot)) {
      setUploadPercentage(
        currentFile?.percentage !== null &&
          currentFile?.percentage !== undefined
          ? String(currentFile.percentage)
          : ""
      )
    } else {
      setUploadPercentage("")
    }

    const input = document.getElementById(
      "pdf-upload-input"
    ) as HTMLInputElement | null

    if (input) input.value = ""

  }

  const handleSlotChange = (slot: string) => {
    setSelectedSlot(slot)
    setSelectedFile(null)
    setUploadPassword("")
    setError("")
    setSuccess("")
    setIsPdfDropdownOpen(false)

    const selected = files.find(
      (file) => file.slot === slot
    )

    setUploadSgpa(
      selected?.sgpa !== null && selected?.sgpa !== undefined
        ? String(selected.sgpa)
        : ""
    )

    setUploadPercentage(
      selected?.percentage !== null &&
        selected?.percentage !== undefined
        ? String(selected.percentage)
        : ""
    )
  }

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setSuccess("")

    if (!selectedFile) {
      setError("Please select a PDF file.")
      return
    }

    if (uploadProtected && !uploadPassword.trim()) {
      setError(
        "Please enter a PDF password when protection is ON."
      )
      return
    }

    if (!selectedOption) {
      setError("Please select a valid PDF type.")
      return
    }

    if (selectedExistingFile?.hasFile) {
      const confirmed = window.confirm(
        `"${selectedOption.label}" already has a PDF.\n\nDo you want to replace the existing PDF?`
      )

      if (!confirmed) return
    }

    if (SEMESTER_SLOTS.has(selectedSlot)) {
      const sgpa = Number(uploadSgpa)

      if (!Number.isFinite(sgpa) || sgpa < 0 || sgpa > 10) {
        setError(
          `${selectedOption.label} requires an SGPA between 0 and 10.`
        )
        return
      }
    }

    if (SCHOOL_MARKSHEET_SLOTS.has(selectedSlot)) {
      const percentage = Number(uploadPercentage)

      if (
        !Number.isFinite(percentage) ||
        percentage < 0 ||
        percentage > 100
      ) {
        setError(
          `${selectedOption.label} requires a percentage between 0 and 100.`
        )
        return
      }
    }

    try {
      setIsUploading(true)

      const data = await uploadAdminPdf({
        apiBase: API_BASE,
        file: selectedFile,
        slot: selectedSlot,
        password: uploadPassword,
        protected: uploadProtected,
        sgpa: SEMESTER_SLOTS.has(selectedSlot) ? uploadSgpa : undefined,
        percentage: SCHOOL_MARKSHEET_SLOTS.has(selectedSlot)
          ? uploadPercentage
          : undefined,
        adminPassword: password,
        adminEmail,
      })

      setSuccess(
        data.message || `${selectedOption.label} uploaded successfully.`
      )
      resetUploadForm()
      await loadSecuritySettings(password)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload PDF."
      )
    } finally {
      setIsUploading(false)
    }
  }

  const updateMasterProtection = async (nextValue: boolean) => {
    try {
      setIsSaving(true)
      setError("")
      setSuccess("")

      const response = await fetch(
        `${API_BASE}/api/admin/security/master`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Password": password,
            "X-Admin-Email": adminEmail,
          },
          body: JSON.stringify({ protected: nextValue }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update master protection."
        )
      }

      setMasterProtected(nextValue)
      setSuccess(
        nextValue
          ? "Password protection enabled for all PDFs."
          : "Password protection disabled for all PDFs."
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update master protection."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const updateIndividualProtection = async (
    fileName: string,
    nextValue: boolean
  ) => {
    try {
      setIsSaving(true)
      setError("")
      setSuccess("")

      const response = await fetch(
        `${API_BASE}/api/admin/security/pdf/${encodeURIComponent(
          fileName
        )}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Password": password,
            "X-Admin-Email": adminEmail,
          },
          body: JSON.stringify({ protected: nextValue }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update PDF protection."
        )
      }

      setFiles((currentFiles) =>
        currentFiles.map((file) =>
          file.fileName === fileName
            ? {
                ...file,
                protected: nextValue,
                effectiveProtected:
                  masterProtected && nextValue,
              }
            : file
        )
      )

      setSuccess(
        `${data.fileName || fileName} protection ${
          nextValue ? "enabled" : "disabled"
        }.`
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update PDF protection."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const updateSlotEnabled = async (
    slot: string,
    nextValue: boolean
  ) => {
    try {
      setIsSaving(true)
      setError("")
      setSuccess("")

      const response = await fetch(
        `${API_BASE}/api/admin/security/slot/${encodeURIComponent(
          slot
        )}/enabled`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Password": password,
            "X-Admin-Email": adminEmail,
          },
          body: JSON.stringify({ enabled: nextValue }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update portfolio slot."
        )
      }

      setFiles((currentFiles) =>
        currentFiles.map((file) =>
          file.slot === slot
            ? {
                ...file,
                enabled: nextValue,
                available: file.hasFile && nextValue,
              }
            : file
        )
      )

      setSuccess(data.message || "Portfolio slot updated.")
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update portfolio slot."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const saveSgpa = async (file: PdfSetting, input: string) => {
    if (!file.isSemester) return

    const sgpa = Number(input)

    if (!Number.isFinite(sgpa) || sgpa < 0 || sgpa > 10) {
      setError("SGPA must be between 0 and 10.")
      return
    }

    try {
      setIsSaving(true)
      setError("")
      setSuccess("")

      const response = await fetch(
        `${API_BASE}/api/admin/security/slot/${encodeURIComponent(
          file.slot
        )}/sgpa`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Password": password,
            "X-Admin-Email": adminEmail,
          },
          body: JSON.stringify({ sgpa }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Unable to save SGPA.")
      }

      setFiles((currentFiles) =>
        currentFiles.map((currentFile) =>
          currentFile.slot === file.slot
            ? { ...currentFile, sgpa: data.sgpa }
            : currentFile
        )
      )
      setOverallCgpa(data.overallCgpa ?? null)
      setSuccess(data.message || "SGPA saved successfully.")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save SGPA."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const savePercentage = async (file: PdfSetting, input: string) => {
    if (!SCHOOL_MARKSHEET_SLOTS.has(file.slot)) return

    const trimmedInput = input.trim()
    const percentage = trimmedInput === "" ? Number.NaN : Number(trimmedInput)

    if (
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100
    ) {
      setError("Percentage must be between 0 and 100.")
      return
    }

    try {
      setIsSaving(true)
      setError("")
      setSuccess("")

      const response = await fetch(
        `${API_BASE}/api/admin/security/slot/${encodeURIComponent(
          file.slot
        )}/percentage`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Password": password,
            "X-Admin-Email": adminEmail,
          },
          body: JSON.stringify({ percentage }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save percentage."
        )
      }

      setFiles((currentFiles) =>
        currentFiles.map((currentFile) =>
          currentFile.slot === file.slot
            ? {
                ...currentFile,
                percentage: data.percentage,
              }
            : currentFile
        )
      )

      setSuccess(
        data.message || "Percentage saved successfully."
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save percentage."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleAcademicEditSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!academicEdit) return

    if (academicEdit.type === "sgpa") {
      await saveSgpa(academicEdit.file, academicEditValue)
    } else {
      await savePercentage(
        academicEdit.file,
        academicEditValue
      )
    }

    setAcademicEdit(null)
    setAcademicEditValue("")
  }
  const handleAdminDownload = async (file: PdfSetting) => {
    try {
      setError("")
      setSuccess("")
      await downloadAdminPdf(API_BASE, file, password, adminEmail)
      setSuccess(`${file.displayName} downloaded successfully.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to download PDF.")
    }
  }

  const handlePreview = async (file: PdfSetting) => {
    try {
      setError("")
      setSuccess("")
      await previewAdminPdf(API_BASE, file, password, adminEmail)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to preview PDF.")
    }
  }

  const handleDelete = async (file: PdfSetting, confirmedFromModal = false) => {
    if (!file.hasFile) {
      setError(`${file.displayName} has not been uploaded yet.`)
      return
    }

    if (!confirmedFromModal) {
      setConfirmationModal({
        title: "Delete uploaded PDF?",
        message: `Delete the uploaded PDF from ${file.displayName}? The fixed portfolio slot will remain available for a future upload.`,
        confirmLabel: "Delete PDF",
        danger: true,
        onConfirm: () => {
          setConfirmationModal(null)
          void handleDelete(file, true)
        },
      })
      return
    }

    try {
      setIsSaving(true)
      setError("")
      setSuccess("")

      const data = await deleteAdminPdf(file.fileName, {
        password,
        email: adminEmail,
      })

      setSuccess(data.message || "PDF deleted successfully.")
      await loadSecuritySettings(password)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete PDF."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const submitIndividualPassword = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!passwordModalFile) return

    if (newPdfPassword.trim().length < 4) {
      setError("Password must be at least 4 characters.")
      return
    }

    try {
      setIsSaving(true)
      setError("")
      setSuccess("")

      const data = await changeAdminPdfPassword(
        passwordModalFile.fileName,
        newPdfPassword,
        { password, email: adminEmail }
      )

      setSuccess(data.message || "PDF password changed successfully.")
      setNewPdfPassword("")
      setPasswordModalFile(null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change PDF password."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const submitAllPassword = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (allPdfPassword.length < 4) {
      setError("Password must be at least 4 characters.")
      return
    }

    if (allPdfPassword !== allPdfPasswordConfirm) {
      setError("New password and confirm password do not match.")
      return
    }

    try {
      setIsSaving(true)
      setError("")
      setSuccess("")

      const data = await changeAllAdminPdfPasswords(
        allPdfPassword,
        { password, email: adminEmail }
      )

      setSuccess(
        data.message || "Passwords changed successfully."
      )
      setAllPdfPassword("")
      setAllPdfPasswordConfirm("")
      setShowAllPasswordModal(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change all PDF passwords."
      )
    } finally {
      setIsSaving(false)
    }
  }

const renderSuccessPopup = () => {
  if (!successPopup) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/25 px-4 backdrop-blur-[2px]">
      <div
        role="alert"
        aria-live="polite"
        aria-labelledby="success-popup-title"
        className="w-full max-w-md rounded-2xl bg-white px-8 py-8 text-center shadow-2xl ring-1 ring-slate-200/70"
      >
        
<div className="success-check mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-4 border-green-500">
  <svg
    viewBox="0 0 24 24"
    className="h-11 w-11 text-green-500"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path className="success-checkmark" d="m5 12 4 4L19 6" />
  </svg>
</div>


        <h2
          id="success-popup-title"
          className="mb-3 text-2xl font-bold text-slate-900"
        >
          {successPopup.title}
        </h2>

        <p className="mb-0 text-sm leading-6 text-slate-600">
          {successPopup.message}
        </p>
      </div>
    </div>
  )
}

  

if (!isLoggedIn) {
  return (
    <>
      <AdminLogin
        {...{
          password,
          setPassword,
          adminEmail,
          setAdminEmail,
          showLoginPassword,
          setShowLoginPassword,
          isLoading,
          error,
          setError,
          handleLogin,
          resetAdminPasswordFlow,
          setShowAdminRegistration,
          registrationError,
          setRegistrationError,
          registrationSuccess,
          setRegistrationSuccess,
          registrationLoading,
          registrationName,
          setRegistrationName,
          registrationEmail,
          setRegistrationEmail,
          registrationPassword,
          setRegistrationPassword,
          registrationConfirmPassword,
          setRegistrationConfirmPassword,
          showRegistrationPassword,
          setShowRegistrationPassword,
          showRegistrationConfirmPassword,
          setShowRegistrationConfirmPassword,
          submitAdminRegistration,
          showAdminRegistration,
          showAdminPasswordReset,
          resetLoading,
          closeAdminPasswordReset,
          resetStep,
          setResetStep,
          resetError,
          setResetError,
          resetSuccess,
          requestAdminOtp,
          resetEmail,
          setResetEmail,
          resetOtp,
          setResetOtp,
          verifyAdminOtp,
          otpCooldown,
          newAdminPassword,
          setNewAdminPassword,
          showNewAdminPassword,
          setShowNewAdminPassword,
          confirmAdminPassword,
          setConfirmAdminPassword,
          showConfirmAdminPassword,
          setShowConfirmAdminPassword,
          submitAdminPasswordReset
        }}
      />
      {renderSuccessPopup()}
    </>
  )
}



  return (
    <main className="admin-shell relative min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:px-8 lg:py-12">
{renderSuccessPopup()}
        <style>{`
          .admin-shell {
            isolation: isolate;
            background-image: none;
          }
          .admin-shell::before {
            content: "";
            position: fixed;
            inset: 0;
            z-index: -1;
            pointer-events: none;
            opacity: .18;
            background-image: none;
            background-size: 36px 36px;
            mask-image: linear-gradient(to bottom, black, transparent 78%);
          }
          .admin-shell section > div,
          .admin-shell section article,
          .admin-shell [class*="rounded-2xl"][class*="border"],
          .admin-shell [class*="rounded-3xl"][class*="border"] {
            transition: border-color .22s ease, box-shadow .22s ease, background-color .22s ease, transform .22s ease;
          }
          .admin-shell [class*="rounded-2xl"][class*="border"]:hover,
          .admin-shell [class*="rounded-3xl"][class*="border"]:hover {
            border-color: rgba(37, 99, 235, .22);
          }
          .admin-shell button { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
          .admin-shell button:focus-visible,
          .admin-shell input:focus-visible,
          .admin-shell select:focus-visible,
          .admin-shell textarea:focus-visible {
            outline: 2px solid rgba(103, 232, 249, .9);
            outline-offset: 3px;
          }
          .admin-shell input, .admin-shell select, .admin-shell textarea { min-width: 0; }
          .admin-shell ::-webkit-scrollbar { width: 8px; height: 8px; }
          .admin-shell ::-webkit-scrollbar-track { background: rgba(15, 23, 42, .7); }
          .admin-shell ::-webkit-scrollbar-thumb { background: rgba(100, 116, 139, .6); border-radius: 999px; }
          .admin-shell ::-webkit-scrollbar-thumb:hover { background: rgba(103, 232, 249, .55); }
          @media (hover: hover) and (pointer: fine) {
            .admin-shell button:not(:disabled):hover { transform: translateY(-1px); }
          }
          @media (max-width: 640px) {
            .admin-shell { padding-left: 14px !important; padding-right: 14px !important; }
            .admin-shell h1 { overflow-wrap: anywhere; }
            .admin-shell [class*="overflow-x-auto"] { overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch; }
            .admin-shell table { min-width: 620px; }
          }
          @media (prefers-reduced-motion: reduce) {
            .admin-shell *, .admin-shell *::before, .admin-shell *::after {
              scroll-behavior: auto !important;
              animation-duration: .01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: .01ms !important;
            }
          }
        `}</style>

      <div className="mx-auto mb-7 w-full max-w-7xl">
        <nav aria-label="Admin dashboard navigation" className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-slate-100 p-2">
          <button type="button" onClick={() => setActiveTab("dashboard")} aria-current={activeTab === "dashboard" ? "page" : undefined} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${activeTab === "dashboard" ? "bg-blue-600 text-white shadow-lg shadow-cyan-950/20" : "text-slate-500 hover:bg-slate-200 hover:text-blue-700"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
            Dashboard
          </button>
          <button type="button" onClick={() => setActiveTab("announcements")} aria-current={activeTab === "announcements" ? "page" : undefined} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${activeTab === "announcements" ? "bg-blue-600 text-white shadow-lg shadow-cyan-950/20" : "text-slate-500 hover:bg-slate-200 hover:text-blue-700"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><path d="m3 11 18-5-5 17-4-7-9-5Z" strokeLinejoin="round"/><path d="m12 16 5-7" strokeLinecap="round"/></svg>
            Announcements <span className={`rounded-full px-2 py-0.5 text-[10px] ${activeTab === "announcements" ? "bg-white" : "bg-slate-200 text-slate-600"}`}>{visibleAnnouncements.length}</span>
          </button>
        </nav>
      </div>

      <div hidden={activeTab !== "dashboard"} className="mx-auto w-full max-w-7xl">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-600">
              Administration
            </p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              PDF Security &amp; Education Manager
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-500">
              Upload or replace a PDF, control portfolio visibility, manage passwords and maintain semester SGPA data without editing source code.
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-600">Signed in as {adminRole === "superadmin" ? "Super Admin" : "Administrator"} Ã‚Â· {adminEmail}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-fit rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700"
          >
            Logout
          </button>
        </div>

        <section aria-label="PDF portfolio summary" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-2xl border border-blue-200 bg-slate-100 p-4 shadow-lg shadow-cyan-950/10 sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-xs">PDF slots</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{files.length || PDF_OPTIONS.length}</p>
            <p className="mt-1 text-[11px] text-slate-500">Configured documents</p>
          </div>
          <div className="rounded-2xl border border-emerald-400/15 bg-slate-100 p-4 shadow-lg shadow-emerald-950/10 sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-xs">Uploaded</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-300 sm:text-3xl">{files.filter((file) => file.hasFile).length}</p>
            <p className="mt-1 text-[11px] text-slate-500">PDFs available in admin</p>
          </div>
          <div className="rounded-2xl border border-violet-400/15 bg-slate-100 p-4 shadow-lg shadow-violet-950/10 sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-xs">Protected</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-violet-300 sm:text-3xl">{files.filter((file) => file.hasFile && file.effectiveProtected).length}</p>
            <p className="mt-1 text-[11px] text-slate-500">Uploaded PDFs protected</p>
          </div>
          <div className="rounded-2xl border border-amber-400/15 bg-slate-100 p-4 shadow-lg shadow-amber-950/10 sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-xs">Portfolio enabled</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-amber-200 sm:text-3xl">{files.filter((file) => file.enabled).length}</p>
            <p className="mt-1 text-[11px] text-slate-500">Enabled document slots</p>
          </div>
        </section>

        <section aria-labelledby="announcement-preview-heading" className="mb-8 overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-white to-blue-100/5 p-5 shadow-xl shadow-violet-950/10 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-violet-200"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true"><path d="m3 11 18-5-5 17-4-7-9-5Z" strokeLinejoin="round"/><path d="m12 16 5-7" strokeLinecap="round"/></svg></div>
              <div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet-300">Admin communications</p><h2 id="announcement-preview-heading" className="mt-1 text-xl font-bold text-slate-900">Announcements</h2><p className="mt-1 text-sm text-slate-500">A quick preview of notices saved in this browser.</p></div>
            </div>
            <button type="button" onClick={() => setActiveTab("announcements")} className="inline-flex w-fit items-center gap-2 rounded-xl border border-violet-300/25 bg-violet-400/10 px-4 py-2.5 text-sm font-bold text-violet-100 transition hover:bg-violet-400/15">Open Announcements <span aria-hidden="true">Ã¢â€ â€™</span></button>
          </div>
          <div className="mt-5 grid gap-3 lg:grid-cols-3">
            {visibleAnnouncements.slice(0, 3).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-6 text-sm text-slate-500 lg:col-span-3">No announcements yet. Open Announcements to publish a notice to the portfolio.</div>
            ) : visibleAnnouncements.slice(0, 3).map((item) => (
              <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${item.priority === "urgent" ? "border-red-400/30 bg-red-400/10 text-red-300" : item.priority === "important" ? "border-amber-400/30 bg-amber-400/10 text-amber-200" : "border-blue-200 bg-blue-50 text-blue-700"}`}>{item.priority}</span><time className="text-[10px] text-slate-500">{formatDate(item.createdAt)}</time></div>
                <h3 className="mt-3 break-words font-bold text-slate-900">{item.title}</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">{item.message.length > 150 ? `${item.message.slice(0, 150)}Ã¢â‚¬Â¦` : item.message}</p>
              </article>
            ))}
          </div>
        </section>

        {adminRole === "superadmin" && (
          <AdminManagement
            pendingAdminRequests={pendingAdminRequests}
            registeredAdmins={registeredAdmins}
            adminManagementLoading={adminManagementLoading}
            adminDataLastRefreshed={adminDataLastRefreshed}
            adminSearch={adminSearch}
            setAdminSearch={setAdminSearch}
            adminStatusFilter={adminStatusFilter}
            setAdminStatusFilter={setAdminStatusFilter}
            activityLog={activityLog}
            showActivityLog={showActivityLog}
            setShowActivityLog={setShowActivityLog}
            setConfirmationModal={(value: React.SetStateAction<AdminConfirmation | null>) => setConfirmationModal(value)}
            onClearActivityLog={() => {
              setActivityLog([])
              try { localStorage.removeItem("admin_panel_activity_log") } catch { /* storage may be unavailable */ }
              setConfirmationModal(null)
            }}
            onLoadAdminManagement={() => void loadAdminManagement()}
            seenPendingCount={seenPendingCount}
            onMarkPendingNotificationsSeen={markPendingNotificationsSeen}
            onUpdateAdminRequest={(id: string, action: "approve" | "reject") => void updateAdminRequest(id, action)}
            onUpdateRegisteredAdmin={(id: string, action: "disable" | "enable" | "delete") => void updateRegisteredAdmin(id, action)}
            onExportAdminReport={exportAdminReport}
            formatDate={formatDate}
          />
        )}



        {error && (
          <div className="mb-5 rounded-2xl border border-red-400/20 bg-red-400/5 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 px-5 py-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <section className="rounded-3xl border border-blue-200 bg-slate-100 p-5 shadow-xl sm:p-7">
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                PDF Manager
              </p>
              <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
                Upload / Replace PDF
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Every option maps to one fixed portfolio slot. All eleven semester/document options stay selectable, even when no file has been uploaded yet.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs text-slate-500">Current calculated CGPA</p>
                  <p className="mt-1 text-3xl font-bold text-blue-600">
                    {overallCgpa !== null ? overallCgpa.toFixed(2) : "Not set"}
                  </p>
                </div>
                <p className="text-xs leading-5 text-slate-500 sm:max-w-52 sm:text-right">
                  Average of the semester SGPA values currently entered in the manager.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleUpload} className="mt-7 space-y-5">
            <div ref={pdfDropdownRef} className="relative">
              <label
                htmlFor="pdf-slot"
                className="mb-2 block text-sm font-medium text-slate-600"
              >
                Select PDF Type
              </label>

              <button
                id="pdf-slot"
                type="button"
                onClick={() =>
                  setIsPdfDropdownOpen((current) => !current)
                }
                disabled={isUploading || isSaving}
                aria-haspopup="listbox"
                aria-expanded={isPdfDropdownOpen}
                className={`group flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-all duration-300 ${
                  isPdfDropdownOpen
                    ? "border-blue-500 bg-white shadow-lg shadow-cyan-500/10"
                    : "border-slate-200 bg-white hover:border-slate-200"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {selectedOption?.label || "Select PDF Type"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {selectedExistingFile?.hasFile
                        ? "Uploaded"
                        : "Not Uploaded"}
                    </p>
                  </div>
                </div>

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={`ml-3 h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                    isPdfDropdownOpen
                      ? "rotate-180 text-blue-600"
                      : "group-hover:text-slate-600"
                  }`}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m6 9 6 6 6-6"
                  />
                </svg>
              </button>

              {isPdfDropdownOpen && (
                <div className="absolute left-0 right-0 top-full z-[100] mt-2">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-black/50 backdrop-blur-xl">

                    <div
                      role="listbox"
                      className="mt-1 max-h-80 overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#334155_transparent]"
                    >
                      {PDF_OPTIONS.map((option) => {
                        const existing = files.find(
                          (file) => file.slot === option.slot
                        )
                        const isSelected =
                          option.slot === selectedSlot

                        const isSchoolStart = option.slot === "classX"
                        const isDegreeStart = option.slot === "firstSemester"
                        const isProfessionalStart = option.slot === "resume"

            return (
              <div key={option.slot}>
                {isSchoolStart && (
                  <div className="border-b border-slate-200 px-3 pb-2.5 pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      SCHOOL DOCUMENTS
                    </p>
                  </div>
                )}

                {isDegreeStart && (
                  <div className="border-b border-slate-200 px-3 pb-2.5 pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      DEGREE / COLLEGE DOCUMENTS
                    </p>
                  </div>
                )}

                {isProfessionalStart && (
                  <div className="border-b border-slate-200 px-3 pb-2.5 pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      PROFESSIONAL DOCUMENTS
                    </p>
                  </div>
                )}

                            <button
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() =>
                                handleSlotChange(option.slot)
                              }
                              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
                                isSelected
                                  ? "bg-blue-50"
                                  : "hover:bg-slate-50"
                              }`}
                            >
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition ${
                                  isSelected
                                    ? "bg-blue-50 text-blue-700"
                                    : existing?.hasFile
                                      ? "bg-emerald-400/10 text-emerald-300"
                                      : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                {isSelected
                                  ? "\u2713"
                                  : existing?.hasFile
                                  ? "\u2713"
                                    : "\u2022"}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p
                                  className={`truncate text-sm font-medium ${
                                    isSelected
                                      ? "text-blue-700"
                                      : "text-slate-700 group-hover:text-blue-700"
                                  }`}
                                >
                                  {option.label}
                                </p>

                                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                  {existing?.hasFile
                                    ? "Uploaded"
                                    : "Not Uploaded"}
                                </p>
                              </div>

                              {isSelected && (
                                <span className="text-xs font-semibold text-blue-600">
                                  Selected
                                </span>
                              )}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {selectedOption && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Selected Slot
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {selectedOption.label}
                    </p>
                    <p className="mt-1 break-all text-xs text-slate-500">
                      Portfolio file: {selectedOption.fileName}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      selectedExistingFile?.hasFile
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-slate-100 text-slate-500"
                    }`}
                  >
                    {selectedExistingFile?.hasFile
                      ? "PDF Uploaded"
                      : "PDF Not Uploaded"}
                  </span>
                </div>
              </div>
            )}

            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <label
                  htmlFor="pdf-upload-input"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Choose PDF File
                </label>
                <input
                  id="pdf-upload-input"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="block w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-600"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Maximum file size: 10 MB.
                </p>
              </div>

              {SEMESTER_SLOTS.has(selectedSlot) ? (
                <div>
                  <label
                    htmlFor="semester-sgpa"
                    className="mb-2 block text-sm font-medium text-slate-600"
                  >
                    Semester SGPA
                  </label>
                  <input
                    id="semester-sgpa"
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    value={uploadSgpa}
                    onChange={(event) =>
                      setUploadSgpa(event.target.value)
                    }
                    disabled={isUploading}
                    placeholder="Example: 8.78"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Used automatically for the calculated CGPA.
                  </p>
                </div>
              ) : SCHOOL_MARKSHEET_SLOTS.has(selectedSlot) ? (
                <div>
                  <label
                    htmlFor="school-percentage"
                    className="mb-2 block text-sm font-medium text-slate-600"
                  >
                    Percentage
                  </label>
                  <input
                    id="school-percentage"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={uploadPercentage}
                    onChange={(event) =>
                      setUploadPercentage(event.target.value)
                    }
                    disabled={isUploading}
                    placeholder="Example: 70.4"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Percentage for the selected Class X or Class XII marksheet.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-medium text-slate-600">
                    Academic result
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    No academic result value is required for migration certificates or the resume.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="pdf-upload-password"
                className="mb-2 block text-sm font-medium text-slate-600"
              >
                PDF Password
              </label>
              <input
                id="pdf-upload-password"
                type="password"
                value={uploadPassword}
                onChange={(event) =>
                  setUploadPassword(event.target.value)
                }
                disabled={isUploading || !uploadProtected}
                placeholder={
                  uploadProtected
                    ? "Enter password"
                    : "Protection is OFF"
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-slate-900">
                  Password Protection
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  ON = visitors need the PDF password. OFF = direct download.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setUploadProtected((current) => !current)
                }
                disabled={isUploading}
                className={`relative h-8 w-14 shrink-0 rounded-full transition ${
                  uploadProtected ? "bg-blue-600" : "bg-slate-200"
                }`}
                aria-label="Toggle upload protection"
              >
                <span
                  className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-lg transition ${
                    uploadProtected ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={isUploading}
                className="flex-1 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUploading
                  ? "Uploading..."
                  : selectedExistingFile?.hasFile
                    ? "Replace PDF"
                    : "Upload PDF"}
              </button>
              <button
                type="button"
                onClick={resetUploadForm}
                disabled={isUploading}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear
              </button>
            </div>
          </form>
        </section>

        <section className="mt-6 rounded-3xl border border-blue-200 bg-slate-100 p-5 shadow-xl sm:p-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                Global Security
              </p>
              <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                Master Protection
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                This is separate from the individual PDF protection toggles. Turning it OFF temporarily removes the password requirement globally while preserving individual settings.
              </p>
            </div>

            <button
              type="button"
              onClick={() => updateMasterProtection(!masterProtected)}
              disabled={isSaving || isLoading}
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${
                masterProtected ? "bg-blue-600" : "bg-slate-200"
              }`}
              aria-label="Toggle master protection"
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-lg transition ${
                  masterProtected ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              Master: {masterProtected ? "ON" : "OFF"}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">
              {files.filter((file) => file.hasFile).length} / 11 PDFs uploaded
            </span>
            <button
              type="button"
              onClick={() => setShowAllPasswordModal(true)}
              disabled={files.every((file) => !file.hasFile) || isSaving}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Change Password for All PDFs
            </button>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-slate-100 p-5 sm:p-7">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
              Manage Documents
            </p>
            <h2 className="mt-2 text-xl font-bold sm:text-2xl">
              All PDF Slots
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Every slot is permanent. Delete removes only the uploaded file. The slot itself stays available for future uploads.
            </p>
          </div>

          <div className="space-y-4">
            {files.map((file) => {
              const effectiveProtected =
                masterProtected && file.protected

              return (
                <div
                  key={file.slot}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900">
                            {file.displayName}
                          </h3>
                          <span className="rounded-full border border-slate-200 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            {file.isSemester ? "Semester" : "Document"}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                              file.hasFile
                                ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-300"
                                : "border-slate-200 bg-slate-100 text-slate-500"
                            }`}
                          >
                            {file.hasFile ? "Uploaded" : "Not Uploaded"}
                          </span>
                        </div>

                        <p className="mt-1 break-all text-xs text-slate-500">
                          {file.fileName}
                        </p>

                        <div className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2 lg:grid-cols-4">
                          <span>Size: {formatFileSize(file.sizeBytes)}</span>
                          <span>Updated: {formatDate(file.uploadedAt)}</span>
                          <span>
                            {file.isSemester
                              ? `SGPA: ${
                                  file.sgpa != null
                                    ? file.sgpa.toFixed(2)
                                    : "Not set"
                                }`
                              : SCHOOL_MARKSHEET_SLOTS.has(file.slot)
                                ? `Percentage: ${
                                    file.percentage != null
                                      ? `${file.percentage.toFixed(2)}%`
                                      : "Not set"
                                  }`
                                : "Not set"}
                          </span>
                          <span>
                            Portfolio: {file.hasFile && file.enabled ? "Enabled" : "Disabled"}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                              effectiveProtected
                                ? "border-blue-200 bg-blue-50 text-blue-700"
                                : "border-slate-200 bg-slate-100 text-slate-500"
                            }`}
                          >
                            Protection: {effectiveProtected ? "ON" : "OFF"}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                              file.enabled
                                ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-300"
                                : "border-slate-200 bg-slate-100 text-slate-500"
                            }`}
                          >
                            Portfolio Slot: {file.enabled ? "ON" : "OFF"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 xl:max-w-xl xl:justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSlot(file.slot)
                            window.scrollTo({
                              top: 0,
                              behavior: "smooth",
                            })
                          }}
                          className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-600"
                        >
                          {file.hasFile ? "Replace PDF" : "Select"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePreview(file)}
                          disabled={!file.hasFile || isSaving || isUploading}
                          className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAdminDownload(file)}
                          disabled={!file.hasFile || isSaving || isUploading}
                          className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Download
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPasswordModalFile(file)
                            setNewPdfPassword("")
                            setError("")
                          }}
                          disabled={!file.hasFile || isSaving || isUploading}
                          className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Change Password
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateIndividualProtection(
                              file.fileName,
                              !file.protected
                            )
                          }
                          disabled={!file.hasFile || isSaving || isUploading}
                          className={`relative h-9 w-16 shrink-0 rounded-full transition ${
                            file.protected ? "bg-blue-600" : "bg-slate-200"
                          } disabled:cursor-not-allowed disabled:opacity-50`}
                          aria-label={`Toggle protection for ${file.displayName}`}
                        >
                          <span
                            className={`absolute top-1.5 h-6 w-6 rounded-full bg-white shadow-lg transition ${
                              file.protected ? "left-8" : "left-1.5"
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateSlotEnabled(file.slot, !file.enabled)
                          }
                          disabled={isSaving || isUploading}
                          className={`relative h-9 w-16 shrink-0 rounded-full transition ${
                            file.enabled ? "bg-emerald-400" : "bg-slate-200"
                          } disabled:cursor-not-allowed disabled:opacity-50`}
                          aria-label={`Toggle portfolio slot for ${file.displayName}`}
                        >
                          <span
                            className={`absolute top-1.5 h-6 w-6 rounded-full bg-white shadow-lg transition ${
                              file.enabled ? "left-8" : "left-1.5"
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(file)}
                          disabled={!file.hasFile || isSaving || isUploading}
                          className="rounded-xl border border-red-400/20 bg-red-400/5 px-3.5 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Protection
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {effectiveProtected ? "Password required" : "Direct download"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Portfolio
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {file.enabled ? "Enabled" : "Disabled"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Academic result
                        </p>

                        <div className="mt-1 flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">
                            {file.isSemester && file.sgpa != null
                              ? `SGPA ${file.sgpa.toFixed(2)}`
                              : SCHOOL_MARKSHEET_SLOTS.has(file.slot) &&
                                  file.percentage != null
                                ? `Percentage ${file.percentage.toFixed(2)}%`
                                : "Not applicable"}
                          </p>

                          {file.isSemester && (
                            <button
                              type="button"
                              onClick={() => { setAcademicEdit({ file, type: "sgpa" }); setAcademicEditValue(file.sgpa != null ? String(file.sgpa) : "") }}
                              disabled={isSaving || isUploading}
                              className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Edit SGPA
                            </button>
                          )}

                          {SCHOOL_MARKSHEET_SLOTS.has(file.slot) && (
                            <button
                              type="button"
                              onClick={() => { setAcademicEdit({ file, type: "percentage" }); setAcademicEditValue(file.percentage != null ? String(file.percentage) : "") }}
                              disabled={isSaving || isUploading}
                              className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Edit Percentage
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <AnnouncementsPanel {...{activeTab, saveAnnouncement, announcementTitle, setAnnouncementTitle, announcementMessage, setAnnouncementMessage, announcementPriority, setAnnouncementPriority, priorityMenuOpen, setPriorityMenuOpen, announcementExpiry, setAnnouncementExpiry, announcementFile, setAnnouncementFile, announcementFormError, announcementFormSuccess, visibleAnnouncements, filteredAnnouncements, announcementAdminOptions, announcements, setAnnouncementSearch, setAnnouncementPriorityFilter, setAnnouncementDateFilter, setAnnouncementDateFrom, setAnnouncementDateTo, setAnnouncementAdminFilter, setAnnouncementStatusFilter, announcementSearch, announcementPriorityFilter, announcementDateFilter, announcementDateFrom, announcementDateTo, announcementAdminFilter, announcementStatusFilter, formatDate, formatFileSize, canDeleteAnnouncement, deleteAnnouncement}} />

      {academicEdit && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-white px-4 py-6 backdrop-blur-md"
          onMouseDown={() => {
            if (!isSaving) {
              setAcademicEdit(null)
              setAcademicEditValue("")
            }
          }}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-blue-200 bg-slate-100 shadow-[0_25px_80px_rgba(0,0,0,0.55)]"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="border-b border-slate-200 bg-gradient-to-r from-blue-600/10 via-blue-500/5 to-transparent px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-blue-600">
                    Academic Result
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">
                    Edit {academicEdit.type === "sgpa" ? "SGPA" : "Percentage"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {academicEdit.file.displayName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAcademicEdit(null)
                    setAcademicEditValue("")
                  }}
                  disabled={isSaving}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-slate-500 transition hover:border-slate-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Close"
                >
                  <span aria-hidden="true">&times;</span>
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAcademicEditSubmit}
              className="space-y-5 px-6 py-6"
            >
              <div>
                <label
                  htmlFor="academic-edit-value"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  {academicEdit.type === "sgpa" ? "SGPA" : "Percentage"}
                </label>

                <div className="flex items-center overflow-hidden rounded-2xl border border-slate-200 bg-white transition focus-within:border-blue-200 focus-within:ring-4 focus-within:ring-cyan-400/10">
  <button
    type="button"
    onClick={() => {
      const current = Number(academicEditValue) || 0
      const next = Math.max(0, current - 0.01)
      setAcademicEditValue(next.toFixed(2))
    }}
    disabled={isSaving}
    className="m-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-lg font-bold text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
    aria-label="Decrease value"
  >
    -
  </button>

  <input
    id="academic-edit-value"
    type="number"
    min="0"
    max={academicEdit.type === "sgpa" ? 10 : 100}
    step="0.01"
    value={academicEditValue}
    onChange={(event) => setAcademicEditValue(event.target.value)}
    inputMode="decimal"
    autoFocus
    placeholder={
      academicEdit.type === "sgpa" ? "8.95" : "70.40"
    }
    className="min-w-0 flex-1 bg-transparent px-3 py-4 text-center text-lg font-bold tracking-wide text-slate-900 outline-none placeholder:text-slate-600/60"
  />

  <span className="pointer-events-none mr-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold tracking-wide text-blue-700">
    {academicEdit.type === "sgpa" ? "/ 10" : "%"}
  </span>

  <button
    type="button"
    onClick={() => {
      const max =
        academicEdit.type === "sgpa" ? 10 : 100
      const current = Number(academicEditValue) || 0
      const next = Math.min(max, current + 0.01)
      setAcademicEditValue(next.toFixed(2))
    }}
    disabled={isSaving}
    className="m-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-lg font-bold text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
    aria-label="Increase value"
  >
    +
  </button>
</div>
<p className="mt-2 text-xs text-slate-500">
                  {academicEdit.type === "sgpa"
                    ? "Enter a value from 0 to 10."
                    : "Enter a value from 0 to 100."}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAcademicEdit(null)
                    setAcademicEditValue("")
                  }}
                  disabled={isSaving}
                  className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving || !academicEditValue.trim()}
                  className="flex-1 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {passwordModalFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-slate-100 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                  PDF Password
                </p>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  Change password
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {passwordModalFile.displayName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPasswordModalFile(null)}
                className="text-xl text-slate-500 hover:text-blue-700"
                aria-label="Close"
              >
                  <span aria-hidden="true">&times;</span>
              </button>
            </div>

            <form onSubmit={submitIndividualPassword} className="mt-6 space-y-4">
              <input
                type="password"
                value={newPdfPassword}
                onChange={(event) => setNewPdfPassword(event.target.value)}
                placeholder="New password"
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none focus:border-blue-500"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setPasswordModalFile(null)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Change Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAllPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-slate-100 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                  Global PDF Password
                </p>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  Change Password for All PDFs
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  This updates the password of every currently uploaded PDF. Empty slots are skipped automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllPasswordModal(false)}
                className="text-xl text-slate-500 hover:text-blue-700"
                aria-label="Close"
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </div>

            <form onSubmit={submitAllPassword} className="mt-6 space-y-4">
              <input
                type="password"
                value={allPdfPassword}
                onChange={(event) => setAllPdfPassword(event.target.value)}
                placeholder="New password"
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none focus:border-blue-500"
              />
              <input
                type="password"
                value={allPdfPasswordConfirm}
                onChange={(event) =>
                  setAllPdfPasswordConfirm(event.target.value)
                }
                placeholder="Confirm password"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none focus:border-blue-500"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAllPasswordModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-50"
                >
                  {isSaving ? "Changing..." : "Change All Passwords"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
{confirmationModal && (
  <div className="confirmation-backdrop">
    <div className="confirmation-card">
      <div className="confirmation-content">
        <div className={`confirmation-icon ${confirmationModal.danger ? "danger" : "safe"}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" className="h-7 w-7">
            <path d="M12 9v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div className="confirmation-text">
          <h2>{confirmationModal.title}</h2>
          <p>{confirmationModal.message}</p>
        </div>

        <button
          type="button"
          className="confirmation-close"
          onClick={() => setConfirmationModal(null)}
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <div className="confirmation-actions">
        <button
          type="button"
          className="confirmation-cancel"
          onClick={() => setConfirmationModal(null)}
        >
          Cancel
        </button>

        <button
          type="button"
          className={`confirmation-submit ${confirmationModal.danger ? "danger" : "safe"}`}
          onClick={confirmationModal.onConfirm}
        >
          {confirmationModal.confirmLabel}
        </button>
      </div>
    </div>
  </div>
)}

    </main>
  )
}

export default AdminPdfSecurity










