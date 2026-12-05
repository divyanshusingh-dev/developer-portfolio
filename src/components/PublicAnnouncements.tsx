
import { useEffect, useRef, useState } from "react";

type Announcement = {
  _id?: string;
  id?: string;
  title: string;
  message: string;
  priority: "normal" | "important" | "urgent";
  createdAt: string;
  expiresAt?: string | null;
  attachment?: {
    fileName?: string;
    mimeType?: string;
    sizeBytes?: number;
    dataUrl?: string;
  } | null;
};

const API_BASE =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000"
    : "https://developer-portfolio-8.onrender.com";

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function PublicAnnouncements() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;

    fetch(`${API_BASE}/api/announcements`, {
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        const text = await response.text();

        let data: { announcements?: Announcement[] };

        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          throw new Error("Invalid announcement API response");
        }

        if (!response.ok) {
          throw new Error("Unable to load announcements");
        }

        return Array.isArray(data.announcements)
          ? data.announcements
          : [];
      })
      .then((announcements) => {
        if (active) setItems(announcements);
      })
      .catch((error) =>
        console.error("Public announcements could not load:", error)
      )
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const elements =
      section.querySelectorAll<HTMLElement>("[data-announcement-reveal]");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      reducedMotion ||
      !("IntersectionObserver" in window)
    ) {
      elements.forEach((element) => {
        element.classList.add("announcement-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const element = entry.target as HTMLElement;
            element.classList.add("announcement-visible");
            observer.unobserve(element);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [items]);

  if (loading || items.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-label="Latest announcements"
      className="announcements-premium relative isolate mx-auto w-full max-w-7xl overflow-hidden px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      {/* Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="announcement-orb absolute -left-32 top-0 h-64 w-64 rounded-full bg-green-100/70 blur-[110px]" />

        <div className="announcement-orb announcement-orb-two absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-green-500/[0.07] blur-[120px]" />

        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-green-500/20 to-transparent" />
      </div>

      {/* Section Heading */}
      <div
        data-announcement-reveal
        className="announcement-reveal mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
      >
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-green-600" />

            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-green-700">
              Updates & Notifications
            </p>
          </div>

          <h2 className="text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-green-600 sm:text-5xl md:text-6xl">
            <span className="text-black">Latest</span> Announcements.
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
            Stay informed with the latest updates, important notices and
            announcements.
          </p>
        </div>

        <div className="flex items-center gap-3 sm:pb-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-lg text-green-700">
            ✦
          </span>

          <div>
            <p className="font-mono text-xs font-semibold text-slate-900">
              {String(items.length).padStart(2, "0")} Updates
            </p>

            <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">
              Available notices
            </p>
          </div>
        </div>
      </div>

      {/* Announcement Cards */}
      <div className="grid items-stretch gap-5 md:grid-cols-2">
        {items.map((item, index) => {
          const id =
            item.id ||
            item._id ||
            `${item.title}-${item.createdAt}`;

          const priority = item.priority || "normal";

          const priorityStyles = {
            urgent:
              "border-rose-200 bg-rose-50 text-rose-700",
            important:
              "border-amber-200 bg-amber-50 text-amber-700",
            normal:
              "border-green-200 bg-green-50 text-green-700",
          };

          return (
            <article
              key={id}
              data-announcement-reveal
              style={
                {
                  "--announcement-delay": `${index * 110}ms`,
                } as React.CSSProperties
              }
              className="announcement-reveal announcement-card group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-green-300 hover:shadow-xl hover:shadow-green-900/[0.06] sm:p-6"
            >
              {/* Card Glow */}
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-green-100/70 opacity-0 blur-[65px] transition-opacity duration-700 group-hover:opacity-100" />

              {/* Card Top Accent */}
              <div className="absolute left-0 top-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-green-600 via-green-400 to-transparent transition-transform duration-700 group-hover:scale-x-100" />

              <div className="relative flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                      priorityStyles[priority]
                    }`}
                  >
                    {priority}
                  </span>

                  <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    Announcement
                  </span>
                </div>

                <time className="text-xs font-medium text-slate-500">
                  {formatDate(item.createdAt)}
                </time>
              </div>

              {/* Content */}
              <div className="relative mt-5">
                <h3 className="break-words text-xl font-semibold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-green-700 sm:text-2xl">
                  {item.title}
                </h3>

                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-500 transition-colors duration-300 group-hover:text-slate-600">
                  {item.message}
                </p>
              </div>

              {/* Attachment */}
              {item.attachment?.dataUrl && (
                <div className="relative mt-auto pt-6">
                  <a
                    href={item.attachment.dataUrl}
                    download={
                      item.attachment.fileName ||
                      "announcement-attachment"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/attachment inline-flex max-w-full items-center gap-3 rounded-xl border border-green-200 bg-green-50/70 px-4 py-3 text-sm font-semibold text-green-800 transition-all duration-300 hover:border-green-400 hover:bg-green-100"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-lg text-green-700 shadow-sm transition-transform duration-300 group-hover/attachment:-translate-y-0.5">
                      ↧
                    </span>

                    <span className="min-w-0">
                      <span className="block text-xs font-semibold">
                        View / Download Attachment
                      </span>

                      <span className="mt-1 block max-w-48 truncate text-[10px] font-normal text-slate-500">
                        {item.attachment.fileName ||
                          "Announcement attachment"}
                      </span>
                    </span>
                  </a>
                </div>
              )}

              {/* Expiry */}
              {item.expiresAt && (
                <div className="relative mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                  <span className="text-xs text-green-600">◷</span>

                  <p className="text-xs text-slate-500">
                    Expires{" "}
                    <span className="font-medium text-slate-700">
                      {formatDate(item.expiresAt)}
                    </span>
                  </p>
                </div>
              )}

              {/* Bottom Accent */}
              <div className="announcement-bottom-accent absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-green-600 via-green-400 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            </article>
          );
        })}
      </div>

      {/* Scoped Animation Styles */}
      <style>{`
        .announcements-premium .announcement-reveal {
          opacity: 0;
          transform: translate3d(0, 24px, 0);
          filter: blur(2px);
          transition:
            opacity 700ms ease,
            transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1),
            filter 700ms ease;
          transition-delay: var(--announcement-delay, 0ms);
        }

        .announcements-premium .announcement-reveal.announcement-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
          filter: blur(0);
        }

        .announcements-premium .announcement-card:hover {
          border-color: rgba(34, 197, 94, 0.4);
        }

        .announcement-orb {
          animation: announcement-drift 18s ease-in-out infinite alternate;
          will-change: transform;
        }

        .announcement-orb-two {
          animation-delay: -9s;
        }

        @keyframes announcement-drift {
          from {
            transform: translate3d(0, -10px, 0) scale(1);
          }
          to {
            transform: translate3d(22px, 18px, 0) scale(1.08);
          }
        }

        @media (hover: none) {
          .announcements-premium .announcement-card:hover {
            transform: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .announcements-premium .announcement-reveal,
          .announcements-premium .announcement-reveal.announcement-visible {
            opacity: 1;
            transform: none;
            filter: none;
            transition: none;
          }

          .announcement-orb {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
