
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

type GitHubRepo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  fork?: boolean;
};

type GitHubProfile = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
};

const GITHUB_USERNAME = "divyanshusingh-dev";
const GITHUB_API = "https://api.github.com";
const MAX_VISIBLE_REPOS = 6;

async function fetchGitHubJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });

  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new Error("GitHub API rate limit reached. Please try again shortly.");
    }

    if (response.status === 404) {
      throw new Error("The requested GitHub profile was not found.");
    }

    throw new Error(`Unable to load GitHub data (${response.status}).`);
  }

  return response.json() as Promise<T>;
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Unknown";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en", {
    notation: value >= 10000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: "github" | "external" | "star" | "fork" | "code" | "activity" | "arrow";
  className?: string;
}) {
  const paths = {
    github: (
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.29-1.23-1.63-1.23-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.59 1.21 3.22.93.1-.72.39-1.21.7-1.49-2.47-.28-5.06-1.23-5.06-5.49 0-1.21.43-2.2 1.15-2.97-.12-.28-.5-1.41.11-2.94 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.04-1.14 3.04-1.14.61 1.53.23 2.66.12 2.94.71.77 1.14 1.76 1.14 2.97 0 4.27-2.6 5.2-5.08 5.48.4.35.75 1.02.75 2.06v3.09c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    ),
    external: (
      <>
        <path d="M14 4h6v6" />
        <path d="M20 4 11 13" />
        <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
      </>
    ),
    star: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    ),
    fork: (
      <>
        <circle cx="6" cy="5" r="2" />
        <circle cx="18" cy="5" r="2" />
        <circle cx="12" cy="19" r="2" />
        <path d="M6 7v2a4 4 0 0 0 4 4h2m0 0a4 4 0 0 0 4-4V7m-4 6v4" />
      </>
    ),
    code: (
      <>
        <path d="m8 8-4 4 4 4" />
        <path d="m16 8 4 4-4 4" />
        <path d="m14 4-4 16" />
      </>
    ),
    activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={name === "github" ? "currentColor" : "none"}
      stroke={name === "github" ? "none" : "currentColor"}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}

