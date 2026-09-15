"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import ConnectWallet from "@/components/ConnectWallet";
import MobileConnectWallet from "@/components/MobileConnectWallet";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Quests", href: "/quests" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Profile", href: "/profile" },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function isActivePath(href: string) {
    return href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.07] bg-[#08090c]/80 backdrop-blur-2xl">

      {/* ===================================================== */}
      {/* ANIMATED HEADER BACKGROUND */}
      {/* ===================================================== */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="header-glow-left absolute -left-28 -top-24 h-56 w-[28rem] rounded-full bg-blue-500/[0.055] blur-[110px]" />

        <div className="header-glow-center absolute left-1/2 -top-28 h-48 w-96 -translate-x-1/2 rounded-full bg-cyan-400/[0.035] blur-[110px]" />

        <div className="header-glow-right absolute -right-28 -top-24 h-56 w-[28rem] rounded-full bg-purple-500/[0.05] blur-[110px]" />

        <div className="absolute inset-0 opacity-[0.014] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

      </div>


      <div className="relative mx-auto flex min-h-[68px] max-w-7xl items-center justify-between px-4 sm:h-[80px] sm:px-6 lg:px-8">

        {/* ===================================================== */}
        {/* BRAND */}
        {/* ===================================================== */}

        <Link
          href="/"
          onClick={closeMobileMenu}
          className="group flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3.5"
        >

          {/* LOGO */}

          <div className="relative">

            <div className="absolute -inset-1 rounded-xl bg-cyan-400/[0.07] blur-md transition-all duration-300 group-hover:bg-cyan-400/[0.14] sm:rounded-2xl" />

            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.025] shadow-lg shadow-black/10 transition-all duration-300 group-hover:border-cyan-400/25 group-hover:bg-cyan-400/[0.045] group-hover:shadow-cyan-500/[0.06] sm:h-12 sm:w-12 sm:rounded-2xl">

              <img
                src="/hedera-quest/logo.png"
                alt="Pengu Rebels"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />

            </div>

          </div>


          {/* BRAND TEXT */}

          <div className="hidden sm:block">

            <p className="text-[17px] font-black tracking-tight text-white">
              Pengu Rebels
            </p>

            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.22em] text-slate-600">
              Built on Hedera
            </p>

          </div>

        </Link>


        {/* ===================================================== */}
        {/* DESKTOP NAV */}
        {/* ===================================================== */}

        <nav className="hidden items-center gap-1 rounded-2xl border border-white/[0.07] bg-white/[0.018] p-1.5 shadow-xl shadow-black/10 md:flex">

          {navItems.map((item) => {

            const isActive = isActivePath(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative rounded-xl px-4 py-2.5 text-[14px] font-bold tracking-[-0.01em] transition-all duration-300 ${
                  isActive
                    ? "bg-white/[0.07] text-white shadow-lg shadow-black/10"
                    : "text-slate-500 hover:bg-white/[0.04] hover:text-white"
                }`}
              >

                <span className="relative z-10">
                  {item.label}
                </span>


                {isActive && (
                  <>
                    <span className="absolute inset-x-3 -bottom-1 h-px rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />

                    <span className="absolute left-1/2 top-1/2 -z-0 h-8 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.045] blur-xl" />
                  </>
                )}

              </Link>
            );
          })}

        </nav>


        {/* ===================================================== */}
        {/* RIGHT SIDE */}
        {/* ===================================================== */}

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">

          {/* DESKTOP WALLET */}

          <div className="hidden sm:block">
            <ConnectWallet />
          </div>


          {/* MOBILE WALLET */}

          <div className="block sm:hidden">
            <MobileConnectWallet />
          </div>


          {/* MOBILE MENU */}

          <button
            type="button"
            aria-label={
              mobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 sm:h-11 sm:w-11 ${
              mobileMenuOpen
                ? "border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.06)]"
                : "border-white/[0.08] bg-white/[0.025] text-slate-400 hover:border-white/[0.15] hover:bg-white/[0.05] hover:text-white"
            } md:hidden`}
          >

            <span className="relative flex h-5 w-5 flex-col items-center justify-center">

              <span
                className={`absolute h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
                  mobileMenuOpen
                    ? "rotate-45"
                    : "-translate-y-[6px]"
                }`}
              />

              <span
                className={`absolute h-[2px] w-5 rounded-full bg-current transition-all duration-200 ${
                  mobileMenuOpen
                    ? "scale-0 opacity-0"
                    : "scale-100 opacity-100"
                }`}
              />

              <span
                className={`absolute h-[2px] rounded-full bg-current transition-all duration-300 ${
                  mobileMenuOpen
                    ? "-rotate-45 w-5"
                    : "translate-y-[6px] w-3.5"
                }`}
              />

            </span>

          </button>

        </div>

      </div>


      {/* ===================================================== */}
      {/* MOBILE NAVIGATION */}
      {/* ===================================================== */}

      <div
        className={`relative border-t border-white/[0.055] bg-[#08090c]/90 backdrop-blur-2xl transition-all duration-300 md:hidden ${
          mobileMenuOpen
            ? "max-h-[420px] opacity-100"
            : "max-h-0 overflow-hidden opacity-0"
        }`}
      >

        <nav className="mx-auto max-w-7xl px-4 py-3 sm:px-6">

          <div className="space-y-1.5">

            {navItems.map((item) => {

              const isActive = isActivePath(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 text-sm font-bold transition-all duration-300 ${
                    isActive
                      ? "border-cyan-400/15 bg-cyan-400/[0.06] text-white"
                      : "border-transparent text-slate-500 hover:border-white/[0.06] hover:bg-white/[0.03] hover:text-white"
                  }`}
                >

                  <span className="flex items-center gap-3">

                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                          : "bg-slate-700"
                      }`}
                    />

                    {item.label}

                  </span>


                  <span
                    className={`text-base transition-all duration-300 ${
                      isActive
                        ? "translate-x-0 text-cyan-400"
                        : "text-slate-700"
                    }`}
                  >
                    →
                  </span>

                </Link>
              );
            })}

          </div>


          {/* MOBILE WALLET AREA */}

          <div className="mt-3 border-t border-white/[0.055] pt-3">

            <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.018] px-4 py-3">

              <div>

                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
                  Wallet
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Connect to access your profile
                </p>

              </div>


              <div className="sm:hidden">
                <MobileConnectWallet />
              </div>

            </div>

          </div>

        </nav>

      </div>


      {/* ===================================================== */}
      {/* BOTTOM ACCENT */}
      {/* ===================================================== */}

      <div className="pointer-events-none absolute bottom-0 left-1/2 h-px w-1/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />


      {/* ===================================================== */}
      {/* HEADER ANIMATION */}
      {/* ===================================================== */}

      <style jsx>{`
        .header-glow-left {
          animation: headerFloatLeft 16s ease-in-out infinite;
          will-change: transform;
        }

        .header-glow-center {
          animation: headerFloatCenter 20s ease-in-out infinite alternate;
          will-change: transform;
        }

        .header-glow-right {
          animation: headerFloatRight 18s ease-in-out infinite;
          will-change: transform;
        }

        @keyframes headerFloatLeft {
          0%,
          100% {
            transform: translate3d(0, 0, 0);
          }

          50% {
            transform: translate3d(65px, 25px, 0);
          }
        }

        @keyframes headerFloatCenter {
          0% {
            transform: translate3d(-50%, 0, 0) scale(1);
          }

          100% {
            transform: translate3d(-50%, 35px, 0) scale(1.08);
          }
        }

        @keyframes headerFloatRight {
          0%,
          100% {
            transform: translate3d(0, 0, 0);
          }

          50% {
            transform: translate3d(-60px, 30px, 0);
          }
        }

        @media (max-width: 639px) {
          .header-glow-left {
            animation-duration: 12s;
          }

          .header-glow-center {
            animation-duration: 15s;
          }

          .header-glow-right {
            animation-duration: 13s;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .header-glow-left,
          .header-glow-center,
          .header-glow-right {
            animation: none;
          }
        }
      `}</style>

    </header>
  );
}