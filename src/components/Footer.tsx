import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative z-20 border-t border-white/[0.07] bg-[#02040c]">

      {/* Ambient glow */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute left-[15%] top-0 h-40 w-72 rounded-full bg-blue-500/[0.045] blur-[100px]" />

        <div className="absolute right-[10%] bottom-0 h-40 w-72 rounded-full bg-purple-500/[0.04] blur-[100px]" />

      </div>


      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-6 sm:py-16">

        {/* ===================================================== */}
        {/* MAIN FOOTER */}
        {/* ===================================================== */}

        <div className="grid gap-10 md:grid-cols-[1.4fr_0.7fr_0.7fr]">

          {/* Brand */}

          <div className="max-w-sm">

            <Link
              href="/"
              className="group inline-flex items-center gap-3"
            >

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06] text-xl transition duration-200 group-hover:border-cyan-400/30 group-hover:bg-cyan-400/[0.1]">
                <img
                src="/hedera-quest/logo.png"
                alt="Pengu Rebel"
                className="h-full w-full object-cover"
              />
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


            <p className="mt-5 text-sm leading-7 text-slate-500">
              A community-driven NFT collection built around
              individuality, creativity, and the spirit of
              rebellion in Web3.
            </p>


            {/* Social Links */}

            <div className="mt-6 flex items-center gap-3">

              <a
                href="https://x.com/pengu_rebels"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pengu Rebels on X"
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-sm font-black text-slate-400 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                <span className="transition-transform duration-200 group-hover:scale-110">
                  𝕏
                </span>
              </a>


              <a
                href="https://discord.gg/WFRv5RjhjS"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pengu Rebels Discord"
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-sm font-black text-slate-400 transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400/25 hover:bg-purple-400/[0.07] hover:text-purple-300"
              >
                <span className="transition-transform duration-200 group-hover:scale-110">
                  👾
                </span>
              </a>

            </div>

          </div>


          {/* Explore */}

          <div>

            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
              Explore
            </p>

            <div className="mt-5 flex flex-col items-start gap-3">

              <Link
                href="/"
                className="text-sm font-semibold text-slate-500 transition hover:text-white"
              >
                Home
              </Link>

              <Link
                href="/quests"
                className="text-sm font-semibold text-slate-500 transition hover:text-blue-400"
              >
                Hedera Quest
              </Link>

              <Link
                href="/leaderboard"
                className="text-sm font-semibold text-slate-500 transition hover:text-yellow-400"
              >
                Leaderboard
              </Link>

              <Link
                href="/dashboard"
                className="text-sm font-semibold text-slate-500 transition hover:text-cyan-400"
              >
                Dashboard
              </Link>

            </div>

          </div>


          {/* Community */}

          <div>

            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
              Community
            </p>

            <div className="mt-5 flex flex-col items-start gap-3">

              <a
                href="https://x.com/pengu_rebels"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-slate-500 transition hover:text-white"
              >
                Follow on X
              </a>

              <a
                href="https://discord.gg/WFRv5RjhjS"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-slate-500 transition hover:text-purple-400"
              >
                Join Discord
              </a>

              <a
                href="https://hedera.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-slate-500 transition hover:text-blue-400"
              >
                Hedera
              </a>

            </div>

          </div>

        </div>


        {/* ===================================================== */}
        {/* DIVIDER */}
        {/* ===================================================== */}

        <div className="my-10 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />


        {/* ===================================================== */}
        {/* BOTTOM */}
        {/* ===================================================== */}

        <div className="flex flex-col gap-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">

          <p className="text-[11px] text-slate-600">
            © 2026 Pengu Rebels. All rights reserved.
          </p>


          <div className="flex items-center justify-center gap-2">

            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />

            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
              Built on Hedera
            </span>

          </div>

        </div>

      </div>

    </footer>
  );
}