function GitHubActivity() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("All");
  const [contributionFailed, setContributionFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const profileUrl = `https://github.com/${GITHUB_USERNAME}`;
  const repositoriesUrl = `${profileUrl}?tab=repositories`;
  const contributionsUrl = `${profileUrl}?tab=overview`;

  // Reveal animation
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const elements = section.querySelectorAll<HTMLElement>("[data-reveal]");

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      elements.forEach((element) => element.classList.add("gh-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("gh-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [loading, error, repos.length, selectedLanguage]);

  // Fetch GitHub data
  useEffect(() => {
    let cancelled = false;

    async function loadGitHubData() {
      setLoading(true);
      setError("");

      try {
        const [reposResult, profileResult] = await Promise.allSettled([
          fetchGitHubJson<GitHubRepo[]>(
            `${GITHUB_API}/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
          ),
          fetchGitHubJson<GitHubProfile>(
            `${GITHUB_API}/users/${GITHUB_USERNAME}`
          ),
        ]);

        if (cancelled) return;

        if (reposResult.status === "rejected") {
          throw reposResult.reason instanceof Error
            ? reposResult.reason
            : new Error("Unable to load GitHub repositories.");
        }

        setRepos(reposResult.value);
        setProfile(
          profileResult.status === "fulfilled" ? profileResult.value : null
        );
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load GitHub data. Please try again."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadGitHubData();

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  const languages = useMemo(() => {
    const uniqueLanguages = Array.from(
      new Set(
        repos
          .map((repo) => repo.language)
          .filter((language): language is string => Boolean(language))
      )
    ).sort((a, b) => a.localeCompare(b));

    if (repos.some((repo) => !repo.language)) uniqueLanguages.push("Other");

    return uniqueLanguages;
  }, [repos]);

  const filteredRepos = useMemo(() => {
    if (selectedLanguage === "All") return repos;

    if (selectedLanguage === "Other") {
      return repos.filter((repo) => !repo.language);
    }

    return repos.filter((repo) => repo.language === selectedLanguage);
  }, [repos, selectedLanguage]);

  const visibleRepos = filteredRepos.slice(0, MAX_VISIBLE_REPOS);

  const totalStars = useMemo(
    () => repos.reduce((total, repo) => total + repo.stargazers_count, 0),
    [repos]
  );

  const spotlight = (event: ReactPointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();

    event.currentTarget.style.setProperty(
      "--pointer-x",
      `${event.clientX - bounds.left}px`
    );

    event.currentTarget.style.setProperty(
      "--pointer-y",
      `${event.clientY - bounds.top}px`
    );
  };

  const resetSpotlight = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--pointer-x", "50%");
    event.currentTarget.style.setProperty("--pointer-y", "50%");
  };

  const stats = [
    {
      label: "Repositories",
      value: profile ? formatNumber(profile.public_repos) : "—",
      description: "Public projects",
      icon: <Icon name="code" />,
    },
    {
      label: "Followers",
      value: profile ? formatNumber(profile.followers) : "—",
      description: "Community connections",
      icon: <Icon name="github" />,
    },
    {
      label: "Stars earned",
      value: formatNumber(totalStars),
      description: "Across repositories",
      icon: <Icon name="star" />,
    },
    {
      label: "Following",
      value: profile ? formatNumber(profile.following) : "—",
      description: "Developer network",
      icon: <Icon name="activity" />,
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="github-activity"
      aria-labelledby="github-heading"
      className="gh-premium relative isolate overflow-hidden bg-[#f8faf8] px-4 py-20 text-slate-900 sm:px-6 sm:py-24 lg:px-10"
    >
      <div aria-hidden="true" className="gh-grid absolute inset-0" />
      <div aria-hidden="true" className="gh-orb gh-orb-one" />
      <div aria-hidden="true" className="gh-orb gh-orb-two" />

      <div className="relative mx-auto max-w-6xl">

        {/* INTRO */}
        <header data-reveal className="gh-reveal mb-14">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="gh-live-dot" />
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-green-700">
              Developer Portfolio / GitHub
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-end">
            <div>
              <h2
                id="github-heading"
                className="max-w-3xl text-3xl font-medium leading-[1.2] tracking-[-0.04em] sm:text-4xl md:text-5xl"
              >
                <span className="text-slate-950">Building.</span>{" "}
                <span className="text-green-600">Experimenting.</span>
                <br />
                <span className="text-slate-950">Contributing.</span>
              </h2>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base sm:leading-8">
                A closer look at my development journey, open-source
                projects, technical experiments and the work I continue
                to build on GitHub.
              </p>
            </div>

            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gh-main-button inline-flex w-fit items-center gap-3 rounded-full px-6 py-4 text-sm font-bold"
            >
              <Icon name="github" />
              Explore GitHub
              <Icon name="external" className="h-4 w-4" />
            </a>
          </div>
        </header>

        {/* PROFILE OVERVIEW */}
        <div
          data-reveal
          className="gh-reveal gh-profile-layout mb-8 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]"
        >
          <div
            className="gh-profile-card relative overflow-hidden rounded-3xl border border-slate-200 p-6 sm:p-8"
            onPointerMove={spotlight}
            onPointerLeave={resetSpotlight}
          >
            <div className="relative z-10">
              <div className="mb-8 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-green-700">
                  Profile Overview
                </span>
                <span className="rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-[10px] font-semibold text-green-700">
                  Public Profile
                </span>
              </div>

              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="gh-avatar-wrap h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-4 border-white bg-green-50 shadow-lg sm:h-28 sm:w-28">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={`${profile.login}'s GitHub avatar`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-green-700">
                      <Icon name="github" className="h-12 w-12" />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">
                    Developer & Creator
                  </p>

                  <h3 className="mt-2 break-words text-2xl font-medium tracking-tight text-slate-950 sm:text-3xl">
                    {profile?.name || GITHUB_USERNAME}
                  </h3>

                  <a
                    href={profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-800"
                  >
                    @{GITHUB_USERNAME}
                    <Icon name="external" className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
                <div className="rounded-xl bg-slate-50 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Member since
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {profile ? formatDate(profile.created_at) : "—"}
                  </p>
                </div>

                <a
                  href={repositoriesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gh-outline-button inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                >
                  All repositories
                  <Icon name="external" className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* DEVELOPMENT HIGHLIGHT */}
          <div className="gh-highlight-card relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-white sm:p-8">
            <div className="relative z-10">
              <div className="mb-8 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-green-100">
                  Development Journey
                </span>
                <Icon name="activity" className="h-6 w-6 text-green-200" />
              </div>

              <p className="text-5xl font-medium tracking-[-0.06em] sm:text-6xl">
                {loading ? "..." : formatNumber(repos.length)}
              </p>

              <p className="mt-2 text-sm font-medium text-green-100">
                Public repositories discovered
              </p>

              <div className="my-8 h-px bg-white/20" />

              <p className="max-w-xs text-sm leading-7 text-green-50/90">
                Every project represents a new opportunity to explore
                technology, strengthen skills and turn ideas into reality.
              </p>
            </div>

            <a
              href={repositoriesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-white px-5 py-3 text-xs font-bold text-green-800 transition hover:-translate-y-1 hover:bg-green-50"
            >
              Browse my work
              <Icon name="arrow" className="h-4 w-4" />
            </a>

            <div aria-hidden="true" className="gh-highlight-orb" />
          </div>
        </div>

        {/* STATISTICS */}
        <div data-reveal className="gh-reveal mb-20">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-green-700">
                At a glance
              </p>
              <h3 className="mt-2 text-xl font-medium tracking-tight text-slate-950">
                GitHub Statistics
              </h3>
            </div>
            <span className="text-xs text-slate-400">Live public data</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {stats.map((stat, index) => (
              <article
                key={stat.label}
                className="gh-stat-card rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                style={{ "--gh-delay": `${index * 80}ms` } as CSSProperties}
              >
                <div className="mb-5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    {stat.label}
                  </span>
                  <span className="gh-stat-icon flex h-9 w-9 items-center justify-center rounded-xl">
                    {stat.icon}
                  </span>
                </div>

                <p className="text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl">
                  {stat.value}
                </p>

                <p className="mt-2 text-[11px] text-slate-400">
                  {stat.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* REPOSITORY EXPLORER */}
        <div data-reveal className="gh-reveal">
          <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-green-700">
                Explore my development work
              </p>

              <h3 className="mt-3 text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl">
                Repository Explorer<span className="text-green-600">.</span>
              </h3>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
                A collection of projects, experiments and technologies
                from my GitHub workspace.
              </p>
            </div>

            {!loading && !error && (
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span className="gh-live-dot" />
                {repos.length} repositories available
              </div>
            )}
          </div>

          {/* FILTER BAR */}
          {!loading && !error && languages.length > 0 && (
            <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <Icon name="code" className="h-4 w-4 text-green-700" />
                <span className="text-xs font-bold text-slate-700">
                  Filter by technology
                </span>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filter repositories by programming language"
              >
                {["All", ...languages].map((language) => {
                  const active = selectedLanguage === language;

                  return (
                    <button
                      key={language}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedLanguage(language)}
                      className={`gh-filter-chip rounded-full border px-4 py-2.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                        active
                          ? "border-green-600 bg-green-600 text-white shadow-md shadow-green-600/15"
                          : "border-slate-200 bg-white text-slate-600 hover:border-green-300 hover:bg-green-50 hover:text-green-800"
                      }`}
                    >
                      {language}
                      {language === "All" && (
                        <span className="ml-2 opacity-70">{repos.length}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              aria-label="Loading GitHub repositories"
              aria-busy="true"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="gh-skeleton mb-6 h-10 w-10 rounded-xl" />
                  <div className="gh-skeleton mb-4 h-4 w-2/3 rounded" />
                  <div className="gh-skeleton mb-3 h-3 w-full rounded" />
                  <div className="gh-skeleton mb-8 h-3 w-4/5 rounded" />
                  <div className="gh-skeleton h-7 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div
              role="alert"
              className="rounded-3xl border border-red-200 bg-red-50 p-7 sm:p-9"
            >
              <p className="text-lg font-semibold text-slate-900">
                GitHub data could not be loaded
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">{error}</p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setRetryKey((key) => key + 1)}
                  className="gh-main-button rounded-full px-6 py-3 text-sm font-bold"
                >
                  Try again
                </button>

                <a
                  href={repositoriesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gh-outline-button inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
                >
                  Open GitHub
                  <Icon name="external" className="h-4 w-4" />
                </a>
              </div>
            </div>
          )}

          {/* REPOSITORY RESULTS */}
          {!loading && !error && (
            <>
              {filteredRepos.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center">
                  <Icon name="code" className="mx-auto h-8 w-8 text-green-700" />

                  <h4 className="mt-4 font-semibold text-slate-800">
                    No repositories found
                  </h4>

                  <p className="mt-2 text-sm text-slate-500">
                    Try selecting another technology.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelectedLanguage("All")}
                    className="mt-5 text-sm font-semibold text-green-700 hover:text-green-800"
                  >
                    Show all repositories
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500" aria-live="polite">
                      Showing {visibleRepos.length} of {filteredRepos.length} projects
                    </p>

                    {filteredRepos.length > MAX_VISIBLE_REPOS && (
                      <a
                        href={repositoriesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-green-700 hover:text-green-800"
                      >
                        View all projects
                        <Icon name="arrow" className="h-4 w-4" />
                      </a>
                    )}
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleRepos.map((repo, index) => (
                      <article
                        key={repo.id}
                        data-reveal
                        onPointerMove={spotlight}
                        onPointerLeave={resetSpotlight}
                        className="gh-reveal gh-repo-card group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                        style={{ "--gh-delay": `${index * 75}ms` } as CSSProperties}
                      >
                        <div aria-hidden="true" className="gh-card-glow" />

                        <div className="relative z-10 flex flex-1 flex-col">
                          <div className="mb-6 flex items-center justify-between">
                            <div className="gh-repo-icon flex h-11 w-11 items-center justify-center rounded-xl">
                              <Icon name="github" />
                            </div>

                            <a
                              href={repo.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${repo.name} on GitHub`}
                              className="gh-repo-external flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition"
                            >
                              <Icon name="external" className="h-4 w-4" />
                            </a>
                          </div>

                          <h4 className="break-words text-base font-semibold text-slate-900 transition-colors group-hover:text-green-800 [overflow-wrap:anywhere]">
                            {repo.name}
                          </h4>

                          <p className="mt-3 min-h-[4.5rem] flex-1 break-words text-sm leading-6 text-slate-500 [overflow-wrap:anywhere]">
                            {repo.description ||
                              "Explore this public project on GitHub."}
                          </p>

                          <div className="mt-5 flex flex-wrap gap-2">
                            {repo.language ? (
                              <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-[11px] font-semibold text-green-800">
                                <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                                {repo.language}
                              </span>
                            ) : (
                              <span className="rounded-full border border-slate-200 px-3 py-1.5 text-[11px] text-slate-500">
                                Other
                              </span>
                            )}

                            {repo.fork && (
                              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600">
                                Fork
                              </span>
                            )}
                          </div>

                          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <Icon name="star" className="h-4 w-4" />
                              {formatNumber(repo.stargazers_count)}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <Icon name="fork" className="h-4 w-4" />
                              {formatNumber(repo.forks_count)}
                            </span>

                            <span className="ml-auto text-right">
                              {formatDate(repo.updated_at)}
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  {repos.length === 0 && (
                    <p className="mt-5 text-center text-sm text-slate-500">
                      No public repositories were returned by GitHub.
                    </p>
                  )}
                </>
              )}
            </>
          )}
        </div>

        {/* CONTRIBUTION ACTIVITY */}
        <div data-reveal className="gh-reveal mt-24">
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-green-700">
                Consistency & Growth
              </p>

              <h3 className="mt-3 text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl">
                Contribution Activity<span className="text-green-600">.</span>
              </h3>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
                A visual overview of my public GitHub contribution history.
              </p>
            </div>

            <a
              href={contributionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800"
            >
              View contribution history
              <Icon name="external" className="h-4 w-4" />
            </a>
          </div>

          <div
            className="gh-contribution-panel overflow-hidden rounded-3xl border border-slate-200 p-4 sm:p-7"
            onPointerMove={spotlight}
            onPointerLeave={resetSpotlight}
          >
            <div className="relative z-10">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="gh-repo-icon flex h-10 w-10 items-center justify-center rounded-xl">
                    <Icon name="activity" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Contribution Calendar
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      github.com/{GITHUB_USERNAME}
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-[10px] font-semibold text-green-800">
                  Public Activity
                </span>
              </div>

              {!contributionFailed ? (
                <div className="gh-calendar-wrap overflow-x-auto rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
                  <img
                    src={`https://github.com/users/${GITHUB_USERNAME}/contributions`}
                    alt={`Public contribution calendar for ${GITHUB_USERNAME}. Open the GitHub profile to inspect contribution details.`}
                    loading="lazy"
                    className="mx-auto block h-auto w-full min-w-[640px] max-w-full"
                    onError={() => setContributionFailed(true)}
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
                  <Icon name="activity" className="mx-auto h-8 w-8 text-green-700" />

                  <p className="mt-4 font-semibold text-slate-800">
                    Contribution graph unavailable
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Visit GitHub to view the complete contribution calendar.
                  </p>

                  <a
                    href={contributionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-green-700"
                  >
                    Open GitHub
                    <Icon name="external" className="h-4 w-4" />
                  </a>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-6 text-slate-500">
                  Contributions are displayed by GitHub. Private activity may
                  not be visible on this public graph.
                </p>

                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-green-700 hover:text-green-800"
                >
                  Explore profile
                  <Icon name="arrow" className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* FINAL CTA */}
        <div
          data-reveal
          className="gh-reveal gh-final-cta relative mt-14 overflow-hidden rounded-3xl p-7 sm:p-10"
        >
          <div className="relative z-10 flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-green-700">
                Let's Connect & Collaborate
              </p>

              <h3 className="mt-3 text-2xl font-medium tracking-tight text-slate-950 sm:text-3xl">
                Have an idea worth building?
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                Explore my repositories, discover my projects and connect
                with me as I continue learning, creating and building.
              </p>
            </div>

            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gh-main-button inline-flex w-fit shrink-0 items-center gap-3 rounded-full px-6 py-4 text-sm font-semibold"
            >
              <Icon name="github" />
              Connect on GitHub
              <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>

          <div aria-hidden="true" className="gh-cta-decoration" />
        </div>
      </div>

      {/* COMPONENT STYLES */}
      <style>{`
        .gh-premium {
          isolation: isolate;
        }

        .gh-grid {
          z-index: -3;
          opacity: .45;
          background-image:
            linear-gradient(rgba(100,116,139,.055) 1px, transparent 1px),
            linear-gradient(90deg, rgba(100,116,139,.055) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: linear-gradient(to bottom, black, transparent 95%);
        }

        .gh-orb {
          position: absolute;
          z-index: -2;
          width: 25rem;
          height: 25rem;
          border-radius: 50%;
          filter: blur(110px);
          opacity: .12;
          pointer-events: none;
          animation: gh-float 15s ease-in-out infinite alternate;
        }

        .gh-orb-one {
          top: 5rem;
          left: -15rem;
          background: #22c55e;
        }

        .gh-orb-two {
          top: 48rem;
          right: -15rem;
          background: #86efac;
          animation-delay: -6s;
        }

        .gh-reveal {
          opacity: 0;
          transform: translateY(22px);
          transition:
            opacity 650ms ease,
            transform 650ms cubic-bezier(.2,.7,.2,1);
          transition-delay: var(--gh-delay, 0ms);
        }

        .gh-reveal.gh-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .gh-live-dot {
          position: relative;
          display: inline-block;
          width: 8px;
          height: 8px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #16a34a;
          box-shadow: 0 0 12px rgba(22,163,74,.55);
        }

        .gh-live-dot::after {
          position: absolute;
          inset: -4px;
          border: 1px solid rgba(22,163,74,.35);
          border-radius: 50%;
          content: "";
          animation: gh-pulse 2s ease-out infinite;
        }

        .gh-profile-card,
        .gh-contribution-panel {
          background:
            radial-gradient(
              circle at var(--pointer-x, 50%) var(--pointer-y, 50%),
              rgba(34,197,94,.09),
              transparent 42%
            ),
            linear-gradient(135deg, #fff, #f8fcf8);
          box-shadow: 0 12px 35px rgba(15,23,42,.045);
          transition: border-color .25s ease, box-shadow .25s ease;
        }

        .gh-profile-card:hover,
        .gh-contribution-panel:hover {
          border-color: rgba(22,163,74,.3);
          box-shadow: 0 18px 40px rgba(15,23,42,.075);
        }

        .gh-highlight-card {
          background: linear-gradient(135deg, #14532d 0%, #166534 55%, #15803d 100%);
          box-shadow: 0 18px 45px rgba(22,101,52,.16);
        }

        .gh-highlight-orb {
          position: absolute;
          right: -5rem;
          bottom: -10rem;
          width: 24rem;
          height: 24rem;
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 50%;
          box-shadow:
            0 0 0 30px rgba(255,255,255,.035),
            0 0 0 60px rgba(255,255,255,.025),
            0 0 0 90px rgba(255,255,255,.02);
          pointer-events: none;
        }

        .gh-main-button {
          color: #fff;
          background: linear-gradient(110deg, #16a34a, #15803d);
          box-shadow: 0 9px 25px rgba(22,163,74,.18);
          transition: transform .25s ease, box-shadow .25s ease, filter .25s ease;
        }

        .gh-main-button:hover {
          transform: translateY(-3px);
          filter: brightness(1.06);
          box-shadow: 0 14px 32px rgba(22,163,74,.25);
        }

        .gh-outline-button {
          border: 1px solid #dbe3ee;
          background: #fff;
          color: #334155;
          transition: all .2s ease;
        }

        .gh-outline-button:hover {
          border-color: #86efac;
          background: #f0fdf4;
          color: #15803d;
        }

        .gh-stat-card {
          position: relative;
          overflow: hidden;
          transition: transform .28s ease, border-color .28s ease, box-shadow .28s ease;
          animation: gh-card-enter .65s both;
          animation-delay: var(--gh-delay, 0ms);
        }

        .gh-stat-card::before {
          position: absolute;
          top: 0;
          left: 15%;
          right: 15%;
          height: 2px;
          content: "";
          background: linear-gradient(90deg, transparent, #4ade80, transparent);
        }

        .gh-stat-card:hover {
          transform: translateY(-5px);
          border-color: #86efac;
          box-shadow: 0 15px 32px rgba(15,23,42,.075);
        }

        .gh-stat-icon,
        .gh-repo-icon {
          border: 1px solid #bbf7d0;
          background: #f0fdf4;
          color: #15803d;
          transition: transform .25s ease, background .25s ease;
        }

        .gh-stat-card:hover .gh-stat-icon {
          transform: rotate(-6deg) scale(1.08);
        }

        .gh-filter-chip {
          min-height: 38px;
        }

        .gh-repo-card {
          background:
            radial-gradient(
              circle at var(--pointer-x, 50%) var(--pointer-y, 50%),
              rgba(34,197,94,.075),
              transparent 45%
            ),
            #fff;
          transition:
            transform .3s cubic-bezier(.2,.7,.2,1),
            border-color .3s ease,
            box-shadow .3s ease;
        }

        .gh-repo-card:hover {
          transform: translateY(-6px);
          border-color: #86efac;
          box-shadow: 0 18px 38px rgba(15,23,42,.08);
        }

        .gh-card-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            260px circle at var(--pointer-x, 50%) var(--pointer-y, 50%),
            rgba(34,197,94,.08),
            transparent 75%
          );
          opacity: 0;
          transition: opacity .25s ease;
          pointer-events: none;
        }

        .gh-repo-card:hover .gh-card-glow {
          opacity: 1;
        }

        .gh-repo-external:hover {
          transform: translateY(-2px);
          border-color: #86efac;
          background: #f0fdf4;
          color: #15803d;
        }

        .gh-skeleton {
          background: linear-gradient(
            100deg,
            #e2e8f0 25%,
            #dcfce7 45%,
            #e2e8f0 65%
          );
          background-size: 200% 100%;
          animation: gh-shimmer 1.7s ease-in-out infinite;
        }

        .gh-calendar-wrap {
          scrollbar-width: thin;
          scrollbar-color: #86efac transparent;
        }

        .gh-final-cta {
          border: 1px solid #bbf7d0;
          background:
            radial-gradient(ellipse at 100% 0%, rgba(34,197,94,.12), transparent 48%),
            radial-gradient(ellipse at 0% 100%, rgba(134,239,172,.15), transparent 48%),
            #fff;
        }

        .gh-cta-decoration {
          position: absolute;
          top: -8rem;
          right: -7rem;
          width: 20rem;
          height: 20rem;
          border: 1px solid rgba(22,163,74,.12);
          border-radius: 50%;
          box-shadow:
            0 0 0 25px rgba(22,163,74,.025),
            0 0 0 50px rgba(22,163,74,.02),
            0 0 0 75px rgba(22,163,74,.015);
          pointer-events: none;
        }

        @keyframes gh-float {
          from { transform: translate3d(0,0,0) scale(1); }
          to { transform: translate3d(25px,-25px,0) scale(1.08); }
        }

        @keyframes gh-pulse {
          0% { transform: scale(.8); opacity: .8; }
          100% { transform: scale(1.8); opacity: 0; }
        }

        @keyframes gh-shimmer {
          from { background-position: 100% 0; }
          to { background-position: -100% 0; }
        }

        @keyframes gh-card-enter {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 640px) {
          .gh-grid {
            background-size: 34px 34px;
          }

          .gh-repo-card:hover,
          .gh-stat-card:hover {
            transform: translateY(-2px);
          }

          .gh-highlight-orb {
            right: -12rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gh-premium *,
          .gh-premium *::before,
          .gh-premium *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }

          .gh-reveal {
            opacity: 1;
            transform: none;
          }

          .gh-stat-card {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}

export default GitHubActivity;
