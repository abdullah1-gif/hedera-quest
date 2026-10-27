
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
    <header className="sticky top-3 z-50 mx-3 w-auto overflow-visible rounded-2xl border border-white/[0.10] bg-[#08090c]/90 shadow-[0_8px_40px_rgba(0,0,0,0.25)] backdrop-blur-2xl sm:top-4 sm:mx-6 sm:rounded-3xl lg:mx-auto lg:max-w-[1400px]">
      {/* Ambient background */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        aria-hidden="true"
      >
        <div className="absolute -left-28 -top-24 h-56 w-[28rem] rounded-full bg-blue-500/[0.07] blur-[110px]" />
        <div className="absolute left-1/2 -top-28 h-48 w-96 -translate-x-1/2 rounded-full bg-cyan-400/[0.045] blur-[110px]" />
        <div className="absolute -right-28 -top-24 h-56 w-[28rem] rounded-full bg-purple-500/[0.06] blur-[110px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:70px_70px]" />

        <div className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />
      </div>

      {/* Main header content */}
      <div className="relative mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:min-h-[76px] sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          aria-label="Pengu Rebels home"
          className="group flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3.5"
        >
          <div className="relative shrink-0">
            <div className="absolute -inset-1.5 rounded-2xl bg-cyan-400/[0.08] blur-lg transition-all duration-300 group-hover:bg-cyan-400/[0.16]" />

            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/[0.12] bg-white/[0.035] shadow-lg shadow-black/10 transition-all duration-300 group-hover:border-cyan-400/30 sm:h-12 sm:w-12 sm:rounded-2xl">
              <img
                src="/hedera-quest/logo.png"
                alt="Pengu Rebels"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </div>

          <div className="hidden sm:block">
            <p className="text-[17px] font-black tracking-tight text-white">
              Pengu Rebels
            </p>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.22em] text-slate-500">
              Built on Hedera
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-1.5 shadow-xl shadow-black/10 md:flex"
        >
          {navItems.map((item) => {
            const isActive = isActivePath(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`group relative rounded-xl border px-3 py-2.5 text-[12px] font-bold tracking-[-0.01em] transition-all duration-300 lg:px-4 lg:text-[13px] ${
                  isActive
                    ? "border-white/[0.06] bg-white/[0.07] text-white shadow-lg shadow-black/10"
                    : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="relative z-10">{item.label}</span>

                {isActive && (
                  <>
                    <span className="absolute inset-x-3 -bottom-[7px] h-px rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
                    <span className="absolute left-1/2 top-1/2 -z-0 h-8 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.045] blur-xl" />
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Wallet and mobile menu */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="hidden sm:block">
            <div className="rounded-xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/[0.06] to-blue-500/[0.025] p-[1px] transition-all duration-300 hover:border-cyan-300/40 hover:shadow-[0_0_22px_rgba(34,211,238,0.08)]">
              <div className="rounded-[11px] bg-[#090e15]/95">
                <ConnectWallet />
              </div>
            </div>
          </div>

          <div className="sm:hidden">
            <MobileConnectWallet />
          </div>

          <button
            type="button"
            aria-label={
              mobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 sm:h-11 sm:w-11 md:hidden ${
              mobileMenuOpen
                ? "border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-300"
                : "border-white/[0.08] bg-white/[0.025] text-slate-400 hover:border-white/[0.15] hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            <span
              className="relative flex h-5 w-5 flex-col items-center justify-center"
              aria-hidden="true"
            >
              <span
                className={`absolute h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
                  mobileMenuOpen ? "rotate-45" : "-translate-y-[6px]"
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

      {/* Mobile navigation */}
      <div
        id="mobile-navigation"
        aria-hidden={!mobileMenuOpen}
        className={`relative rounded-b-2xl border-t border-white/[0.055] bg-[#08090c]/95 backdrop-blur-2xl transition-all duration-300 sm:rounded-b-3xl md:hidden ${
          mobileMenuOpen
            ? "max-h-[440px] opacity-100"
            : "max-h-0 overflow-hidden border-t-transparent opacity-0"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto max-w-7xl px-4 py-3 sm:px-6"
        >
          <div className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = isActivePath(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  aria-current={isActive ? "page" : undefined}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 text-sm font-bold transition-all duration-300 ${
                    isActive
                      ? "border-cyan-400/15 bg-cyan-400/[0.06] text-white"
                      : "border-transparent text-slate-400 hover:border-white/[0.06] hover:bg-white/[0.03] hover:text-white"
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
                        : "text-slate-600"
                    }`}
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-3 border-t border-white/[0.055] pt-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
                  Wallet
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Connect to access your profile
                </p>
              </div>

              <MobileConnectWallet />
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}