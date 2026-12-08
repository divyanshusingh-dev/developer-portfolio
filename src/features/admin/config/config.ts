export const API_BASE =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000"
    : "https://developer-portfolio-8.onrender.com"

// Read API responses safely. If the server/proxy returns an HTML error page,
// show a useful message instead of the confusing "Unexpected token '<'" error.
export const PDF_OPTIONS = [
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

export const SEMESTER_SLOTS = new Set([
  "firstSemester",
  "secondSemester",
  "thirdSemester",
  "fourthSemester",
  "fifthSemester",
  "sixthSemester",
])

export const SCHOOL_MARKSHEET_SLOTS = new Set([
  "classX",
  "classXII",
])


