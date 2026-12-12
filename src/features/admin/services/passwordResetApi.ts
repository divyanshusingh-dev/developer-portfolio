import { API_BASE } from "../config/config"

type ApiMessage = {
  message?: string
}

type VerifyOtpResponse = ApiMessage & {
  resetToken: string
}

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
  const response = await fetch(
    `${API_BASE}/api/admin/password-reset/${endpoint}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  )

  const data = tolerateInvalidJson
    ? ((await response.json().catch(() => ({} as T))) as T)
    : ((await response.json()) as T)

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage)
  }

  return data
}

// Request Admin Password Reset OTP
export function requestAdminPasswordOtp(
  email: string,
): Promise<ApiMessage> {
  return postPasswordReset(
    "request",
    { email },
    "Unable to send OTP.",
  )
}

// Verify Admin Password Reset OTP
export function verifyAdminPasswordOtp(
  email: string,
  otp: string,
): Promise<VerifyOtpResponse> {
  return postPasswordReset(
    "verify",
    { email, otp },
    "Invalid OTP.",
  )
}

// Complete Admin Password Reset
export function completeAdminPasswordReset(
  input: CompleteResetInput,
): Promise<ApiMessage> {
  return postPasswordReset(
    "complete",
    input,
    "Unable to change admin password.",
    true,
  )
}