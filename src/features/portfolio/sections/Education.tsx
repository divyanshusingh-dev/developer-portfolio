
import { useEffect, useMemo, useRef, useState } from "react"

type Semester = {
  slot: string
  name: string
  fileName: string
  sgpa: number | null
  enabled: boolean
  hasFile: boolean
  available: boolean
}

type ClassMarksheet = {
  slot: "classX" | "classXII" | string
  percentage: number | null
}

type EducationResponse = {
  semesters: Semester[]
  overallCgpa: number | null
  classMarksheets?: ClassMarksheet[]
  class10Percentage?: number | null
  class12Percentage?: number | null
  message?: string
}

type PdfStatus = {
  enabled?: boolean
  available?: boolean
  hasFile?: boolean
  protected?: boolean
  message?: string
}

const API_BASE =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000"
    : "https://developer-portfolio-8.onrender.com"

const DEGREE_FILE = "degree-certificate.pdf"

const fallbackSemesters: Semester[] = [
  {
    slot: "firstSemester",
    name: "First Semester",
    fileName: "1st-semester-dmc.pdf",
    sgpa: 8.72,
    enabled: true,
    hasFile: true,
    available: true,
  },
  {
    slot: "secondSemester",
    name: "Second Semester",
    fileName: "2nd-semester-dmc.pdf",
    sgpa: 8.95,
    enabled: true,
    hasFile: true,
    available: true,
  },
  {
    slot: "thirdSemester",
    name: "Third Semester",
    fileName: "3rd-semester-dmc.pdf",
    sgpa: 8.49,
    enabled: true,
    hasFile: true,
    available: true,
  },
  {
    slot: "fourthSemester",
    name: "Fourth Semester",
    fileName: "4th-semester-dmc.pdf",
    sgpa: null,
    enabled: false,
    hasFile: false,
    available: false,
  },
  {
    slot: "fifthSemester",
    name: "Fifth Semester",
    fileName: "5th-semester-dmc.pdf",
    sgpa: null,
    enabled: false,
    hasFile: false,
    available: false,
  },
  {
    slot: "sixthSemester",
    name: "Sixth Semester",
    fileName: "6th-semester-dmc.pdf",
    sgpa: null,
    enabled: false,
    hasFile: false,
    available: false,
  },
]

const fallbackCgpa = (8.72 + 8.95 + 8.49) / 3

