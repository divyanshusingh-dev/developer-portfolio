export type PdfSetting = {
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

export type SecurityResponse = {
  masterProtected: boolean
  files: PdfSetting[]
  overallCgpa: number | null
}

export type Announcement = {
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


