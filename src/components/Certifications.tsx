
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { Award, ExternalLink, Sparkles } from "lucide-react";

const credentials = [
  {
    title: "Introduction to Artificial Intelligence",
    issuer: "Microsoft",
    type: "AI / Technology",
    note: "Add the official credential URL or certificate image to verify this credential.",
  },
  {
    title: "Adobe Photoshop",
    issuer: "Infosys Springboard",
    type: "Design",
    note: "Add the official credential URL or certificate image to verify this credential.",
  },
  {
    title: "W3.CSS Beginners",
    issuer: "W3Schools",
    type: "Web Development",
    note: "Add the official credential URL or certificate image to verify this credential.",
  },
  {
    title: "Graphics Designing (Photoshop & Canva)",
    issuer: "SVGOI / ISTE",
    type: "Graphic Design",
    note: "Add the official credential URL or certificate image to verify this credential.",
  },
  {
    title: "Digital Poster Making",
    issuer: "SVGOI",
    type: "Achievement · 27 Feb 2025",
    note: "Add a photo or scan of the certificate for visitors to view.",
  },
  {
    title: "MY Bharat Budget Quest 2026",
    issuer: "MY Bharat",
    type: "Quiz / Participation · 20 Feb 2026",
    note: "Add the official credential URL or certificate image to verify this credential.",
  },
];

function Certifications() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const elements = section.querySelectorAll(".cert-reveal");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach((element) => element.classList.add("cert-show"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("cert-show");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="certifications"
      className="cert-section relative overflow-hidden border-t border-slate-200 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      <style>{`
        .cert-section {
          background:
            radial-gradient(
              ellipse at 5% 5%,
              rgba(34,197,94,.035),
              transparent 38%
            ),
            #ffffff;
        }

        .cert-reveal {
          opacity: 0;
          transform: translateY(24px);
          transition:
            opacity .7s ease,
            transform .7s cubic-bezier(.2,.75,.25,1);
          transition-delay: var(--delay, 0ms);
        }

        .cert-reveal.cert-show {
          opacity: 1;
          transform: translateY(0);
        }

        .cert-heading {
          animation: certHeadingIn .75s ease both;
        }

        @keyframes certHeadingIn {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .cert-heading-line {
          width: 52px;
          height: 2px;
          border-radius: 20px;
          background: #16a34a;
          animation: certLineIn .8s ease both;
          transform-origin: left;
        }

        @keyframes certLineIn {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        .cert-card {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #ffffff;
          box-shadow: 0 2px 8px rgba(15,23,42,.025);
          transition:
            border-color .3s ease,
            box-shadow .3s ease,
            transform .3s ease;
        }

        .cert-card:hover {
          transform: translateY(-4px);
          border-color: #bbf7d0;
          box-shadow: 0 12px 28px rgba(15,23,42,.07);
        }

        .cert-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          flex-shrink: 0;
          border: 1px solid #bbf7d0;
          border-radius: 10px;
          background: #f0fdf4;
          color: #16a34a;
          transition:
            transform .3s ease,
            background .3s ease;
        }

        .cert-card:hover .cert-icon {
          transform: scale(1.06);
          background: #dcfce7;
        }

        .cert-number {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 28px;
          height: 28px;
          border: 1px solid #bbf7d0;
          border-radius: 8px;
          background: #f0fdf4;
          color: #15803d;
          font-size: 10px;
          font-weight: 700;
        }

        .cert-category {
          display: inline-flex;
          width: fit-content;
          max-width: 100%;
          align-items: center;
          border: 1px solid #bbf7d0;
          border-radius: 999px;
          background: #f0fdf4;
          padding: 5px 9px;
          color: #15803d;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .08em;
          text-transform: uppercase;
        }

        .cert-action {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #16a34a;
          font-size: 11px;
          font-weight: 600;
          transition:
            color .25s ease,
            gap .25s ease;
        }

        .cert-card:hover .cert-action {
          gap: 9px;
          color: #15803d;
        }

        .cert-action svg {
          transition: transform .25s ease;
        }

        .cert-card:hover .cert-action svg {
          transform: translate(2px, -2px);
        }

        .cert-bottom {
          border: 1px solid #bbf7d0;
          border-radius: 12px;
          background: linear-gradient(
            110deg,
            #f0fdf4,
            #ffffff,
            #ecfdf5
          );
        }

        @media (max-width: 640px) {
          .cert-section {
            padding-top: 52px;
            padding-bottom: 52px;
          }

          .cert-card:hover {
            transform: translateY(-2px);
          }

          .cert-reveal {
            transform: translateY(16px);
            transition-duration: .55s;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cert-section *,
          .cert-section *::before,
          .cert-section *::after {
            animation: none !important;
            transition: none !important;
          }

          .cert-reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      <div className="relative mx-auto max-w-6xl">

        {/* Section Heading */}
        <div className="cert-heading mb-10 sm:mb-12">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5">
            <Sparkles size={12} className="text-green-700" />

            <span className="text-[9px] font-bold uppercase tracking-[.2em] text-green-700">
              Learning & Recognition
            </span>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Certifications &{" "}
            <span className="text-green-600">Achievements.</span>
          </h2>

          <div className="cert-heading-line mt-5" />

          <p className="mt-4 max-w-2xl text-xs leading-6 text-slate-500 sm:text-sm sm:leading-7">
            Every achievement represents a step forward in my learning journey,
            creativity, and professional growth.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-[9px] font-semibold text-green-800">
              <Award size={11} />
              Professional Development
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-[9px] font-semibold text-green-800">
              <Sparkles size={11} />
              Skills & Achievements
            </span>
          </div>
        </div>

        {/* Certificate Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {credentials.map((item, index) => (
            <article
              key={item.title}
              style={{ "--delay": `${index * 90}ms` } as CSSProperties}
              className="cert-reveal cert-card group p-5 sm:p-6"
            >
              <div className="flex items-center justify-between">

                <div className="cert-icon">
                  <Award size={21} />
                </div>

                <span className="cert-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

              </div>

              <div className="mt-5">

                <span className="cert-category">
                  {item.type}
                </span>

                <h3 className="mt-3 min-h-[48px] text-base font-semibold leading-6 text-slate-900 transition-colors duration-300 group-hover:text-green-700 sm:text-lg">
                  {item.title}
                </h3>

                <p className="mt-2 text-xs font-semibold text-slate-600">
                  {item.issuer}
                </p>

              </div>

              <div className="my-5 h-px bg-slate-100" />

              <p className="min-h-[40px] text-[11px] leading-5 text-slate-500">
                {item.note}
              </p>

              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">

                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                  Credential
                </span>

                <span className="cert-action">
                  Link Pending
                  <ExternalLink size={12} />
                </span>

              </div>
            </article>
          ))}

        </div>

        {/* Bottom Note */}
        <div className="cert-reveal cert-bottom mt-8 flex flex-col items-center gap-3 p-5 text-center sm:mt-10 sm:flex-row sm:justify-between sm:px-7 sm:py-6">

          <div className="flex items-center gap-3">

            <div className="cert-icon">
              <Award size={19} />
            </div>

            <div className="text-left">
              <h3 className="text-sm font-semibold text-slate-900">
                Continuous Learning. Consistent Growth.
              </h3>

              <p className="mt-1 text-[10px] leading-5 text-slate-500">
                Every milestone is another step towards professional excellence.
              </p>
            </div>

          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-2 text-[10px] font-semibold text-green-700">
            <Sparkles size={12} />
            Always Growing
          </span>

        </div>

      </div>
    </section>
  );
}

export default Certifications;
