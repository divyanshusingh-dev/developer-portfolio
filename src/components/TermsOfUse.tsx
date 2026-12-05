
import { useEffect, useRef, useState } from "react";

function TermsOfUse() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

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

  const sections = [
    {
      number: "01",
      title: "Acceptance of Terms",
      content:
        "By accessing and using this website, you acknowledge that you have read, understood, and agreed to comply with these Terms of Use. If you do not agree with any part of these terms, please discontinue using this website.",
    },
    {
      number: "02",
      title: "Website Purpose",
      content:
        "This website serves as a personal portfolio to showcase professional experience, technical skills, creative projects, certifications, and other relevant work. The information is provided for general informational and professional purposes.",
    },
    {
      number: "03",
      title: "Intellectual Property",
      content:
        "Unless otherwise stated, the original content, design elements, graphics, text, branding, and other materials available on this website belong to the website owner. Unauthorized copying, reproduction, modification, or redistribution of original content is not permitted without prior written permission.",
    },
    {
      number: "04",
      title: "Permitted Use",
      content:
        "You agree to use this website responsibly and only for lawful purposes. You must not attempt to damage, disrupt, gain unauthorized access to, or interfere with the website, its services, or its underlying systems.",
    },
    {
      number: "05",
      title: "Projects and Information",
      content:
        "Project descriptions, portfolio materials, skills, and professional information are presented to demonstrate experience and capabilities. While reasonable efforts are made to keep information accurate and updated, no guarantee is made that all information will always be complete, current, or error-free.",
    },
    {
      number: "06",
      title: "External Links",
      content:
        "This website may contain links to third-party websites, platforms, or services for additional information and convenience. These external websites operate independently, and the website owner is not responsible for their content, availability, privacy practices, or policies.",
    },
    {
      number: "07",
      title: "Privacy and Communication",
      content:
        "Any information voluntarily submitted through contact forms or communication channels may be used to respond to your enquiries. Please refer to the Privacy Policy for further information about how personal information is handled.",
    },
    {
      number: "08",
      title: "Limitation of Liability",
      content:
        "This website is provided on an 'as is' and 'as available' basis. To the extent permitted by applicable law, the website owner shall not be liable for any direct or indirect loss resulting from the use of, or inability to access, this website.",
    },
    {
      number: "09",
      title: "Changes to These Terms",
      content:
        "These Terms of Use may be updated or modified from time to time to reflect changes in website functionality, content, or applicable requirements. Any revised version will be published on this page with an updated effective date where appropriate.",
    },
    {
      number: "10",
      title: "Contact Information",
      content:
        "If you have any questions, concerns, or requests regarding these Terms of Use, you may contact the website owner through the contact section available on this portfolio website.",
    },
  ];

  return (
    <section
      ref={sectionRef}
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
          {/* Label */}
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-green-200 bg-green-50 px-4 py-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-600 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-600" />
            </span>

            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-green-700">
              Website Guidelines
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-sans text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-slate-900 sm:text-5xl md:text-6xl">
            Terms of <span className="text-green-600">Use.</span>
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-500 sm:text-base">
            Please review the terms and conditions that govern your access to
            and use of this portfolio website. These guidelines help maintain
            a transparent and respectful digital experience.
          </p>

          {/* Effective Date */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="17" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              Terms & Conditions
            </span>

            <span className="text-xs text-slate-400">
              Last updated: December 2026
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
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-600">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6M8 13h8M8 17h8M8 9h2" />
                  </svg>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Quick Navigation
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Explore the sections
                  </p>
                </div>
              </div>

              <div className="mb-5 h-px bg-slate-200" />

              <nav className="space-y-1">
                {sections.map((item) => (
                  <a
                    key={item.number}
                    href={`#terms-${item.number}`}
                    className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-300 hover:bg-green-50"
                  >
                    <span className="text-[10px] font-bold text-green-600">
                      {item.number}
                    </span>

                    <span className="text-xs font-medium text-slate-600 transition-colors group-hover:text-green-700">
                      {item.title}
                    </span>
                  </a>
                ))}
              </nav>

              <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4">
                <p className="text-xs font-semibold text-green-800">
                  Important Notice
                </p>

                <p className="mt-2 text-[11px] leading-6 text-green-700/80">
                  By continuing to use this website, you agree to follow these
                  guidelines.
                </p>
              </div>
            </div>
          </aside>

          {/* Terms Content */}
          <div className="space-y-4">
            {sections.map((item, index) => (
              <article
                key={item.number}
                id={`terms-${item.number}`}
                style={{
                  transitionDelay: `${index * 70}ms`,
                }}
                className={`group relative scroll-mt-28 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-700 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-[0_15px_40px_rgba(34,197,94,0.07)] sm:p-8 ${
                  isVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-6 opacity-0"
                }`}
              >
                {/* Top Accent */}
                <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-green-500 transition-transform duration-500 group-hover:scale-y-100" />

                <div className="flex items-start gap-4 sm:gap-5">
                  {/* Number */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-[11px] font-bold text-green-700 transition-all duration-300 group-hover:border-green-400 group-hover:bg-green-600 group-hover:text-white">
                    {item.number}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-green-700 sm:text-lg">
                      {item.title}
                    </h2>

                    <p className="mt-3 text-xs leading-7 text-slate-500 sm:text-sm sm:leading-8">
                      {item.content}
                    </p>
                  </div>
                </div>
              </article>
            ))}

            {/* Bottom Contact Card */}
            <div
              className={`relative mt-8 overflow-hidden rounded-3xl border border-green-200 bg-green-50 p-7 transition-all duration-700 delay-500 sm:p-9 ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-6 opacity-0"
              }`}
            >
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-green-200/40 blur-[70px]" />

              <div className="relative z-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-green-200 bg-white text-green-600">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
                  </svg>
                </div>

                <h3 className="mt-5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                  Have Questions About These Terms?
                </h3>

                <p className="mt-3 max-w-xl text-xs leading-7 text-slate-600 sm:text-sm">
                  If you need clarification regarding any part of these terms,
                  feel free to reach out through the contact section of this
                  website.
                </p>

                <a
                  href="/#contact"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-green-600/15 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-green-600/25"
                >
                  Get in Touch

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </a>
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
    </section>
  );
}

export default TermsOfUse;
