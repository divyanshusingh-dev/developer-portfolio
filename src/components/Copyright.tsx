
import { useEffect, useRef, useState } from "react";

function Copyright() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(section);
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  const sections = [
    {
      number: "01",
      title: "Copyright Ownership",
      description:
        "All original content published on this website, including text, graphics, visual elements, layouts, designs, code, and other creative materials, is protected by applicable copyright and intellectual property laws.",
      points: [
        "Original website design and visual elements.",
        "Written content, descriptions, and documentation.",
        "Custom graphics, illustrations, and creative assets.",
        "Original source code and website components.",
      ],
    },
    {
      number: "02",
      title: "Permitted Use",
      description:
        "You may access and view this website for personal, educational, and informational purposes. Responsible use of the publicly available content is permitted, provided that ownership rights are respected.",
      points: [
        "Browse the website for personal reference.",
        "View publicly available portfolio projects.",
        "Share website links with proper attribution.",
        "Use publicly available information for learning purposes.",
      ],
    },
    {
      number: "03",
      title: "Restrictions on Use",
      description:
        "You must not reproduce, redistribute, modify, republish, or commercially exploit protected website materials without obtaining prior written permission from the copyright owner.",
      points: [
        "Copying or republishing original content without permission.",
        "Using designs, graphics, or images as your own work.",
        "Redistributing source code for unauthorized purposes.",
        "Removing copyright notices or ownership information.",
      ],
    },
    {
      number: "04",
      title: "Third-Party Content",
      description:
        "Certain logos, trademarks, libraries, technologies, and other materials displayed or referenced on this website may belong to their respective owners. Their appearance does not imply ownership or endorsement.",
      points: [
        "Third-party trademarks remain the property of their owners.",
        "External resources are subject to their respective licenses.",
        "Third-party brand names are used for identification purposes.",
      ],
    },
    {
      number: "05",
      title: "Copyright Infringement",
      description:
        "If you believe that any material available on this website infringes your copyright or intellectual property rights, you may contact us with relevant details so the matter can be reviewed.",
      points: [
        "Identify the copyrighted material in question.",
        "Provide the relevant website URL or location.",
        "Explain your ownership or authorization.",
        "Include your contact information for further communication.",
      ],
    },
    {
      number: "06",
      title: "Policy Updates",
      description:
        "This Copyright Notice may be updated periodically to reflect changes in website content, legal requirements, or intellectual property practices. Any revisions will be published on this page.",
      points: [
        "Updates may be made without prior individual notification.",
        "The latest version will be available on this page.",
        "Continued use of the website indicates acceptance of the updated notice.",
      ],
    },
  ];

  const quickLinks = [
    "Copyright Ownership",
    "Permitted Use",
    "Restrictions on Use",
    "Third-Party Content",
    "Copyright Infringement",
    "Policy Updates",
  ];

  const scrollToSection = (index: number) => {
    document
      .getElementById(`copyright-section-${index}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden bg-white px-4 py-20 text-slate-900 selection:bg-green-100 selection:text-green-900 sm:px-6 lg:px-8"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-green-100/50 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-[35%] h-96 w-96 rounded-full bg-emerald-100/40 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-green-50 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <div
          className={`mx-auto mb-16 max-w-4xl text-center transition-all duration-1000 ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-600" />
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-800">
              Intellectual Property Protection
            </span>
          </div>

          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl md:text-6xl">
            Copyright{" "}
            <span className="text-green-600">Notice.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Protecting original creativity, digital assets, intellectual
            property, and the work behind this website. Please review the
            following copyright guidelines before using any website content.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-semibold text-green-800">
              © {new Date().getFullYear()} All Rights Reserved
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600">
              Last Updated: December 2026
            </span>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid items-start gap-8 lg:grid-cols-[280px_1fr]">
          {/* Sidebar */}
          <aside
            className={`lg:sticky lg:top-28 transition-all duration-1000 delay-200 ${
              isVisible
                ? "translate-x-0 opacity-100"
                : "-translate-x-8 opacity-0"
            }`}
          >
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_10px_40px_rgba(15,23,42,0.04)]">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                  >
                    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">Quick Navigation</h2>
                  <p className="text-xs text-slate-500">Explore this notice</p>
                </div>
              </div>

              <nav className="space-y-1.5">
                {quickLinks.map((link, index) => (
                  <button
                    key={link}
                    onClick={() => scrollToSection(index)}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-600 transition-all duration-300 hover:bg-green-50 hover:text-green-700"
                  >
                    <span className="text-xs font-bold text-slate-400 transition-colors group-hover:text-green-600">
                      0{index + 1}
                    </span>
                    <span>{link}</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="ml-auto h-4 w-4 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"
                    >
                      <path d="M5 12h14m-7-7 7 7-7 7" />
                    </svg>
                  </button>
                ))}
              </nav>

              <div className="mt-6 rounded-2xl border border-green-100 bg-green-50/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-green-800">
                  Important
                </p>
                <p className="mt-2 text-xs leading-6 text-slate-600">
                  Unauthorized reproduction or distribution of protected
                  content is not permitted.
                </p>
              </div>
            </div>
          </aside>

          {/* Content Cards */}
          <div className="space-y-5">
            {sections.map((item, index) => (
              <article
                id={`copyright-section-${index}`}
                key={item.number}
                style={{ transitionDelay: `${index * 100}ms` }}
                className={`group relative scroll-mt-28 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.035)] transition-all duration-700 hover:-translate-y-1 hover:border-green-200 hover:shadow-[0_15px_40px_rgba(22,163,74,0.08)] sm:p-8 ${
                  isVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-10 opacity-0"
                }`}
              >
                <div className="absolute left-0 top-0 h-full w-1 origin-top scale-y-0 bg-green-500 transition-transform duration-500 group-hover:scale-y-100" />

                <div className="flex items-start gap-4 sm:gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-sm font-bold text-green-700 transition-all duration-300 group-hover:bg-green-600 group-hover:text-white">
                    {item.number}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-green-700 sm:text-2xl">
                      {item.title}
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                      {item.description}
                    </p>

                    <ul className="mt-5 space-y-3">
                      {item.points.map((point, pointIndex) => (
                        <li
                          key={pointIndex}
                          className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                        >
                          <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              className="h-3 w-3"
                            >
                              <path d="m5 12 4 4L19 6" />
                            </svg>
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Contact Card */}
        <div
          className={`mt-12 overflow-hidden rounded-3xl border border-green-200 bg-green-50/70 p-7 shadow-[0_10px_40px_rgba(22,163,74,0.06)] transition-all duration-1000 sm:p-10 ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          <div className="flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-7 w-7"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  Have a Copyright Concern?
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-7 text-slate-600">
                  For permissions, copyright questions, or intellectual
                  property concerns, feel free to get in touch.
                </p>
              </div>
            </div>

            <a
              href="mailto:divyanshusingh2006r@gmail.com?subject=Copyright%20Inquiry"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-green-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-green-600/30"
            >
              Contact Us
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
              >
                <path d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-10 border-t border-slate-200 pt-7 text-center">
          <p className="text-xs leading-6 text-slate-500 sm:text-sm">
            © {new Date().getFullYear()} Divyanshu Singh. All rights reserved.
            All original content and creative materials are protected by
            applicable intellectual property laws.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-slate-500">
            <a
              href="/privacy-policy"
              className="transition-colors hover:text-green-600"
            >
              Privacy Policy
            </a>
            <span className="h-1 w-1 rounded-full bg-green-500" />
            <a
              href="/terms-of-use"
              className="transition-colors hover:text-green-600"
            >
              Terms of Use
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Copyright;
