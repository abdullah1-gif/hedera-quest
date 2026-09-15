import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative z-20 overflow-hidden border-t border-white/[0.07] bg-[#08090c]/75 backdrop-blur-xl">

      {/* ===================================================== */}
      {/* BACKGROUND */}
      {/* ===================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute -left-28 -top-24 h-72 w-72 rounded-full bg-blue-500/[0.06] blur-[120px]" />

        <div className="absolute -right-28 bottom-[-100px] h-80 w-80 rounded-full bg-purple-500/[0.055] blur-[130px]" />

        <div className="absolute left-[45%] top-[40%] h-56 w-56 rounded-full bg-cyan-400/[0.025] blur-[110px]" />

        <div className="absolute inset-0 opacity-[0.014] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.35)_65%,rgba(8,9,12,0.8)_100%)]" />

      </div>


      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-6 sm:py-16">

        {/* ===================================================== */}
        {/* MAIN FOOTER */}
        {/* ===================================================== */}

        <div className="grid gap-12 md:grid-cols-[1.5fr_0.7fr_0.7fr] md:gap-10">

          {/* ===================================================== */}
          {/* BRAND */}
          {/* ===================================================== */}

          <div className="max-w-md">

            <Link
              href="/"
              className="group inline-flex items-center gap-3"
            >

              <div className="relative">

                <div className="absolute -inset-1 rounded-2xl bg-cyan-400/[0.06] blur-md transition-all duration-300 group-hover:bg-cyan-400/[0.12]" />

                <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.025] transition-all duration-300 group-hover:border-cyan-400/25 group-hover:bg-cyan-400/[0.05]">

                  <img
                    src="/hedera-quest/logo.png"
                    alt="Pengu Rebels"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                </div>

              </div>


              <div>

                <p className="text-base font-black tracking-tight text-white">
                  Pengu Rebels
                </p>

                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-600">
                  Built on Hedera
                </p>

              </div>

            </Link>


            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-500">
              A community-driven NFT collection built around
              individuality, creativity, and the spirit of
              rebellion in Web3.
            </p>


            {/* ===================================================== */}
            {/* SOCIAL LINKS */}
            {/* ===================================================== */}

            <div className="mt-7 flex items-center gap-3">

              <a
                href="https://x.com/pengu_rebels"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pengu Rebels on X"
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-sm font-black text-slate-400 transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                <span className="transition-transform duration-300 group-hover:scale-110">
                  𝕏
                </span>
              </a>


              <a
                href="https://discord.gg/WFRv5RjhjS"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pengu Rebels Discord"
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-sm font-black text-slate-400 transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/25 hover:bg-purple-400/[0.07] hover:text-purple-300"
              >
                <span className="transition-transform duration-300 group-hover:scale-110">
                  👾
                </span>
              </a>

            </div>

          </div>


          {/* ===================================================== */}
          {/* EXPLORE */}
          {/* ===================================================== */}

          <div>

            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-600">
              Explore
            </p>


            <div className="mt-5 flex flex-col items-start gap-3.5">

              <Link
                href="/"
                className="text-sm font-semibold text-slate-500 transition-all duration-200 hover:translate-x-1 hover:text-white"
              >
                Home
              </Link>

              <Link
                href="/quests"
                className="text-sm font-semibold text-slate-500 transition-all duration-200 hover:translate-x-1 hover:text-blue-400"
              >
                Hedera Quest
              </Link>

              <Link
                href="/leaderboard"
                className="text-sm font-semibold text-slate-500 transition-all duration-200 hover:translate-x-1 hover:text-yellow-400"
              >
                Leaderboard
              </Link>

              <Link
                href="/dashboard"
                className="text-sm font-semibold text-slate-500 transition-all duration-200 hover:translate-x-1 hover:text-cyan-400"
              >
                Dashboard
              </Link>

            </div>

          </div>


          {/* ===================================================== */}
          {/* COMMUNITY */}
          {/* ===================================================== */}

          <div>

            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-600">
              Community
            </p>


            <div className="mt-5 flex flex-col items-start gap-3.5">

              <a
                href="https://x.com/pengu_rebels"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-slate-500 transition-all duration-200 hover:translate-x-1 hover:text-white"
              >
                Follow on X
              </a>

              <a
                href="https://discord.gg/WFRv5RjhjS"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-slate-500 transition-all duration-200 hover:translate-x-1 hover:text-purple-400"
              >
                Join Discord
              </a>

              <a
                href="https://hedera.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-slate-500 transition-all duration-200 hover:translate-x-1 hover:text-blue-400"
              >
                Hedera
              </a>

            </div>

          </div>

        </div>


        {/* ===================================================== */}
        {/* DIVIDER */}
        {/* ===================================================== */}

        <div className="my-10 h-px bg-gradient-to-r from-transparent via-white/[0.09] to-transparent" />


        {/* ===================================================== */}
        {/* BOTTOM */}
        {/* ===================================================== */}

        <div className="flex flex-col gap-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">

          <p className="text-[11px] text-slate-600">
            © 2026 Pengu Rebels. All rights reserved.
          </p>


          <div className="inline-flex items-center justify-center gap-2">

            <span className="relative flex h-1.5 w-1.5">

              <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-50" />

              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />

            </span>

            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
              Built on Hedera
            </span>

          </div>

        </div>

      </div>


      {/* ===================================================== */}
      {/* BOTTOM ACCENT */}
      {/* ===================================================== */}

      <div className="pointer-events-none absolute bottom-0 left-1/2 h-px w-1/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />

    </footer>
  );
}