import type { Dispatch, FormEvent, SetStateAction } from "react"

type AdminLoginProps = {
  password: string;
  setPassword: Dispatch<SetStateAction<string>>;
  adminEmail: string;
  setAdminEmail: Dispatch<SetStateAction<string>>;
  showLoginPassword: boolean;
  setShowLoginPassword: Dispatch<SetStateAction<boolean>>;
  isLoading: boolean;
  error: string;
  setError: Dispatch<SetStateAction<string>>;
  handleLogin: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
  resetAdminPasswordFlow: () => void;
  setShowAdminRegistration: Dispatch<SetStateAction<boolean>>;
  registrationError: string;
  setRegistrationError: Dispatch<SetStateAction<string>>;
  registrationSuccess: string;
  setRegistrationSuccess: Dispatch<SetStateAction<string>>;
  registrationLoading: boolean;
  registrationName: string;
  setRegistrationName: Dispatch<SetStateAction<string>>;
  registrationEmail: string;
  setRegistrationEmail: Dispatch<SetStateAction<string>>;
  registrationPassword: string;
  setRegistrationPassword: Dispatch<SetStateAction<string>>;
  registrationConfirmPassword: string;
  setRegistrationConfirmPassword: Dispatch<SetStateAction<string>>;
  showRegistrationPassword: boolean;
  setShowRegistrationPassword: Dispatch<SetStateAction<boolean>>;
  showRegistrationConfirmPassword: boolean;
  setShowRegistrationConfirmPassword: Dispatch<SetStateAction<boolean>>;
  submitAdminRegistration: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
  showAdminRegistration: boolean;
  showAdminPasswordReset: boolean;
  resetLoading: boolean;
  closeAdminPasswordReset: () => void;
  resetStep: "email" | "otp" | "password";
  setResetStep: Dispatch<SetStateAction<"email" | "otp" | "password">>;
  resetError: string;
  setResetError: Dispatch<SetStateAction<string>>;
  resetSuccess: string;
  requestAdminOtp: (event?: FormEvent<HTMLFormElement>) => void | Promise<void>;
  resetEmail: string;
  setResetEmail: Dispatch<SetStateAction<string>>;
  resetOtp: string;
  setResetOtp: Dispatch<SetStateAction<string>>;
  verifyAdminOtp: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
  otpCooldown: number;
  newAdminPassword: string;
  setNewAdminPassword: Dispatch<SetStateAction<string>>;
  showNewAdminPassword: boolean;
  setShowNewAdminPassword: Dispatch<SetStateAction<boolean>>;
  confirmAdminPassword: string;
  setConfirmAdminPassword: Dispatch<SetStateAction<string>>;
  showConfirmAdminPassword: boolean;
  setShowConfirmAdminPassword: Dispatch<SetStateAction<boolean>>;
  submitAdminPasswordReset: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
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
    submitAdminPasswordReset
  } = props

  return (
      <main className="admin-shell relative min-h-screen bg-slate-50 px-4 py-12 text-slate-900 sm:px-6 lg:px-8">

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

        <div className="mx-auto flex min-h-[82vh] w-full max-w-6xl items-center justify-center py-8 sm:py-12">
          <div className="grid w-full overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-100 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl lg:grid-cols-[1.02fr_0.98fr]">
            {/* Brand / information panel */}
            <section className="relative hidden min-h-[650px] overflow-hidden border-r border-slate-200 bg-white p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
              <div className="pointer-events-none absolute -left-28 -top-28 h-80 w-80 rounded-full bg-blue-50 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
              <div className="relative z-10 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-blue-700 shadow-lg shadow-cyan-950/30">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-6 w-6" aria-hidden="true">
                    <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" strokeLinejoin="round" />
                    <path d="m8 10 4-2.2 4 2.2v4l-4 2.2L8 14v-4Z" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font tracking-[0.18em] text-slate-900">DEVELOPER</p>
                  <p className="mt-0.5 text-[10px] font-semibold tracking-[0.25em] text-blue-700/75">PORTFOLIO SYSTEMS</p>
                </div>
              </div>

              <div className="relative z-10 max-w-lg">
                
                <h1 className="mt-7 text-3xl font-bold leading-[1.12] tracking-tight text-slate-900 xl:text-5xl">
                  Manage your
                  <span className="block">digital presence.</span>
                </h1>
                <p className="mt-6 max-w-md text-sm leading-7 text-slate-500">
                  A private control centre for portfolio documents, academic records, announcements and administrator access.
                </p>

                <div className="mt-10 space-y-4">
                  {[
                    ["01", "Document management", "Upload, preview and protect portfolio PDFs."],
                    ["02", "Academic records", "Maintain semester results and education details."],
                    ["03", "Access control", "Manage administrator permissions securely."],
                  ].map(([number, title, description]) => (
                    <div key={number} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xs font-extrabold text-blue-700">{number}</span>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{title}</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-slate-200 pt-5 text-[10px] font-medium tracking-wide text-slate-600">
                <span>PRIVATE ADMINISTRATOR AREA</span>
                <span>Â© {new Date().getFullYear()} PORTFOLIO</span>
              </div>
            </section>

            {/* Login form */}
            <section className="flex min-h-[650px] flex-col justify-center px-5 py-9 sm:px-10 sm:py-12 xl:px-14">
              <div className="mx-auto w-full max-w-md">
                <div className="mb-8 flex items-center gap-3 lg:hidden">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5" aria-hidden="true">
                      <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" strokeLinejoin="round" />
                      <path d="m8 10 4-2.2 4 2.2v4l-4 2.2L8 14v-4Z" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-medium tracking-[0.16em] text-slate-900">DEVELOPER PORTFOLIO</p>
                    <p className="mt-0.5 text-[10px] font-semibold tracking-[0.18em] text-blue-700">ADMIN CONSOLE</p>
                  </div>
                </div>

                <div className="mb-8">
                  <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-blue-700">Welcome back</p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Admin sign in</h2>
                  <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
                    Sign in with your registered administrator account to continue.
                  </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label htmlFor="admin-email" className="mb-2 block text-xs font-medium tracking-wide text-slate-600">
                      EMAIL ADDRESS
                    </label>
                    <div className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-200 focus-within:ring-4 focus-within:ring-cyan-300/10">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5 shrink-0 text-slate-500 transition group-focus-within:text-blue-700" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="2.5" />
                        <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <input
                        id="admin-email"
                        type="email"
                        value={adminEmail}
                        onChange={(event) => { setAdminEmail(event.target.value); setError("") }}
                        placeholder="name@example.com"
                        autoComplete="username"
                        disabled={isLoading}
                        className="h-14 min-w-0 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-600 disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="admin-password" className="mb-2 block text-xs font-medium tracking-wide text-slate-600">
                      PASSWORD
                    </label>
                    <div className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-200 focus-within:ring-4 focus-within:ring-cyan-300/10">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5 shrink-0 text-slate-500 transition group-focus-within:text-blue-700" aria-hidden="true">
                        <rect x="4" y="10" width="16" height="11" rx="2.5" />
                        <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
                        <path d="M12 14v3" strokeLinecap="round" />
                      </svg>
                      <input
                        id="admin-password"
                        type={showLoginPassword ? "text" : "password"}
                        value={password}
                        onChange={(event) => { setPassword(event.target.value); setError("") }}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        disabled={isLoading}
                        className="h-14 min-w-0 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-600 disabled:opacity-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((current) => !current)}
                        disabled={isLoading}
                        aria-label={showLoginPassword ? "Hide admin password" : "Show admin password"}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-50 hover:text-blue-700 disabled:opacity-40"
                      >
                        {showLoginPassword ? (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                            <path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                            <path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c5 0 9 4 10 8a10.8 10.8 0 0 1-3.1 5.1" />
                            <path d="M6.6 6.6C4.8 7.8 3.5 9.5 2 12c1 4 5 8 10 8 1.4 0 2.7-.3 3.9-.8" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3 text-sm leading-6 text-rose-300">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" /><path d="M12 8v5m0 3h.01" strokeLinecap="round" />
                      </svg>
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="group flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-500 to-sky-400 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-900/10 transition duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-cyan-900/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {isLoading ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity=".25" />
                          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        </svg>
                        Verifying access...
                      </>
                    ) : (
                      <>
                        Sign in to dashboard
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true">
                          <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </>
                    )}
                  </button>
                </form>

                <div className="my-7 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">Account assistance</span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={resetAdminPasswordFlow}
                    disabled={isLoading}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
                  >
                    Forgot password?
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowAdminRegistration(true); setRegistrationError(""); setRegistrationSuccess("") }}
                    disabled={isLoading}
                    className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-3 text-xs font-bold text-blue-700 transition hover:border-blue-200 hover:bg-blue-50 disabled:opacity-50"
                  >
                    Request admin access
                  </button>
                </div>

                <div className="mt-7 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true">
                    <path d="M12 3 19 6v5c0 4.5-2.8 7.8-7 10-4.2-2.2-7-5.5-7-10V6l7-3Z" strokeLinejoin="round" />
                    <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="text-[11px] leading-5 text-slate-500">
                    This area is restricted to authorized administrators. Password recovery is verified using an OTP sent to your registered email.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        {showAdminRegistration && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-white px-4 py-6 backdrop-blur-md"
            onMouseDown={() => {
              if (!registrationLoading) setShowAdminRegistration(false)
            }}
          >
            <div
              className="w-full max-w-md overflow-hidden rounded-3xl border border-blue-200 bg-slate-100 shadow-2xl"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="border-b border-slate-200 bg-gradient-to-r from-blue-600/10 via-blue-500/5 to-transparent px-6 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-blue-600">Admin Registration</p>
                    <h2 className="mt-2 text-xl font-bold text-slate-900">Request Admin Access</h2>
                    <p className="mt-1 text-sm text-slate-500">Your account will remain pending until the Super Admin approves it.</p>
                  </div>
                  <button type="button" onClick={() => setShowAdminRegistration(false)} disabled={registrationLoading} className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-lg text-slate-500 hover:text-blue-700">&times;</button>
                </div>
              </div>

              <form onSubmit={submitAdminRegistration} className="space-y-4 px-6 py-6">
                {registrationError && <div className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-300">{registrationError}</div>}
                {registrationSuccess && <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-300">{registrationSuccess}</div>}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
                  <input value={registrationName} onChange={(event) => setRegistrationName(event.target.value)} placeholder="Enter your full name" disabled={registrationLoading} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none focus:border-blue-500" />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Email Address</label>
                  <input type="email" value={registrationEmail} onChange={(event) => setRegistrationEmail(event.target.value)} placeholder="Enter your email address" autoComplete="email" disabled={registrationLoading} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none focus:border-blue-500" />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                  <div className="relative">
                    <input type={showRegistrationPassword ? "text" : "password"} value={registrationPassword} onChange={(event) => setRegistrationPassword(event.target.value)} placeholder="Minimum 8 characters" autoComplete="new-password" disabled={registrationLoading} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500" />
                    <button type="button" onClick={() => setShowRegistrationPassword((current) => !current)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 hover:text-blue-700">{showRegistrationPassword ? (
                       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                         <path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                         <path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c5 0 9 4 10 8a10.8 10.8 0 0 1-3.1 5.1" />
                         <path d="M6.6 6.6C4.8 7.8 3.5 9.5 2 12c1 4 5 8 10 8 1.4 0 2.7-.3 3.9-.8" />
                       </svg>
                     ) : (
                       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                         <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
                       </svg>
                     )}</button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Confirm Password</label>
                  <div className="relative">
                    <input type={showRegistrationConfirmPassword ? "text" : "password"} value={registrationConfirmPassword} onChange={(event) => setRegistrationConfirmPassword(event.target.value)} placeholder="Re-enter your password" autoComplete="new-password" disabled={registrationLoading} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500" />
                    <button type="button" onClick={() => setShowRegistrationConfirmPassword((current) => !current)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 hover:text-blue-700">{showRegistrationConfirmPassword ? (
                       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                         <path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                         <path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c5 0 9 4 10 8a10.8 10.8 0 0 1-3.1 5.1" />
                         <path d="M6.6 6.6C4.8 7.8 3.5 9.5 2 12c1 4 5 8 10 8 1.4 0 2.7-.3 3.9-.8" />
                       </svg>
                     ) : (
                       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                         <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
                       </svg>
                     )}</button>
                  </div>
                </div>

                <button type="submit" disabled={registrationLoading} className="w-full rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-50">
                  {registrationLoading ? "Submitting..." : "Submit Registration"}
                </button>
              </form>
            </div>
          </div>
        )}

        {showAdminPasswordReset && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-white px-4 py-6 backdrop-blur-md"
            onMouseDown={() => {
              if (!resetLoading) closeAdminPasswordReset()
            }}
          >
            <div
              className="w-full max-w-md overflow-hidden rounded-3xl border border-blue-200 bg-slate-100 shadow-2xl"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="border-b border-slate-200 bg-gradient-to-r from-blue-600/10 via-blue-500/5 to-transparent px-6 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-blue-600">
                      Account Recovery
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-slate-900">
                      Change Admin Password
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Verify the 6-digit OTP sent to your registered admin email.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeAdminPasswordReset}
                    disabled={resetLoading}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-lg text-slate-500 hover:text-blue-700 disabled:opacity-50"
                    aria-label="Close password recovery"
                  >
                    &times;
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  {["Email", "OTP", "Password"].map((label, index) => {
                    const active =
                      (resetStep === "email" && index === 0) ||
                      (resetStep === "otp" && index === 1) ||
                      (resetStep === "password" && index === 2)
                    return (
                      <div key={label} className={`rounded-xl px-2 py-2 text-center text-[10px] font-bold uppercase tracking-wider ${active ? "bg-blue-50 text-blue-700" : "bg-white text-slate-600"}`}>
                        {index + 1}. {label}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="px-6 py-6">
                {resetError && (
                  <div className="mb-4 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-300">
                    {resetError}
                  </div>
                )}

                {resetSuccess && (
                  <div className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-300">
                    {resetSuccess}
                  </div>
                )}

                {resetStep === "email" && (
                  <form onSubmit={requestAdminOtp} className="space-y-4">
                    <div>
                      <label htmlFor="reset-email" className="mb-2 block text-sm font-semibold text-slate-700">
                        Registered Admin Email
                      </label>
                      <input
                        id="reset-email"
                        type="email"
                        value={resetEmail}
                        onChange={(event) => setResetEmail(event.target.value)}
                        placeholder="Enter registered admin email"
                        autoFocus
                        disabled={resetLoading}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                      />
                    </div>
                    <button type="submit" disabled={resetLoading} className="w-full rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-50">
                      {resetLoading ? "Sending OTP..." : "Send OTP"}
                    </button>
                  </form>
                )}

                {resetStep === "otp" && (
                  <form onSubmit={verifyAdminOtp} className="space-y-4">
                    <div>
                      <label htmlFor="reset-otp" className="mb-2 block text-sm font-semibold text-slate-700">
                        6-Digit OTP
                      </label>
                      <input
                        id="reset-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={resetOtp}
                        onChange={(event) => setResetOtp(event.target.value.replace(/\D/g, ""))}
                        placeholder="Enter OTP"
                        autoFocus
                        disabled={resetLoading}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-center text-lg font-bold tracking-[0.45em] text-slate-900 outline-none focus:border-blue-500"
                      />
                    </div>
                    <button type="submit" disabled={resetLoading} className="w-full rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-50">
                      {resetLoading ? "Verifying..." : "Verify OTP"}
                    </button>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <button type="button" onClick={() => setResetStep("email")} disabled={resetLoading} className="text-slate-500 hover:text-blue-700">
                        Change email
                      </button>
                      <button type="button" onClick={() => void requestAdminOtp()} disabled={resetLoading || otpCooldown > 0} className="font-semibold text-blue-700 disabled:text-slate-600">
                        {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : "Resend OTP"}
                      </button>
                    </div>
                  </form>
                )}

                {resetStep === "password" && (
                  <form onSubmit={submitAdminPasswordReset} className="space-y-4">
                    <div>
                      <label htmlFor="new-admin-password" className="mb-2 block text-sm font-semibold text-slate-700">
                        New Admin Password
                      </label>
                      <div className="relative">
                        <input
                          id="new-admin-password"
                          type={showNewAdminPassword ? "text" : "password"}
                          name="newAdminPassword"
                          value={newAdminPassword}
                          onChange={(event) => {
                            setNewAdminPassword(event.target.value)
                            setResetError("")
                          }}
                          placeholder="Minimum 8 characters"
                          autoFocus
                          disabled={resetLoading}
                          autoComplete="new-password"
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewAdminPassword((current) => !current)}
                          disabled={resetLoading}
                          aria-label={showNewAdminPassword ? "Hide new admin password" : "Show new admin password"}
                          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 transition hover:text-blue-700 disabled:opacity-50"
                        >
                          {showNewAdminPassword ? (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                              <path d="M3 3l18 18" />
                              <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                              <path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c5 0 9 4 10 8a10.8 10.8 0 0 1-3.1 5.1" />
                              <path d="M6.6 6.6C4.8 7.8 3.5 9.5 2 12c1 4 5 8 10 8 1.4 0 2.7-.3 3.9-.8" />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="confirm-admin-password" className="mb-2 block text-sm font-semibold text-slate-700">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          id="confirm-admin-password"
                          type={showConfirmAdminPassword ? "text" : "password"}
                          name="confirmAdminPassword"
                          value={confirmAdminPassword}
                          onChange={(event) => {
                            setConfirmAdminPassword(event.target.value)
                            setResetError("")
                          }}
                          placeholder="Re-enter new password"
                          disabled={resetLoading}
                          autoComplete="new-password"
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none focus:border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmAdminPassword((current) => !current)}
                          disabled={resetLoading}
                          aria-label={showConfirmAdminPassword ? "Hide confirm password" : "Show confirm password"}
                          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 transition hover:text-blue-700 disabled:opacity-50"
                        >
                          {showConfirmAdminPassword ? (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                              <path d="M3 3l18 18" />
                              <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                              <path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c5 0 9 4 10 8a10.8 10.8 0 0 1-3.1 5.1" />
                              <path d="M6.6 6.6C4.8 7.8 3.5 9.5 2 12c1 4 5 8 10 8 1.4 0 2.7-.3 3.9-.8" />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="w-full rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-50"
                    >
                      {resetLoading ? "Changing Password..." : "Change Admin Password"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
  )
}

