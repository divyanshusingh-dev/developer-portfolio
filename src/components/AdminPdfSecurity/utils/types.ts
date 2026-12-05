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

export type { Announcement }
