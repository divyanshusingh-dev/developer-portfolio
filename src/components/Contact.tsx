
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  Copy,
  Check,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  BriefcaseBusiness,
  FileText,
  Download,
  Eye,
  RotateCcw,
  Send,
  X,
  ExternalLink,
  ShieldCheck,
  Globe,
  Loader2,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const API_BASE =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://developer-portfolio-8.onrender.com";

const EMAIL = "divyanshusingh2006r@gmail.com";
const PHONE = "+919473681245";
const WHATSAPP = "919473681245";
const MAX_MESSAGE_LENGTH = 1000;

type FormData = {
  name: string;
  email: string;
  phone: string;
  purpose: string;
  customPurpose: string;
  message: string;
};

const INITIAL_FORM: FormData = {
  name: "",
  email: "",
  phone: "",
  purpose: "",
  customPurpose: "",
  message: "",
};

const purposeOptions = [
  "Job Opportunity",
  "Internship Opportunity",
  "Freelance Project",
  "Website Development",
  "Graphic Design",
  "Collaboration",
  "General Inquiry",
  "Other",
];

type ResumeMode = "download" | "preview";

function Contact() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [submitStatus, setSubmitStatus] = useState<
    "success" | "error" | null
  >(null);

  const [submitMessage, setSubmitMessage] = useState("");
  const [copied, setCopied] = useState("");
  const [showResetModal, setShowResetModal] = useState(false);

  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [resumePassword, setResumePassword] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeMode, setResumeMode] = useState<ResumeMode>("download");
  const [isResumeProtected, setIsResumeProtected] = useState(true);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`;

  const whatsappLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "Hello Divyanshu! I would like to connect with you."
  )}`;

  // Scroll reveal animation
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  // Resume protection status
  useEffect(() => {
    const checkResumeStatus = async () => {
      try {
        const response = await fetch(
          `${API_BASE}/api/protected-pdf/status/resume.pdf`
        );

        if (!response.ok) return;

        const data = await response.json();

        setIsResumeProtected(
          data.requiresPassword ??
            data.protected ??
            data.isProtected ??
            true
        );
      } catch (error) {
        console.error("Resume status check failed:", error);
      }
    };

    checkResumeStatus();
  }, []);

  // Clean up PDF preview URL
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleInputChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitStatus(null);
    setSubmitMessage("");
  };

  const copyToClipboard = async (value: string, type: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);

      window.setTimeout(() => {
        setCopied("");
      }, 2000);
    } catch {
      setSubmitStatus("error");
      setSubmitMessage("Unable to copy. Please try again.");
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Please enter your name.";
    }

    if (!formData.email.trim()) {
      return "Please enter your email address.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      return "Please enter a valid email address.";
    }

    if (!formData.purpose) {
      return "Please select your inquiry purpose.";
    }

    if (
      formData.purpose === "Other" &&
      !formData.customPurpose.trim()
    ) {
      return "Please specify your purpose.";
    }

    if (!formData.message.trim()) {
      return "Please enter your message.";
    }

    if (formData.message.length > MAX_MESSAGE_LENGTH) {
      return `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`;
    }

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    const validationError = validateForm();

    if (validationError) {
      setSubmitStatus("error");
      setSubmitMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);
    setSubmitMessage("");

    try {
      const payload = {
        ...formData,
        purpose:
          formData.purpose === "Other"
            ? formData.customPurpose.trim()
            : formData.purpose,
      };

      const response = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Unable to send your message."
        );
      }

      setSubmitStatus("success");
      setSubmitMessage(
        data.message || "Your message has been sent successfully!"
      );

      setFormData(INITIAL_FORM);
    } catch (error) {
      setSubmitStatus("error");
      setSubmitMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmReset = () => {
    setFormData(INITIAL_FORM);
    setSubmitStatus(null);
    setSubmitMessage("");
    setShowResetModal(false);
  };

  const openResumeModal = (mode: ResumeMode) => {
    setResumeMode(mode);
    setResumePassword("");
    setResumeError("");
    setIsResumeModalOpen(true);
  };

  const closeResumeModal = () => {
    if (resumeLoading) return;

    setIsResumeModalOpen(false);
    setResumePassword("");
    setResumeError("");
  };

  const closeResumePreview = () => {
    setIsPreviewOpen(false);

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreviewUrl("");
  };

  const processResume = async (password = "") => {
    if (resumeLoading) return;

    setResumeLoading(true);
    setResumeError("");

    try {
      const response = await fetch(`${API_BASE}/api/protected-pdf`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: "resume.pdf",
          password,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
          data.message ||
            data.error ||
            (response.status === 401
              ? "Incorrect password. Please try again."
              : "Unable to access the resume.")
        );
      }

      const blob = await response.blob();

      if (blob.type && !blob.type.toLowerCase().includes("pdf")) {
        throw new Error("The server did not return a valid PDF file.");
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }

      const objectUrl = URL.createObjectURL(blob);

      if (resumeMode === "preview") {
        previewUrlRef.current = objectUrl;
        setPreviewUrl(objectUrl);
        setIsPreviewOpen(true);
      } else {
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = "Divyanshu-Singh-Resume.pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(objectUrl);
      }

      setIsResumeModalOpen(false);
      setResumePassword("");
      setResumeError("");
    } catch (error) {
      setResumeError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setResumeLoading(false);
    }
  };

  const handleResumeSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isResumeProtected && !resumePassword.trim()) {
      setResumeError("Please enter the resume password.");
      return;
    }

    await processResume(resumePassword);
  };

  const handleResumeAction = (mode: ResumeMode) => {
    if (isResumeProtected) {
      openResumeModal(mode);
    } else {
      setResumeMode(mode);
      setResumePassword("");
      void processResume("");
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative isolate min-h-screen overflow-hidden bg-white px-5 py-24 selection:bg-green-100 selection:text-green-900 sm:px-6 lg:py-28"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-48 top-20 -z-10 h-96 w-96 rounded-full bg-green-50 blur-[130px]" />
      <div className="pointer-events-none absolute -right-48 bottom-0 -z-10 h-96 w-96 rounded-full bg-green-500/[0.06] blur-[130px]" />

      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div
          className={`mb-14 max-w-3xl transition-all duration-700 ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-8 opacity-0"
          }`}
        >
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-green-200 bg-green-50 px-4 py-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-600 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-600" />
            </span>

            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-green-700">
              Let's Connect
            </span>
          </div>

          <h1 className="font-sans text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-slate-900 sm:text-5xl md:text-6xl">
            Get in <span className="text-green-600">Touch.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-500 sm:text-base">
            Have a project in mind, a professional opportunity, or simply
            want to connect? Feel free to reach out. Let's create something
            meaningful together.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">
              <BriefcaseBusiness size={15} />
              Professional Collaboration
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">
              <CheckCircle2 size={15} />
              Open to Opportunities
            </span>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid items-start gap-8 lg:grid-cols-[280px_1fr]">
          {/* Sidebar */}
          <aside
            className={`transition-all duration-700 delay-150 ${
              isVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            }`}
          >
            <div className="space-y-5 lg:sticky lg:top-28">
              {/* Quick Navigation */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-600">
                    <MessageCircle size={20} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      Quick Navigation
                    </h3>
                    <p className="text-[10px] text-slate-500">
                      Explore contact options
                    </p>
                  </div>
                </div>

                <div className="mb-5 h-px bg-slate-200" />

                <nav className="space-y-1">
                  {[
                    ["01", "Contact Information", "#contact-information"],
                    ["02", "Social Profiles", "#social-links"],
                    ["03", "Resume & Profile", "#resume"],
                    ["04", "Send a Message", "#contact-form"],
                  ].map(([number, label, href]) => (
                    <a
                      key={number}
                      href={href}
                      className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-300 hover:bg-green-50"
                    >
                      <span className="text-[10px] font-bold text-green-600">
                        {number}
                      </span>
                      <span className="text-xs font-medium text-slate-600 transition-colors group-hover:text-green-700">
                        {label}
                      </span>
                    </a>
                  ))}
                </nav>

                <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4">
                  <p className="text-xs font-semibold text-green-800">
                    Available for Opportunities
                  </p>
                  <p className="mt-2 text-[11px] leading-6 text-green-700/80">
                    Open to professional connections, collaborations,
                    projects, and new opportunities.
                  </p>
                </div>
              </div>

              {/* Email Card */}
              <article
                id="contact-information"
                className="group relative scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-700 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-[0_15px_40px_rgba(34,197,94,0.07)] sm:p-6"
              >
                <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-green-500 transition-transform duration-500 group-hover:scale-y-100" />

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-700 transition-all duration-300 group-hover:border-green-400 group-hover:bg-green-600 group-hover:text-white">
                    <Mail size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Email Address
                    </h3>
                    <p className="mt-1 break-all text-xs text-slate-500">
                      {EMAIL}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copyToClipboard(EMAIL, "email")}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-600 transition-all duration-300 hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                >
                  {copied === "email" ? <Check size={15} /> : <Copy size={15} />}
                  {copied === "email" ? "Copied" : "Copy Email"}
                </button>
              </article>

              {/* Phone Card */}
              <article className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-700 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-[0_15px_40px_rgba(34,197,94,0.07)] sm:p-6">
                <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-green-500 transition-transform duration-500 group-hover:scale-y-100" />

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-700 transition-all duration-300 group-hover:border-green-400 group-hover:bg-green-600 group-hover:text-white">
                    <Phone size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Phone Number
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">{PHONE}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copyToClipboard(PHONE, "phone")}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-600 transition-all duration-300 hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                >
                  {copied === "phone" ? <Check size={15} /> : <Copy size={15} />}
                  {copied === "phone" ? "Copied" : "Copy Number"}
                </button>
              </article>

              {/* Location Card */}
              <article className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-700 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-[0_15px_40px_rgba(34,197,94,0.07)] sm:p-6">
                <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-green-500 transition-transform duration-500 group-hover:scale-y-100" />

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-700 transition-all duration-300 group-hover:border-green-400 group-hover:bg-green-600 group-hover:text-white">
                    <MapPin size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Location
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Jaunpur, Uttar Pradesh, India
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </aside>

          {/* Main Content */}
          <div className="space-y-4">
            {/* Social Profiles */}
            <article
              id="social-links"
              style={{ transitionDelay: "100ms" }}
              className={`group relative scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-700 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-[0_15px_40px_rgba(34,197,94,0.07)] sm:p-8 ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-6 opacity-0"
              }`}
            >
              <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-green-500 transition-transform duration-500 group-hover:scale-y-100" />

              <div className="flex items-start gap-4 sm:gap-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-[11px] font-bold text-green-700 transition-all duration-300 group-hover:border-green-400 group-hover:bg-green-600 group-hover:text-white">
                  01
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-green-700 sm:text-lg">
                    Connect With Me
                  </h2>

                  <p className="mt-2 text-xs leading-7 text-slate-500 sm:text-sm">
                    Follow my professional journey, explore my projects,
                    and connect with me through these platforms.
                  </p>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <a
                      href="https://linkedin.com/in/divyanshusingh077"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                    >
                      <span className="flex h-[17px] w-[17px] items-center justify-center rounded-[3px] bg-current text-[11px] font-black leading-none text-white">
                        <span className="text-green-700 group-hover:text-green-600">in</span>
                      </span>
                      LinkedIn
                      <ExternalLink size={12} />
                    </a>

                    <a
                      href="https://github.com/divyanshusingh-dev"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                    >
                      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-current text-[8px] font-black">
                        GH
                      </span>
                      GitHub
                      <ExternalLink size={12} />
                    </a>

                    <a
                      href="https://x.com/divyanshuxsingh"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                    >
                      <Globe size={17} />
                      Follow on X
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            </article>

            {/* Resume Card */}
            <article
              id="resume"
              style={{ transitionDelay: "170ms" }}
              className={`group relative scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-700 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-[0_15px_40px_rgba(34,197,94,0.07)] sm:p-8 ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-6 opacity-0"
              }`}
            >
              <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-green-500 transition-transform duration-500 group-hover:scale-y-100" />

              <div className="flex items-start gap-4 sm:gap-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-[11px] font-bold text-green-700 transition-all duration-300 group-hover:border-green-400 group-hover:bg-green-600 group-hover:text-white">
                  02
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-green-700 sm:text-lg">
                      My Resume
                    </h2>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-[10px] font-semibold text-green-700">
                      <ShieldCheck size={12} />
                      Protected Document
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-7 text-slate-500 sm:text-sm">
                    Explore my professional background, technical skills,
                    projects, experience, and qualifications through my
                    latest resume.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleResumeAction("preview")}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-green-200 bg-green-50 px-5 py-3 text-xs font-semibold text-green-700 transition-all duration-300 hover:-translate-y-1 hover:border-green-400 hover:bg-green-100"
                    >
                      <Eye size={16} />
                      Preview Resume
                    </button>

                    <button
                      type="button"
                      onClick={() => handleResumeAction("download")}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-3 text-xs font-semibold text-white shadow-lg shadow-green-600/15 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-green-600/25"
                    >
                      <Download size={16} />
                      Download Resume
                    </button>
                  </div>
                </div>
              </div>
            </article>

            {/* Contact Form */}
            <article
              id="contact-form"
              style={{ transitionDelay: "240ms" }}
              className={`group relative scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-700 hover:border-green-200 hover:shadow-[0_15px_40px_rgba(34,197,94,0.07)] sm:p-8 ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-6 opacity-0"
              }`}
            >
              <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-green-500 transition-transform duration-500 group-hover:scale-y-100" />

              <div className="flex items-start gap-4 sm:gap-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-[11px] font-bold text-green-700 transition-all duration-300 group-hover:border-green-400 group-hover:bg-green-600 group-hover:text-white">
                  03
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-7">
                    <div className="flex items-center gap-3">
                      <BriefcaseBusiness size={20} className="text-green-600" />
                      <h2 className="text-base font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-green-700 sm:text-lg">
                        Send Me a Message
                      </h2>
                    </div>

                    <p className="mt-3 text-xs leading-7 text-slate-500 sm:text-sm">
                      Share your inquiry, project details, or professional
                      opportunity. I'll get back to you as soon as possible.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
                        >
                          Full Name <span className="text-green-600">*</span>
                        </label>

                        <input
                          id="contact-name"
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Enter your name"
                          maxLength={100}
                          required
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
                        >
                          Email Address <span className="text-green-600">*</span>
                        </label>

                        <input
                          id="contact-email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="your@email.com"
                          maxLength={150}
                          required
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
                      >
                        Phone Number
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          (Optional)
                        </span>
                      </label>

                      <input
                        id="contact-phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Enter your phone number"
                        maxLength={20}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-purpose"
                        className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
                      >
                        Inquiry Purpose <span className="text-green-600">*</span>
                      </label>

                      <select
                        id="contact-purpose"
                        name="purpose"
                        value={formData.purpose}
                        onChange={handleInputChange}
                        required
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition-all duration-300 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"
                      >
                        <option value="">Select your purpose</option>
                        {purposeOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    {formData.purpose === "Other" && (
                      <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                        <label
                          htmlFor="custom-purpose"
                          className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
                        >
                          Specify Your Purpose{" "}
                          <span className="text-green-600">*</span>
                        </label>

                        <input
                          id="custom-purpose"
                          type="text"
                          name="customPurpose"
                          value={formData.customPurpose}
                          onChange={handleInputChange}
                          placeholder="Enter your purpose"
                          maxLength={100}
                          required
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"
                        />
                      </div>
                    )}

                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-semibold text-slate-700 sm:text-sm"
                        >
                          Your Message <span className="text-green-600">*</span>
                        </label>

                        <span
                          className={`text-xs font-medium ${
                            formData.message.length >= MAX_MESSAGE_LENGTH
                              ? "text-red-500"
                              : "text-slate-400"
                          }`}
                        >
                          {formData.message.length}/{MAX_MESSAGE_LENGTH}
                        </span>
                      </div>

                      <textarea
                        id="contact-message"
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Tell me about your project, opportunity, or inquiry..."
                        rows={6}
                        maxLength={MAX_MESSAGE_LENGTH}
                        required
                        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-6 text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"
                      />
                    </div>

                    {submitStatus && (
                      <div
                        role="status"
                        className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                          submitStatus === "success"
                            ? "border-green-200 bg-green-50 text-green-800"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        {submitStatus === "success" ? (
                          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                        ) : (
                          <AlertCircle size={19} className="mt-0.5 shrink-0" />
                        )}
                        <p>{submitMessage}</p>
                      </div>
                    )}

                    <div className="grid gap-3 pt-2 sm:grid-cols-[1fr_auto]">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="group flex items-center justify-center gap-3 rounded-full bg-green-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-green-600/15 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-green-600/25 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 size={19} className="animate-spin" />
                            Sending Message...
                          </>
                        ) : (
                          <>
                            <Send
                              size={18}
                              className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                            Send Message
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowResetModal(true)}
                        disabled={isSubmitting}
                        className="flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-600 transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-green-50 hover:text-green-700 disabled:opacity-50"
                      >
                        <RotateCcw size={17} />
                        Reset
                      </button>
                    </div>

                    <p className="text-center text-xs leading-5 text-slate-400">
                      Your information will only be used to respond to your
                      inquiry.
                    </p>
                  </form>
                </div>
              </div>
            </article>

            {/* Direct Communication CTA */}
            <div
              style={{ transitionDelay: "350ms" }}
              className={`relative mt-8 overflow-hidden rounded-3xl border border-green-200 bg-green-50 p-7 transition-all duration-700 sm:p-9 ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-6 opacity-0"
              }`}
            >
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-green-200/40 blur-[70px]" />

              <div className="relative z-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-green-200 bg-white text-green-600">
                  <Mail size={24} />
                </div>

                <h3 className="mt-5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                  Prefer Direct Communication?
                </h3>

                <p className="mt-3 max-w-xl text-xs leading-7 text-slate-600 sm:text-sm">
                  You can also reach out directly through email or WhatsApp.
                  I'm happy to discuss your ideas, projects, and
                  professional opportunities.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={gmailLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-green-600/15 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-green-600/25"
                  >
                    <Mail size={16} />
                    Email Me
                    <ExternalLink size={13} />
                  </a>

                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-6 py-3 text-xs font-semibold text-green-700 transition-all duration-300 hover:-translate-y-1 hover:border-green-400 hover:bg-green-100"
                  >
                    <MessageCircle size={16} />
                    WhatsApp
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom Footer Note */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row">
              <p className="text-[11px] text-slate-400">
                © 2026 All rights reserved.
              </p>

              <div className="flex items-center gap-5">
                <a
                  href="/privacy-policy"
                  className="text-[11px] font-medium text-slate-500 transition-colors hover:text-green-600"
                >
                  Privacy Policy
                </a>

                <a
                  href="/terms-of-use"
                  className="text-[11px] font-medium text-slate-500 transition-colors hover:text-green-600"
                >
                  Terms of Use
                </a>

                <a
                  href="/copyright"
                  className="text-[11px] font-medium text-slate-500 transition-colors hover:text-green-600"
                >
                  Copyright
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setShowResetModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            className="w-full max-w-md animate-in zoom-in-95 duration-200 rounded-3xl border border-green-200 bg-white p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
              <RotateCcw size={25} />
            </div>

            <h3
              id="reset-title"
              className="text-xl font-semibold text-slate-900"
            >
              Reset Contact Form?
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Are you sure you want to clear all the information entered
              in this form?
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="flex-1 rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition-all duration-300 hover:border-green-200 hover:bg-green-50 hover:text-green-700"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmReset}
                className="flex-1 rounded-full bg-green-600 px-4 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-700"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resume Password Modal */}
      {isResumeModalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md"
          onClick={closeResumeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            className="relative w-full max-w-md animate-in zoom-in-95 duration-200 rounded-3xl border border-green-200 bg-white p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeResumeModal}
              disabled={resumeLoading}
              aria-label="Close password dialog"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-all duration-300 hover:bg-green-50 hover:text-green-700"
            >
              <X size={20} />
            </button>

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-200 bg-green-50 text-green-700">
              <LockKeyhole size={26} />
            </div>

            <h3
              id="resume-modal-title"
              className="text-xl font-semibold text-slate-900"
            >
              Protected Resume
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Enter the authorized password to{" "}
              {resumeMode === "preview" ? "preview" : "download"} the
              resume.
            </p>

            <form onSubmit={handleResumeSubmit} className="mt-6">
              <label
                htmlFor="resume-password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Resume Password
              </label>

              <input
                id="resume-password"
                type="password"
                value={resumePassword}
                onChange={(event) => {
                  setResumePassword(event.target.value);
                  setResumeError("");
                }}
                placeholder="Enter password"
                autoComplete="current-password"
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition-all duration-300 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100"
              />

              {resumeError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{resumeError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={resumeLoading}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resumeLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {resumeMode === "preview" ? (
                      <Eye size={18} />
                    ) : (
                      <Download size={18} />
                    )}
                    {resumeMode === "preview"
                      ? "Unlock & Preview"
                      : "Unlock & Download"}
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} className="text-green-600" />
              Secure document access
            </div>
          </div>
        </div>
      )}

      {/* Resume PDF Preview */}
      {isPreviewOpen && previewUrl && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6">
          <div className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-green-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-700">
                  <FileText size={21} />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                    Resume Preview
                  </h3>
                  <p className="text-xs text-slate-500">
                    Divyanshu Singh · PDF Document
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={previewUrl}
                  download="Divyanshu-Singh-Resume.pdf"
                  className="flex h-10 items-center gap-2 rounded-full bg-green-600 px-3 text-xs font-semibold text-white transition-all duration-300 hover:bg-green-700 sm:px-4 sm:text-sm"
                >
                  <Download size={16} />
                  <span className="hidden sm:inline">Download</span>
                </a>

                <button
                  type="button"
                  onClick={closeResumePreview}
                  aria-label="Close preview"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-all duration-300 hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 bg-slate-100">
              <iframe
                src={previewUrl}
                title="Resume PDF Preview"
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Contact;
