
import { useEffect, useState } from "react"
import type { Dispatch, FormEvent, SetStateAction, ReactNode } from "react"

type AdminLoginProps = {
  password: string
  setPassword: Dispatch<SetStateAction<string>>
  adminEmail: string
  setAdminEmail: Dispatch<SetStateAction<string>>
  showLoginPassword: boolean
  setShowLoginPassword: Dispatch<SetStateAction<boolean>>
  isLoading: boolean
  error: string
  setError: Dispatch<SetStateAction<string>>
  handleLogin: (event: FormEvent<HTMLFormElement>) => Promise<boolean>
  resetAdminPasswordFlow: () => void
  setShowAdminRegistration: Dispatch<SetStateAction<boolean>>
  registrationError: string
  setRegistrationError: Dispatch<SetStateAction<string>>
  registrationSuccess: string
  setRegistrationSuccess: Dispatch<SetStateAction<string>>
  registrationLoading: boolean
  registrationName: string
  setRegistrationName: Dispatch<SetStateAction<string>>
  registrationEmail: string
  setRegistrationEmail: Dispatch<SetStateAction<string>>
  registrationPassword: string
  setRegistrationPassword: Dispatch<SetStateAction<string>>
  registrationConfirmPassword: string
  setRegistrationConfirmPassword: Dispatch<SetStateAction<string>>
  showRegistrationPassword: boolean
  setShowRegistrationPassword: Dispatch<SetStateAction<boolean>>
  showRegistrationConfirmPassword: boolean
  setShowRegistrationConfirmPassword: Dispatch<SetStateAction<boolean>>
  submitAdminRegistration: (event: FormEvent<HTMLFormElement>) => void | Promise<void>
  showAdminRegistration: boolean
  showAdminPasswordReset: boolean
  resetLoading: boolean
  closeAdminPasswordReset: () => void
  resetStep: "email" | "otp" | "password"
  setResetStep: Dispatch<SetStateAction<"email" | "otp" | "password">>
  resetError: string
  setResetError: Dispatch<SetStateAction<string>>
  resetSuccess: string
  requestAdminOtp: (event?: FormEvent<HTMLFormElement>) => void | Promise<void>
  resetEmail: string
  setResetEmail: Dispatch<SetStateAction<string>>
  resetOtp: string
  setResetOtp: Dispatch<SetStateAction<string>>
  verifyAdminOtp: (event: FormEvent<HTMLFormElement>) => void | Promise<void>
  otpCooldown: number
  newAdminPassword: string
  setNewAdminPassword: Dispatch<SetStateAction<string>>
  showNewAdminPassword: boolean
  setShowNewAdminPassword: Dispatch<SetStateAction<boolean>>
  confirmAdminPassword: string
  setConfirmAdminPassword: Dispatch<SetStateAction<string>>
  showConfirmAdminPassword: boolean
  setShowConfirmAdminPassword: Dispatch<SetStateAction<boolean>>
  submitAdminPasswordReset: (event: FormEvent<HTMLFormElement>) => void | Promise<void>
}

type FieldProps = {
  label: string
  htmlFor: string
  children: ReactNode
  hint?: string
}

