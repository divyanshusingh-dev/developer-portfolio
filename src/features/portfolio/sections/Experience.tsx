
import { useEffect, useRef, useState } from "react";

function Experience() {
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

  const responsibilities = [
    {
      number: "01",
      title: "Creative Design",
      description:
        "Designed engaging social media posts, event posters, banners, and promotional materials for institutional campaigns.",
    },
    {
      number: "02",
      title: "Visual Branding",
      description:
        "Created consistent branding assets with attention to typography, color combinations, composition, and visual identity.",
    },
    {
      number: "03",
      title: "Team Collaboration",
      description:
        "Worked with team members to understand creative requirements and transform ideas into impactful visual content.",
    },
    {
      number: "04",
      title: "Content Production",
      description:
        "Managed multiple creative projects and delivered quality visual assets while maintaining deadlines and design standards.",
    },
  ];

  const tools = [
    "Adobe Photoshop",
    "Canva",
    "Graphic Design",
    "Social Media Creatives",
    "Visual Branding",
  ];

  const highlights = [
    {
      number: "01",
      label: "Experience",
      value: "2+ Years",
      detail: "Professional Design",
    },
    {
      number: "02",
      label: "Creative Tools",
      value: "Photoshop & Canva",
      detail: "Design & Production",
    },
    {
      number: "03",
      label: "Core Expertise",
      value: "Visual Design",
      detail: "Branding & Communication",
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative isolate overflow-hidden border-t border-slate-200 bg-white px-5 py-24 sm:px-6 lg:py-28"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-48 top-20 -z-10 h-96 w-96 rounded-full bg-green-50 blur-[130px]" />

      <div className="pointer-events-none absolute -right-48 bottom-0 -z-10 h-96 w-96 rounded-full bg-green-500/[0.06] blur-[130px]" />

      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div
          className={`mb-16 max-w-3xl transition-all duration-700 ${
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
              My Career Journey
            </span>
          </div>
<h2 className="text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-green-600 sm:text-5xl md:text-6xl">
  <span className="text-black">Where I've</span> Worked
</h2>
          

          <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-500 sm:text-base">
            Every experience is an opportunity to learn, create, and grow.
            Here's a look at my professional journey and the creative work
            I've been part of.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Timeline Vertical Line */}
          <div className="absolute bottom-0 left-[19px] top-0 hidden w-px bg-gradient-to-b from-green-600/80 via-green-500/20 to-transparent sm:block" />

          {/* Timeline Item */}
          <div
            className={`relative transition-all duration-1000 sm:pl-16 ${
              isVisible
                ? "translate-x-0 opacity-100"
                : "translate-x-8 opacity-0"
            }`}
          >
            {/* Timeline Marker */}
            <div className="absolute left-[9px] top-9 hidden h-[22px] w-[22px] items-center justify-center rounded-full border border-green-200 bg-white shadow-[0_0_25px_rgba(34,197,94,0.25)] sm:flex">
              <span className="h-2.5 w-2.5 rounded-full bg-green-600 shadow-[0_0_12px_rgba(34,197,94,0.9)]" />
            </div>

            {/* Main Experience Card */}
            <article className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-[0_20px_70px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1">
              {/* Top Gradient */}
              <div className="absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r from-transparent via-green-500/70 to-transparent opacity-60 transition-opacity duration-500" />

              {/* Card Header */}
              <div className="p-6 sm:p-9 lg:p-10">
                <div className="flex flex-col justify-between gap-7 md:flex-row md:items-start">
                  <div className="flex gap-5">
                    {/* Company Icon */}
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-green-200 bg-green-50 transition-all duration-300 group-hover:border-green-300 group-hover:bg-green-100">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-7 w-7 text-green-600"
                        aria-hidden="true"
                      >
                        <rect x="3" y="7" width="18" height="14" rx="2" />
                        <path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" />
                      </svg>
                    </div>

                    <div>
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                        Professional Experience
                      </p>

                      <h4 className="text-xl font-medium tracking-tight text-green-600 sm:text-2xl">
                        Graphic Designer
                      </h4>

                      <p className="mt-3 text-sm font-semibold text-slate-600 sm:text-base">
                        Swami Vivekanand Group of Institutes
                      </p>

                      <p className="mt-1 text-xs tracking-wide text-slate-500">
                        SVGOI
                      </p>
                    </div>
                  </div>

                  {/* Experience Badge */}
                  <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
                    <span className="inline-flex items-center gap-2 rounded-full border border-green-400/20 bg-green-400/[0.06] px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-green-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                      Professional Role
                    </span>

                    <span className="rounded-full border border-green-200 bg-green-50 px-3.5 py-2 text-xs font-semibold text-green-700">
                      2+ Years Experience
                    </span>
                  </div>
                </div>

                {/* Decorative Divider */}
                <div className="my-8 h-px bg-gradient-to-r from-green-200 via-slate-100 to-transparent" />

                {/* Responsibilities */}
                <div>
                  <div className="mb-6 flex items-center gap-4">
                    <h4 className="whitespace-nowrap text-xs font-bold uppercase tracking-[0.17em] text-slate-600">
                      What I Do
                    </h4>

                    <div className="h-px flex-1 bg-slate-200" />
                  </div>

                  <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
                    {responsibilities.map((item, index) => (
                      <div
                        key={item.number}
                        className="group/item flex gap-4"
                        style={{
                          transitionDelay: `${index * 100}ms`,
                        }}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[10px] font-bold text-green-600 transition-all duration-300 group-hover/item:border-green-200 group-hover/item:bg-green-50">
                          {item.number}
                        </div>

                        <div>
                          <h5 className="mb-2 text-sm font-bold text-slate-700 transition-colors group-hover/item:text-green-700">
                            {item.title}
                          </h5>

                          <p className="text-xs leading-7 text-slate-500 sm:text-sm">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tools Section */}
                <div className="mt-9 border-t border-slate-200 pt-7">
                  <div className="mb-4 flex items-center gap-3">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                      Tools & Technologies
                    </h4>

                    <div className="h-px flex-1 bg-slate-200" />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-medium text-slate-500 transition-all duration-300 hover:-translate-y-0.5 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex flex-col gap-2 border-t border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-9">
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                  Focused on Creativity & Quality
                </span>

                <span className="text-xs font-semibold text-green-600">
                  Design · Branding · Visual Communication
                </span>
              </div>
            </article>
          </div>
        </div>

        {/* Career Highlights */}
        <div
          className={`mt-10 grid gap-4 transition-all duration-700 delay-300 sm:grid-cols-2 lg:grid-cols-3 ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-6 opacity-0"
          }`}
        >
          {highlights.map((item) => (
            <div
              key={item.number}
              className="group relative isolate overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:bg-green-50 hover:shadow-[0_15px_40px_rgba(34,197,94,0.08)]"
            >
              {/* Decorative Number */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-2 z-0 select-none text-5xl font-black leading-none text-green-600/[0.07] transition-colors duration-300 group-hover:text-green-600/[0.14] sm:right-4 sm:top-3 sm:text-6xl"
              >
                {item.number}
              </span>

              {/* Card Content */}
              <div className="relative z-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  {item.label}
                </p>

                <h4 className="mt-4 text-lg font-medium text-slate-900 transition-colors group-hover:text-green-700">
                  {item.value}
                </h4>

                <p className="mt-2 text-xs text-slate-500">
                  {item.detail}
                </p>

                <div className="mt-5 h-px w-10 bg-green-200 transition-all duration-500 group-hover:w-full group-hover:bg-green-500" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experience;
