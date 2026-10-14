import Link from "next/link";

const exploreLinks = [
  { label: "Home", href: "/" },
  { label: "Hedera Quest", href: "/quests" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Dashboard", href: "/dashboard" },
];

const communityLinks = [
  {
    label: "Follow on X",
    href: "https://x.com/pengu_rebels",
  },
  {
    label: "Join Discord",
    href: "https://discord.gg/WFRv5RjhjS",
  },
  {
    label: "Discover Hedera",
    href: "https://hedera.com/",
  },
];

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
    >
      <path
        d="M7 17 17 7M7 7h10v10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-[18px] w-[18px]"
    >
      <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-8.02L5.03 22H1.9l7.25-8.3L1.4 2h6.4l4.43 7.37L18.9 2Zm-1.1 18h1.73L6.88 3.88H5.02L17.8 20Z" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-[19px] w-[19px]"
    >
      <path d="M19.54 5.34A18.2 18.2 0 0 0 15 3.93a.07.07 0 0 0-.08.04c-.2.35-.42.81-.57 1.17a16.8 16.8 0 0 0-4.7 0 12.1 12.1 0 0 0-.58-1.17.08.08 0 0 0-.08-.04 18.15 18.15 0 0 0-4.54 1.41.07.07 0 0 0-.03.03C1.55 9.63.76 13.78 1.15 17.87a.08.08 0 0 0 .03.06 18.3 18.3 0 0 0 5.57 2.82.08.08 0 0 0 .09-.03c.43-.59.81-1.22 1.14-1.88a.08.08 0 0 0-.04-.11 12 12 0 0 1-1.74-.83.08.08 0 0 1-.01-.13c.12-.09.23-.19.34-.28a.08.08 0 0 1 .08-.01c3.65 1.67 7.6 1.67 11.2 0a.08.08 0 0 1 .09.01c.11.1.22.19.34.28a.08.08 0 0 1-.01.13c-.55.32-1.14.6-1.74.83a.08.08 0 0 0-.04.11c.34.66.72 1.29 1.14 1.88a.08.08 0 0 0 .09.03 18.25 18.25 0 0 0 5.58-2.82.08.08 0 0 0 .03-.06c.46-4.73-.77-8.85-3.25-12.5a.06.06 0 0 0-.04-.03ZM8.1 14.93c-1.1 0-2-1.01-2-2.25s.88-2.25 2-2.25 2.02 1.02 2 2.25c0 1.24-.88 2.25-2 2.25Zm7.8 0c-1.1 0-2-1.01-2-2.25s.88-2.25 2-2.25 2.02 1.02 2 2.25c0 1.24-.88 2.25-2 2.25Z" />
    </svg>
  );
}

function LinkArrow() {
  return (
    <span className="ml-auto opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100">
      <ArrowIcon />
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-white/[0.08] bg-[#080b13] text-white">
      {/* Background effects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-28 -top-24 h-72 w-72 rounded-full bg-blue-500/[0.07] blur-[120px]" />
        <div className="absolute -right-28 bottom-[-100px] h-80 w-80 rounded-full bg-purple-500/[0.06] blur-[130px]" />
        <div className="absolute left-[42%] top-[30%] h-64 w-64 rounded-full bg-cyan-400/[0.035] blur-[110px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(8,11,19,0.3)_65%,rgba(8,11,19,0.8)_100%)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pb-6 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        {/* Main footer */}
        <div className="grid gap-11 sm:grid-cols-2 md:grid-cols-[1.3fr_0.7fr_0.8fr] md:gap-12 lg:gap-20">
          {/* Brand */}
          <div className="max-w-md">
            <Link
              href="/"
              aria-label="Pengu Rebels home"
              className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <div className="relative shrink-0">
                <div className="absolute -inset-1 rounded-2xl bg-cyan-400/[0.08] blur-md transition-colors duration-300 group-hover:bg-cyan-400/[0.16]" />

                <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.1] bg-white/[0.035] transition-colors duration-300 group-hover:border-cyan-300/30">
                  <img
                    src="/hedera-quest/pengu-rebels-logo.png"
                    alt=""
                    width={48}
                    height={48}
                    className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>

              <div>
                <p className="text-lg font-black tracking-tight text-white">
                  Pengu Rebels
                </p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-slate-500">
                  A different kind of rebellion
                </p>
              </div>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              A community-driven NFT collection built around individuality,
              creativity, and the spirit of rebellion in Web3.
            </p>
          </div>

          {/* Explore */}
          <nav aria-label="Explore">
            <h2 className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">
              Explore
            </h2>

            <ul className="mt-5 flex flex-col gap-1">
              {exploreLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex min-h-10 items-center gap-2 rounded-lg py-2 text-sm font-medium text-slate-400 transition-colors duration-200 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {item.label}
                    <LinkArrow />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Community */}
          <nav aria-label="Community">
            <h2 className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">
              Community
            </h2>

            <ul className="mt-5 flex flex-col gap-1">
              {communityLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-10 items-center gap-2 rounded-lg py-2 text-sm font-medium text-slate-400 transition-colors duration-200 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {item.label}
                    <LinkArrow />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Community CTA */}
        <div className="relative mt-12 overflow-hidden rounded-2xl border border-cyan-300/[0.13] bg-[#0d1522] p-5 sm:mt-14 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-cyan-400/[0.08] blur-[75px]"
          />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-lg">
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-300">
                The community comes first
              </p>

              <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                Join the rebellion<span className="text-cyan-300">.</span>
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Connect with fellow Rebels, follow the journey, and be part of
                the community.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <a
                href="https://discord.gg/WFRv5RjhjS"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 text-sm font-extrabold text-[#071019] shadow-[0_0_28px_rgba(103,232,249,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-cyan-200 hover:shadow-[0_0_30px_rgba(103,232,249,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1522]"
              >
                <DiscordIcon />
                Join Discord
                <ArrowIcon />
              </a>

              <a
                href="https://x.com/pengu_rebels"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Pengu Rebels on X"
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.035] text-white transition-all duration-300 hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <XIcon />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom divider */}
        <div className="my-7 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent sm:my-8" />

        {/* Bottom bar */}
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-[11px] leading-5 text-slate-500">
            © {new Date().getFullYear()} Pengu Rebels. All rights reserved.
          </p>

          <a
            href="https://hedera.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-2 transition-colors hover:border-cyan-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span
                aria-hidden="true"
                className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-40 motion-reduce:animate-none"
              />
              <span
                aria-hidden="true"
                className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]"
              />
            </span>

            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Powered by Hedera
            </span>

            <ArrowIcon />
          </a>
        </div>

{/* Pengu Rebels Logo Watermark */}
<div
  aria-hidden="true"
  className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
>
  <img
    src="/hedera-quest/pengu-rebels-logo.png"
    alt=""
    className="h-[280px] w-[280px] object-contain opacity-[0.12] sm:h-[380px] sm:w-[380px] lg:h-[480px] lg:w-[480px]"
  />
</div>

      </div>

      {/* Bottom accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-px w-1/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent"
      />
    </footer>
  );
}