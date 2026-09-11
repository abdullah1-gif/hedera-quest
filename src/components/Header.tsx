"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ConnectWallet from "@/components/ConnectWallet";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Quests", href: "/quests" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Profile", href: "/profile" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#03050d]/90 backdrop-blur-2xl">
      {/* HEADER GLOW */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-20 h-48 w-96 rounded-full bg-cyan-500/[0.07] blur-[90px]" />
        <div className="absolute left-1/2 -top-24 h-40 w-80 -translate-x-1/2 rounded-full bg-blue-500/[0.045] blur-[100px]" />
        <div className="absolute -right-24 -top-20 h-48 w-96 rounded-full bg-purple-500/[0.055] blur-[90px]" />
      </div>

      <div className="relative mx-auto flex h-[80px] max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
        {/* =========================
            BRAND
        ========================= */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3.5"
        >
          {/* LOGO */}
          <div className="relative">
            <div className="absolute -inset-1 rounded-2xl bg-cyan-400/10 blur-md transition-all duration-300 group-hover:bg-cyan-400/20" />

            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/[0.12] to-blue-500/[0.06] text-2xl shadow-lg shadow-cyan-500/[0.05] transition-all duration-300 group-hover:border-cyan-400/35 group-hover:from-cyan-400/[0.18] group-hover:to-blue-500/[0.1]">
              <img
                src="/hedera-quest/logo.png"
                alt="Pengu Rebel"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* BRAND TEXT */}
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <p className="text-[17px] font-black tracking-tight text-white">
                Pengu Rebels
              </p>
            </div>

            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.22em] text-slate-500">
              Built on Hedera
            </p>
          </div>
        </Link>

        {/* =========================
            DESKTOP NAV
        ========================= */}
        <nav className="hidden items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-1.5 shadow-xl shadow-black/10 md:flex">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative rounded-xl px-4 py-2.5 text-[14px] font-bold tracking-[-0.01em] transition-all duration-200 ${
                  isActive
                    ? "bg-white/[0.08] text-white shadow-lg shadow-black/10"
                    : "text-slate-400 hover:bg-white/[0.045] hover:text-white"
                }`}
              >
                <span className="relative z-10">{item.label}</span>

                {isActive && (
                  <>
                    <span className="absolute inset-x-3 -bottom-1 h-px rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />

                    <span className="absolute left-1/2 top-1/2 -z-0 h-8 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.06] blur-xl" />
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* =========================
            RIGHT SIDE
        ========================= */}
        <div className="flex items-center gap-2.5">
          {/* ACTUAL CONNECT WALLET COMPONENT */}
          <div className="hidden sm:block">
            <ConnectWallet />
          </div>

          {/* MOBILE MENU */}
          <button
            type="button"
            aria-label="Open navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.035] text-slate-300 transition-all duration-200 hover:border-cyan-400/25 hover:bg-white/[0.06] hover:text-white md:hidden"
          >
            <span className="flex flex-col gap-1.5">
              <span className="block h-[2px] w-5 rounded-full bg-current" />
              <span className="block h-[2px] w-5 rounded-full bg-current" />
              <span className="block h-[2px] w-3.5 rounded-full bg-current" />
            </span>
          </button>
        </div>
      </div>

      {/* BOTTOM ACCENT LINE */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-px w-1/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />
    </header>
  );
}