function Education() {
  const sectionRef = useRef<HTMLElement | null>(null)

  const [isVisible, setIsVisible] = useState(false)

  const [semesters, setSemesters] = useState<Semester[]>(
    fallbackSemesters
  )

  const [overallCgpa, setOverallCgpa] = useState<number | null>(
    fallbackCgpa
  )

  const [isLoading, setIsLoading] = useState(true)

  const [class10Percentage, setClass10Percentage] =
    useState<number | null>(70.4)

  const [class12Percentage, setClass12Percentage] =
    useState<number | null>(60.4)

  const [degreeAvailable, setDegreeAvailable] = useState(false)
  const [degreeLoading, setDegreeLoading] = useState(true)

  // PDF password modal
  const [downloadFile, setDownloadFile] = useState<string | null>(null)
  const [downloadName, setDownloadName] = useState("")
  const [downloadPassword, setDownloadPassword] = useState("")
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwordError, setPasswordError] = useState("")
  const [error, setError] = useState("")
  const [isDownloading, setIsDownloading] = useState(false)

  // Scroll reveal animation
  useEffect(() => {
    const section = sectionRef.current

    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08 }
    )

    observer.observe(section)

    return () => observer.disconnect()
  }, [])

  // Load education information
  useEffect(() => {
    let cancelled = false

    const loadEducation = async () => {
      try {
        setIsLoading(true)

        const response = await fetch(
          `${API_BASE}/api/public/education`,
          { cache: "no-store" }
        )

        if (!response.ok) {
          throw new Error("Education API unavailable")
        }

        const data = (await response.json()) as EducationResponse

        if (cancelled) return

        const class10FromList = data.classMarksheets?.find(
          (item) => item.slot === "classX"
        )?.percentage

        const class12FromList = data.classMarksheets?.find(
          (item) => item.slot === "classXII"
        )?.percentage

        setClass10Percentage(
          data.class10Percentage ?? class10FromList ?? 70.4
        )

        setClass12Percentage(
          data.class12Percentage ?? class12FromList ?? 60.4
        )

        const serverMap = new Map(
          (data.semesters || []).map((semester) => [
            semester.slot,
            semester,
          ])
        )

        const mergedSemesters = fallbackSemesters.map((fallback) => {
          const server = serverMap.get(fallback.slot)

          if (!server) return fallback

          return {
            ...fallback,
            ...server,
            sgpa: server.sgpa ?? fallback.sgpa,
            fileName: server.fileName || fallback.fileName,
          }
        })

        setSemesters(mergedSemesters)

        const enteredSgpas = mergedSemesters
          .map((semester) => semester.sgpa)
          .filter((value): value is number => value !== null)

        setOverallCgpa(
          enteredSgpas.length > 0
            ? enteredSgpas.reduce((sum, value) => sum + value, 0) /
                enteredSgpas.length
            : fallbackCgpa
        )

        setError("")
      } catch {
        if (!cancelled) {
          setSemesters(fallbackSemesters)
          setOverallCgpa(fallbackCgpa)
          setClass10Percentage(70.4)
          setClass12Percentage(60.4)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadEducation()

    return () => {
      cancelled = true
    }
  }, [])

  // Check degree certificate status
  useEffect(() => {
    let cancelled = false

    const checkDegreeStatus = async () => {
      try {
        setDegreeLoading(true)

        const response = await fetch(
          `${API_BASE}/api/protected-pdf/status/${encodeURIComponent(
            DEGREE_FILE
          )}`,
          { cache: "no-store" }
        )

        if (!response.ok) {
          throw new Error("Degree certificate not available")
        }

        const data = (await response.json()) as PdfStatus

        if (!cancelled) {
          setDegreeAvailable(
            data.enabled !== false &&
              data.available !== false &&
              data.hasFile !== false
          )
        }
      } catch {
        if (!cancelled) {
          setDegreeAvailable(false)
        }
      } finally {
        if (!cancelled) {
          setDegreeLoading(false)
        }
      }
    }

    void checkDegreeStatus()

    return () => {
      cancelled = true
    }
  }, [])

  const semesterMap = useMemo(
    () =>
      new Map(
        semesters.map((semester) => [
          semester.slot,
          semester,
        ])
      ),
    [semesters]
  )

  // Check PDF availability before downloading
  const requestDownload = async (
    fileName: string,
    displayName: string
  ) => {
    try {
      setError("")

      const response = await fetch(
        `${API_BASE}/api/protected-pdf/status/${encodeURIComponent(
          fileName
        )}`,
        { cache: "no-store" }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to check PDF status."
        )
      }

      if (data.enabled === false) {
        throw new Error("This document is currently disabled.")
      }

      if (data.available === false || data.hasFile === false) {
        throw new Error("This document is currently unavailable.")
      }

      setDownloadFile(fileName)
      setDownloadName(displayName)
      setPasswordError("")

      if (data.protected) {
        setDownloadPassword("")
        setShowPasswordModal(true)
        return
      }

      await downloadPdf(fileName, displayName, "")
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download PDF."
      )
    }
  }

  // Protected PDF download
  const downloadPdf = async (
    fileName: string,
    displayName: string,
    password: string
  ) => {
    setIsDownloading(true)
    setError("")
    setPasswordError("")

    try {
      const response = await fetch(
        `${API_BASE}/api/protected-pdf`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fileName,
            password,
          }),
        }
      )

      if (!response.ok) {
        const data = await response.json()

        throw new Error(
          data.message || `Unable to download ${displayName}.`
        )
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")

      link.href = url
      link.download = fileName

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.setTimeout(() => URL.revokeObjectURL(url), 1000)

      setShowPasswordModal(false)
      setDownloadFile(null)
      setDownloadPassword("")
      setPasswordError("")
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : `Unable to download ${displayName}.`

      if (showPasswordModal) {
        setPasswordError(message)
      } else {
        setError(message)
      }
    } finally {
      setIsDownloading(false)
    }
  }

  const closePasswordModal = () => {
    if (isDownloading) return

    setShowPasswordModal(false)
    setDownloadFile(null)
    setDownloadPassword("")
    setPasswordError("")
  }

  const semesterSlots = [
    "firstSemester",
    "secondSemester",
    "thirdSemester",
    "fourthSemester",
    "fifthSemester",
    "sixthSemester",
  ]

  const completedSemesters = semesters.filter(
    (semester) => semester.sgpa !== null
  ).length

  const revealClass = () =>
    `transition-all duration-700 ease-out ${
      isVisible
        ? "translate-y-0 opacity-100"
        : "translate-y-8 opacity-0"
    }`

  const cardClass =
    "group rounded-2xl border border-slate-200 bg-slate-50 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-green-50/40 hover:shadow-lg hover:shadow-green-900/5 active:scale-[0.99] sm:p-7"

  const buttonClass =
    "flex w-full items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 text-xs font-semibold text-green-700 transition-all duration-300 hover:border-green-600 hover:bg-green-600 hover:text-white active:scale-[0.97] sm:text-sm"

  return (
    <section
      ref={sectionRef}
      id="education"
      className="overflow-hidden border-t border-slate-200 bg-white px-5 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className={`mb-10 sm:mb-12 ${revealClass()}`}>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-green-600">
            Education
          </p>

          <h2 className="text-4xl font-medium tracking-tight text-black sm:text-5xl md:text-6xl">
            My <span className="font-semibold text-green-600">Education</span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
            My academic background, semester performance and educational journey.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        <div className="space-y-5 sm:space-y-6">

          {/* BCA */}
          <div className={`${cardClass} ${revealClass()}`}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-green-600">
                  Academic Journey
                </p>

                <h3 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                  Bachelor of Computer Applications (BCA)
                </h3>

                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                  I. K. Gujral Punjab Technical University (IKGPTU)
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Swami Vivekanand Faculty of Technology and Management, Ramnagar
                </p>
              </div>

              <div className="w-fit rounded-full border border-green-200 bg-green-50 px-4 py-2">
                <span className="text-xs font-semibold text-green-700">
                  2024 â€“ 27
                </span>
              </div>
            </div>

            <div className="my-6 h-px bg-slate-200" />

            {/* Semester Performance */}
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Semester Performance
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {semesterSlots.map((slot, index) => {
                  const semester =
                    semesterMap.get(slot) ||
                    fallbackSemesters.find(
                      (item) => item.slot === slot
                    )!

                  const hasSgpa = semester.sgpa !== null

                  const canDownload = Boolean(
                    semester.enabled &&
                      semester.available &&
                      semester.hasFile
                  )

                  return (
                    <div
                      key={slot}
                      style={{
                        transitionDelay: isVisible
                          ? `${index * 100}ms`
                          : "0ms",
                      }}
                      className={`rounded-xl border p-5 transition-all duration-700 ease-out hover:-translate-y-1 hover:shadow-md active:scale-[0.98] ${
                        isVisible
                          ? "translate-y-0 opacity-100"
                          : "translate-y-6 opacity-0"
                      } ${
                        canDownload
                          ? "border-green-100 bg-white hover:border-green-300 hover:shadow-green-900/5"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-slate-600">
                          {semester.name}
                        </p>

                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold sm:text-xs ${
                            canDownload
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-slate-200 bg-slate-100 text-slate-500"
                          }`}
                        >
                          {canDownload ? "Available" : "Pending"}
                        </span>
                      </div>

                      <p
                        className={`mt-4 text-xl font-semibold ${
                          hasSgpa ? "text-green-700" : "text-slate-400"
                        }`}
                      >
                        {hasSgpa
                          ? `SGPA: ${semester.sgpa!.toFixed(2)}`
                          : "SGPA: â€”"}
                      </p>

                      <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                        {canDownload
                          ? "Semester DMC available"
                          : "DMC not available"}
                      </p>

                      {canDownload ? (
                        <button
                          type="button"
                          onClick={() =>
                            void requestDownload(
                              semester.fileName,
                              `${semester.name} DMC`
                            )
                          }
                          className={`${buttonClass} mt-5`}
                        >
                          Download DMC
                          <span>â†“</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="mt-5 flex w-full cursor-not-allowed items-center justify-center rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-400 sm:text-sm"
                        >
                          DMC Not Available
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* CGPA */}
            <div className="mt-6 rounded-xl border border-green-200 bg-green-50/70 px-5 py-4 transition-all duration-300 hover:border-green-300 hover:bg-green-50">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-600 sm:text-sm">
                    Current Calculated CGPA
                  </p>

                  <p className="mt-1 text-2xl font-bold text-green-700">
                    {overallCgpa !== null
                      ? overallCgpa.toFixed(2)
                      : "â€”"}
                  </p>
                </div>

                <p className="text-xs leading-5 text-slate-500 sm:max-w-xs sm:text-right sm:text-sm">
                  Average of the semester SGPA values currently entered.
                </p>
              </div>
            </div>

            {isLoading && (
              <p className="mt-4 text-center text-xs text-slate-500">
                Updating semester informationâ€¦
              </p>
            )}
          </div>

          {/* Degree Certificate */}
          <div
            className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-6 transition-all duration-700 hover:-translate-y-1 hover:border-green-200 hover:shadow-lg hover:shadow-green-900/5 sm:p-7 ${revealClass()}`}
            style={{ transitionDelay: "100ms" }}
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-green-100/70 blur-3xl transition-transform duration-700 group-hover:scale-150" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-green-600">
                  Academic Achievement
                </p>

                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-700 transition-transform duration-300 group-hover:scale-110">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="25"
                      height="25"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 10v6M2 10l10-5 10 5-10 5-10-5Z" />
                      <path d="M6 12v5c3 3 9 3 12 0v-5" />
                    </svg>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                      Degree Certificate
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Bachelor of Computer Applications (BCA)
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-500">
                  Official degree certificate issued by I. K. Gujral Punjab Technical University.
                </p>
              </div>

              <div className="flex flex-col items-start gap-3 sm:items-end">
                <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600">
                  2027
                </span>

                <span
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    degreeAvailable
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
                >
                  {degreeLoading
                    ? "Checking..."
                    : degreeAvailable
                      ? "Available"
                      : "Pending"}
                </span>
              </div>
            </div>

            <div className="relative mt-6 border-t border-slate-200 pt-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Official Degree Document
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {degreeLoading
                      ? "Checking document availability..."
                      : degreeAvailable
                        ? "Your degree certificate is ready to download."
                        : "Degree certificate will be uploaded after completion of the final year."}
                  </p>
                </div>

                {degreeAvailable ? (
                  <button
                    type="button"
                    onClick={() =>
                      void requestDownload(
                        DEGREE_FILE,
                        "BCA Degree Certificate"
                      )
                    }
                    className={`${buttonClass} px-5 py-3 sm:w-auto`}
                  >
                    Download Degree Certificate
                    <span>â†“</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-400 sm:w-auto sm:text-sm"
                  >
                    Degree Certificate Pending
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Class XII */}
          <div
            className={`${cardClass} ${revealClass()}`}
            style={{ transitionDelay: "150ms" }}
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-green-600">
                  Senior Secondary
                </p>

                <h3 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                  Senior Secondary (Class XII)
                </h3>

                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                  Central Board of Secondary Education (CBSE)
                </p>

                <p className="mt-1 break-words text-xs leading-5 text-slate-500 sm:text-sm">
                  UNS HR SEC SCH SHANKARGANJ MAHURPUR JAUNPUR UP
                </p>
              </div>

              <div className="flex w-full flex-col items-start gap-3 sm:w-auto sm:items-end">
                <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600">
                  2023
                </span>

                <span className="text-sm font-semibold text-green-700">
                  Percentage: {class12Percentage !== null
                    ? `${class12Percentage.toFixed(2)}%`
                    : "â€”"}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    void requestDownload(
                      "12th-marksheet.pdf",
                      "Senior Secondary (Class XII) Marksheet"
                    )
                  }
                  className={buttonClass}
                >
                  Download Marksheet
                  <span>â†“</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void requestDownload(
                      "12th-Migration Certificate.pdf",
                      "Migration Certificate"
                    )
                  }
                  className={buttonClass}
                >
                  Download Migration Certificate
                  <span>â†“</span>
                </button>
              </div>
            </div>
          </div>

          {/* Class X */}
          <div
            className={`${cardClass} ${revealClass()}`}
            style={{ transitionDelay: "200ms" }}
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-green-600">
                  Secondary
                </p>

                <h3 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                  Secondary (Class X)
                </h3>

                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                  Central Board of Secondary Education (CBSE)
                </p>

                <p className="mt-1 break-words text-xs leading-5 text-slate-500 sm:text-sm">
                  UNS HR SEC SCH SHANKARGANJ MAHURPUR JAUNPUR UP
                </p>
              </div>

              <div className="flex w-full flex-col items-start gap-3 sm:w-auto sm:items-end">
                <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600">
                  2021
                </span>

                <span className="text-sm font-semibold text-green-700">
                  Percentage: {class10Percentage !== null
                    ? `${class10Percentage.toFixed(2)}%`
                    : "â€”"}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    void requestDownload(
                      "10th-marksheet.pdf",
                      "Secondary (Class X) Marksheet"
                    )
                  }
                  className={buttonClass}
                >
                  Download Marksheet
                  <span>â†“</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void requestDownload(
                      "10th-Migration Certificate.pdf",
                      "Secondary (Class X) Migration Certificate"
                    )
                  }
                  className={buttonClass}
                >
                  Download Migration Certificate
                  <span>â†“</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Highlight */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Current CGPA",
              value:
                overallCgpa !== null
                  ? overallCgpa.toFixed(2)
                  : "â€”",
            },
            {
              label: "Completed Semesters",
              value: `${completedSemesters} Semesters`,
            },
            {
              label: "Academic Focus",
              value: "Computer Applications",
            },
          ].map((item, index) => (
            <div
              key={item.label}
              style={{
                transitionDelay: `${index * 100}ms`,
              }}
              className={`rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 transition-all duration-700 hover:-translate-y-1 hover:border-green-200 hover:bg-green-50/60 hover:shadow-md ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-6 opacity-0"
              }`}
            >
              <p className="text-xs uppercase tracking-wider text-slate-500">
                {item.label}
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* PDF PASSWORD MODAL */}
      {showPasswordModal && downloadFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm animate-[educationFadeIn_0.25s_ease-out]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closePasswordModal()
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pdf-modal-title"
            className="w-full max-w-md animate-[educationModalIn_0.3s_ease-out] rounded-2xl border border-green-100 bg-white p-6 shadow-2xl shadow-green-950/20"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-600">
                  Protected Document
                </p>

                <h2
                  id="pdf-modal-title"
                  className="mt-2 text-xl font-semibold text-slate-900"
                >
                  Enter PDF password
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {downloadName}
                </p>
              </div>

              <button
                type="button"
                onClick={closePasswordModal}
                disabled={isDownloading}
                className="text-xl text-slate-400 transition hover:text-green-700 disabled:opacity-40"
                aria-label="Close"
              >
                Ã—
              </button>
            </div>

            <input
              type="password"
              value={downloadPassword}
              onChange={(event) => {
                setDownloadPassword(event.target.value)
                setPasswordError("")
              }}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !isDownloading &&
                  downloadPassword.trim()
                ) {
                  void downloadPdf(
                    downloadFile,
                    downloadName,
                    downloadPassword
                  )
                }
              }}
              autoFocus
              placeholder="Enter PDF password"
              aria-invalid={Boolean(passwordError)}
              aria-describedby={
                passwordError ? "pdf-password-error" : undefined
              }
              className={`mt-6 w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 ${
                passwordError
                  ? "border-red-400"
                  : "border-slate-200"
              }`}
            />

            {passwordError && (
              <div
                id="pdf-password-error"
                role="alert"
                aria-live="polite"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                <p className="font-semibold">
                  Password verification failed
                </p>

                <p className="mt-1 break-words">
                  {passwordError}
                </p>
              </div>
            )}

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={closePasswordModal}
                disabled={isDownloading}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-700 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDownloading || !downloadPassword.trim()}
                onClick={() =>
                  void downloadPdf(
                    downloadFile,
                    downloadName,
                    downloadPassword
                  )
                }
                className="flex-1 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDownloading ? "Downloading..." : "Download"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animation Styles */}
      <style>{`
        @keyframes educationFadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes educationModalIn {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          #education *,
          #education *::before,
          #education *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  )
}

export default Education