function FormField({ label, htmlFor, children, hint }: FieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

function Feedback({
  children,
  kind = "error",
}: {
  children: ReactNode
  kind?: "error" | "success"
}) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm leading-6 ${
        kind === "error"
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-green-200 bg-green-50 text-green-800"
      }`}
    >
      {children}
    </div>
  )
}

function PasswordInput({
  id,
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
  disabled,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  visible: boolean
  onToggle: () => void
  placeholder: string
  disabled?: boolean
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="h-12 w-full rounded-xl border border-slate-200/80 bg-white/80 px-4 pr-16 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10 disabled:bg-slate-50"
      />
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-2 my-auto h-9 rounded-lg px-3 text-xs font-bold text-green-700 transition hover:bg-green-50 disabled:opacity-50"
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  )
}

function SuccessPopup({
  title,
  message,
  onClose,
}: {
  title: string
  message: string
  onClose?: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/25 px-4 backdrop-blur-[3px]"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-sm rounded-3xl border border-white/80 bg-white/90 px-7 py-8 text-center shadow-[0_20px_70px_rgba(15,23,42,.18)] backdrop-blur-xl">
        <div className="mx-auto grid h-[68px] w-[68px] place-items-center rounded-full border-[3px] border-green-100 bg-green-50 text-green-600">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-10 w-10"
            aria-hidden="true"
          >
            <path
              d="m5 12.5 4.3 4.2L19.5 6.8"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h3 className="mt-6 text-[22px] font-semibold tracking-tight text-slate-800">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">{message}</p>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="mt-6 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-green-900/10 transition hover:bg-green-800"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  )
}


function ErrorPopup({
  message,
  onClose,
}: {
  message: string
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center bg-slate-950/30 px-4 backdrop-blur-[4px]"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="login-error-title"
    >
      <div className="w-full max-w-sm animate-[success-pop_0.35s_ease-out] rounded-3xl border border-rose-100 bg-white/95 px-7 py-8 text-center shadow-[0_20px_70px_rgba(127,29,29,.20)] backdrop-blur-xl">
        <div className="mx-auto grid h-[68px] w-[68px] place-items-center rounded-full border-[3px] border-rose-100 bg-rose-50 text-rose-600">
          <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10" aria-hidden="true">
            <path
              d="M8 8l8 8M16 8l-8 8"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h3 id="login-error-title" className="mt-6 text-[22px] font-semibold tracking-tight text-slate-800">
          Login Failed!
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {message}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Please check your credentials and try again.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-rose-700"
        >
          Try Again
        </button>
      </div>
    </div>
  )
}

export default function AdminLogin(props: AdminLoginProps) {
  const {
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
    submitAdminPasswordReset,
  } = props

  const [loginSuccess, setLoginSuccess] = useState(false)
  const [loginErrorPopup, setLoginErrorPopup] = useState(false)
  const [popupDismissed, setPopupDismissed] = useState(false)

  useEffect(() => {
    if (loginSuccess) {
      const timeout = window.setTimeout(() => setLoginSuccess(false), 2200)
      return () => window.clearTimeout(timeout)
    }
  }, [loginSuccess])

  useEffect(() => {
    if (registrationSuccess || resetSuccess) {
      setPopupDismissed(false)
    }
  }, [registrationSuccess, resetSuccess])

  const handleLoginWithSuccess = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    setLoginSuccess(false)
    setLoginErrorPopup(false)

    const loginSucceeded = await handleLogin(event)

    if (loginSucceeded) {
      setLoginSuccess(true)
    } else {
      setLoginErrorPopup(true)
    }
  }

  const pageMode = showAdminRegistration
    ? "register"
    : showAdminPasswordReset
      ? "reset"
      : "login"

  const successTitle = registrationSuccess
    ? "Request Submitted"
    : resetSuccess
      ? "Password Updated"
      : "Login Successful"

  const successMessage = registrationSuccess
    ? registrationSuccess
    : resetSuccess
      ? resetSuccess
      : "Redirecting to your dashboard..."

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-gradient-to-br from-[#e8f8ed] via-[#f7fcf8] to-[#d5f2df] p-4 text-slate-900 sm:p-7 lg:p-10">

      {/* Background glow effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-[450px] w-[450px] rounded-full bg-green-400/25 blur-[100px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full bg-emerald-400/25 blur-[110px]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-300/20 blur-[100px]" />

      {/* Main glass card */}
      <div className="relative z-10 mx-auto grid min-h-[min(850px,calc(100vh-5rem))] max-w-6xl overflow-hidden rounded-[30px] border border-white/80 bg-white/65 shadow-[0_25px_80px_rgba(22,101,52,0.12)] backdrop-blur-2xl lg:grid-cols-1">

        <section className="relative flex items-center justify-center px-5 py-12 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">

            {pageMode === "login" && (
              <>
                <div className="mb-8">
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-green-700">
                    Welcome back
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                    Admin sign in
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Sign in with your registered administrator account to continue.
                  </p>
                </div>

                <form onSubmit={handleLoginWithSuccess} className="space-y-5">
                  <FormField label="Email address" htmlFor="admin-email">
                    <input
                      id="admin-email"
                      type="email"
                      value={adminEmail}
                      onChange={(e) => {
                        setAdminEmail(e.target.value)
                        setError("")
                      }}
                      placeholder="name@example.com"
                      autoComplete="username"
                      disabled={isLoading}
                      className="h-12 w-full rounded-xl border border-slate-200/80 bg-white/80 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10 disabled:bg-slate-50"
                    />
                  </FormField>

                  <FormField label="Password" htmlFor="admin-password">
                    <PasswordInput
                      id="admin-password"
                      value={password}
                      onChange={(v) => {
                        setPassword(v)
                        setError("")
                      }}
                      visible={showLoginPassword}
                      onToggle={() => setShowLoginPassword(v => !v)}
                      placeholder="Enter your password"
                      disabled={isLoading}
                    />
                  </FormField>

                  {error && <Feedback>{error}</Feedback>}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition duration-200 hover:-translate-y-0.5 hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isLoading
                      ? "Verifying access..."
                      : <>Sign in to dashboard <span aria-hidden="true">→</span></>}
                  </button>
                </form>

                <div className="my-8 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Account assistance
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={resetAdminPasswordFlow}
                    disabled={isLoading}
                    className="rounded-xl border border-slate-200/90 bg-white/50 px-4 py-3.5 text-xs font-bold text-slate-600 transition hover:border-green-300 hover:bg-green-50"
                  >
                    Forgot password?
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminRegistration(true)
                      setRegistrationError("")
                      setRegistrationSuccess("")
                    }}
                    disabled={isLoading}
                    className="rounded-xl border border-green-100 bg-green-50/80 px-4 py-3.5 text-xs font-bold text-green-800 transition hover:bg-green-100"
                  >
                    Request admin access
                  </button>
                </div>

                <p className="mt-7 rounded-xl border border-slate-100 bg-white/50 p-4 text-xs leading-5 text-slate-500">
                  Restricted to authorised administrators. Password recovery is verified using an OTP sent to your registered email.
                </p>
              </>
            )}

            {pageMode === "register" && (
              <>
                <button
                  type="button"
                  onClick={() => setShowAdminRegistration(false)}
                  disabled={registrationLoading}
                  className="mb-7 text-sm font-semibold text-green-700 transition hover:text-green-900"
                >
                  ← Back to sign in
                </button>

                <div className="mb-7">
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-green-700">
                    Create access request
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                    Admin registration
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Enter your details to request administrator access.
                  </p>
                </div>

                <form onSubmit={submitAdminRegistration} className="space-y-4">
                  {registrationError && <Feedback>{registrationError}</Feedback>}

                  {registrationSuccess && (
                    <Feedback kind="success">{registrationSuccess}</Feedback>
                  )}

                  <FormField label="Full name" htmlFor="registration-name">
                    <input
                      id="registration-name"
                      value={registrationName}
                      onChange={e => setRegistrationName(e.target.value)}
                      placeholder="Enter your full name"
                      disabled={registrationLoading}
                      className="h-12 w-full rounded-xl border border-slate-200/80 bg-white/80 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10"
                    />
                  </FormField>

                  <FormField label="Email address" htmlFor="registration-email">
                    <input
                      id="registration-email"
                      type="email"
                      value={registrationEmail}
                      onChange={e => setRegistrationEmail(e.target.value)}
                      placeholder="Enter your email address"
                      autoComplete="email"
                      disabled={registrationLoading}
                      className="h-12 w-full rounded-xl border border-slate-200/80 bg-white/80 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10"
                    />
                  </FormField>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Password" htmlFor="registration-password">
                      <PasswordInput
                        id="registration-password"
                        value={registrationPassword}
                        onChange={setRegistrationPassword}
                        visible={showRegistrationPassword}
                        onToggle={() => setShowRegistrationPassword(v => !v)}
                        placeholder="Create password"
                        disabled={registrationLoading}
                      />
                    </FormField>

                    <FormField label="Confirm password" htmlFor="registration-confirm-password">
                      <PasswordInput
                        id="registration-confirm-password"
                        value={registrationConfirmPassword}
                        onChange={setRegistrationConfirmPassword}
                        visible={showRegistrationConfirmPassword}
                        onToggle={() => setShowRegistrationConfirmPassword(v => !v)}
                        placeholder="Confirm password"
                        disabled={registrationLoading}
                      />
                    </FormField>
                  </div>

                  <button
                    type="submit"
                    disabled={registrationLoading}
                    className="mt-2 w-full rounded-xl bg-green-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-green-800 disabled:opacity-50"
                  >
                    {registrationLoading ? "Submitting request..." : "Submit registration request"}
                  </button>
                </form>

                <p className="mt-5 text-center text-xs leading-5 text-slate-500">
                  Your request will be subject to administrator approval.
                </p>
              </>
            )}

            {pageMode === "reset" && (
              <>
                <button
                  type="button"
                  onClick={closeAdminPasswordReset}
                  disabled={resetLoading}
                  className="mb-7 text-sm font-semibold text-green-700 transition hover:text-green-900"
                >
                  ← Back to sign in
                </button>

                <div className="mb-7">
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-green-700">
                    Account recovery
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                    Reset password
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Complete the verification steps to secure your account again.
                  </p>
                </div>

                <div className="mb-7 grid grid-cols-3 gap-2">
                  {(["email", "otp", "password"] as const).map((step, index) => {
                    const active = resetStep === step
                    const completed = ["email", "otp", "password"].indexOf(resetStep) > index

                    return (
                      <div
                        key={step}
                        className={`rounded-xl px-2 py-3 text-center text-[10px] font-bold uppercase tracking-wider ${
                          active
                            ? "bg-green-700 text-white shadow-md shadow-green-900/10"
                            : completed
                              ? "border border-green-100 bg-green-50 text-green-800"
                              : "bg-slate-100/80 text-slate-400"
                        }`}
                      >
                        <span className="block text-sm">
                          {completed ? "✓" : `0${index + 1}`}
                        </span>
                        <span className="mt-1 block">{step}</span>
                      </div>
                    )
                  })}
                </div>

                {resetError && (
                  <div className="mb-4">
                    <Feedback>{resetError}</Feedback>
                  </div>
                )}

                {resetSuccess && (
                  <div className="mb-4">
                    <Feedback kind="success">{resetSuccess}</Feedback>
                  </div>
                )}

                {resetStep === "email" && (
                  <form onSubmit={requestAdminOtp} className="space-y-5">
                    <FormField label="Registered admin email" htmlFor="reset-email">
                      <input
                        id="reset-email"
                        type="email"
                        value={resetEmail}
                        onChange={e => setResetEmail(e.target.value)}
                        placeholder="Enter registered email"
                        autoFocus
                        disabled={resetLoading}
                        className="h-12 w-full rounded-xl border border-slate-200/80 bg-white/80 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10"
                      />
                    </FormField>

                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="w-full rounded-xl bg-green-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-green-800 disabled:opacity-50"
                    >
                      {resetLoading ? "Sending verification code..." : "Send verification code"}
                    </button>
                  </form>
                )}

                {resetStep === "otp" && (
                  <form onSubmit={verifyAdminOtp} className="space-y-5">
                    <FormField label="6-digit verification code" htmlFor="reset-otp">
                      <input
                        id="reset-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={resetOtp}
                        onChange={e => setResetOtp(e.target.value.replace(/\D/g, ""))}
                        placeholder="Enter OTP"
                        autoFocus
                        disabled={resetLoading}
                        className="h-14 w-full rounded-xl border border-slate-200/80 bg-white/80 px-4 text-center text-xl font-bold tracking-[.5em] outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10"
                      />
                    </FormField>

                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="w-full rounded-xl bg-green-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-green-800 disabled:opacity-50"
                    >
                      {resetLoading ? "Verifying code..." : "Verify code"}
                    </button>

                    <div className="flex justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setResetStep("email")}
                        disabled={resetLoading}
                        className="font-semibold text-slate-500 transition hover:text-green-700"
                      >
                        Change email
                      </button>

                      <button
                        type="button"
                        onClick={() => void requestAdminOtp()}
                        disabled={resetLoading || otpCooldown > 0}
                        className="font-semibold text-green-700 disabled:text-slate-400"
                      >
                        {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : "Resend code"}
                      </button>
                    </div>
                  </form>
                )}

                {resetStep === "password" && (
                  <form onSubmit={submitAdminPasswordReset} className="space-y-4">
                    <FormField label="New password" htmlFor="new-admin-password">
                      <PasswordInput
                        id="new-admin-password"
                        value={newAdminPassword}
                        onChange={v => {
                          setNewAdminPassword(v)
                          setResetError("")
                        }}
                        visible={showNewAdminPassword}
                        onToggle={() => setShowNewAdminPassword(v => !v)}
                        placeholder="Minimum 8 characters"
                        disabled={resetLoading}
                      />
                    </FormField>

                    <FormField label="Confirm new password" htmlFor="confirm-admin-password">
                      <PasswordInput
                        id="confirm-admin-password"
                        value={confirmAdminPassword}
                        onChange={v => {
                          setConfirmAdminPassword(v)
                          setResetError("")
                        }}
                        visible={showConfirmAdminPassword}
                        onToggle={() => setShowConfirmAdminPassword(v => !v)}
                        placeholder="Re-enter new password"
                        disabled={resetLoading}
                      />
                    </FormField>

                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="mt-2 w-full rounded-xl bg-green-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-green-800 disabled:opacity-50"
                    >
                      {resetLoading ? "Updating password..." : "Save new password"}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </section>
      </div>

      {loginErrorPopup && pageMode === "login" && error && (
        <ErrorPopup
          message={
            error.toLowerCase().includes("incorrect") ||
            error.toLowerCase().includes("invalid")
              ? "Incorrect admin email or password."
              : error
          }
          onClose={() => setLoginErrorPopup(false)}
        />
      )}

      {(loginSuccess || ((registrationSuccess || resetSuccess) && !popupDismissed)) && (
        <SuccessPopup
          title={successTitle}
          message={successMessage || "Your request has been completed successfully."}
          onClose={() => setPopupDismissed(true)}
        />
      )}
    </main>
  )
}
