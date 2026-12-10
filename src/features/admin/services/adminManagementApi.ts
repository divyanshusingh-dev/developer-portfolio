import type { AdminRequest, AdminUser } from "../components/AdminManagement"

type ApiMessage = { message?: string }

async function readJson<T extends ApiMessage>(response: Response, fallback: string): Promise<T> {
  const data = (await response.json()) as T
  if (!response.ok) throw new Error(data.message || fallback)
  return data
}

export function getAdminHeaders(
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

export async function fetchAdminManagement(
  apiBase: string,
  headers: Record<string, string>,
): Promise<{ requests: AdminRequest[]; users: AdminUser[] }> {
  const [requestsResponse, usersResponse] = await Promise.all([
    fetch(`${apiBase}/api/admin/requests`, { headers }),
    fetch(`${apiBase}/api/admin/users`, { headers }),
  ])
  const [requestsData, usersData] = await Promise.all([
    readJson<{ requests?: AdminRequest[] } & ApiMessage>(requestsResponse, "Unable to load admin requests."),
    readJson<{ users?: Array<AdminUser & { _id?: string }> } & ApiMessage>(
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

export async function submitAdminRegistrationApi(
  apiBase: string,
  payload: { name: string; email: string; password: string; confirmPassword: string },
): Promise<ApiMessage> {
  const response = await fetch(`${apiBase}/api/admin/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  return readJson<ApiMessage>(response, "Unable to submit registration.")
}

export async function updateAdminRequestApi(
  apiBase: string,
  id: string,
  action: "approve" | "reject",
  headers: Record<string, string>,
): Promise<ApiMessage> {
  const response = await fetch(`${apiBase}/api/admin/requests/${id}/${action}`, { method: "POST", headers })
  return readJson<ApiMessage>(response, `Unable to ${action} admin request.`)
}

export async function updateRegisteredAdminApi(
  apiBase: string,
  id: string,
  action: "disable" | "enable" | "delete",
  headers: Record<string, string>,
): Promise<ApiMessage> {
  const method = action === "delete" ? "DELETE" : "POST"
  const response = await fetch(`${apiBase}/api/admin/users/${id}${action === "delete" ? "" : `/${action}`}`, { method, headers })
  return readJson<ApiMessage>(response, `Unable to ${action} admin.`)
}

