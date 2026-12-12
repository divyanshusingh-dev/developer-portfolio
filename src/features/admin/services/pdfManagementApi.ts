
import { API_BASE } from "../config/config"

type AdminCredentials = {
  password: string
  email: string
}

type ApiResponse = {
  message?: string
  [key: string]: unknown
}

async function sendPdfManagementRequest(
  path: string,
  method: "DELETE" | "PATCH",
  credentials: AdminCredentials,
  body?: Record<string, string>,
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
    throw new Error(
      data.message || "Unable to update PDF settings.",
    )
  }

  return data
}

// Delete Admin PDF
export function deleteAdminPdf(
  fileName: string,
  credentials: AdminCredentials,
): Promise<ApiResponse> {
  return sendPdfManagementRequest(
    `/api/admin/pdf/${encodeURIComponent(fileName)}`,
    "DELETE",
    credentials,
  )
}

// Change Individual PDF Password
export function changeAdminPdfPassword(
  fileName: string,
  nextPassword: string,
  credentials: AdminCredentials,
): Promise<ApiResponse> {
  return sendPdfManagementRequest(
    `/api/admin/security/password/${encodeURIComponent(fileName)}`,
    "PATCH",
    credentials,
    { password: nextPassword },
  )
}

// Change All Admin PDF Passwords
export function changeAllAdminPdfPasswords(
  nextPassword: string,
  credentials: AdminCredentials,
): Promise<ApiResponse> {
  return sendPdfManagementRequest(
    "/api/admin/security/password/all",
    "PATCH",
    credentials,
    { password: nextPassword },
  )
}
