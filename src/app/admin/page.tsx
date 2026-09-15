"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type DashboardStats = {
  quests: number | null;
  achievements: number | null;
};

export default function AdminPage() {
  const [walletAddress, setWalletAddress] = useState("");
  const [stats, setStats] = useState<DashboardStats>({
    quests: null,
    achievements: null,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [statsAvailable, setStatsAvailable] = useState(true);

  useEffect(() => {
    const wallet =
      window.localStorage
        .getItem("hedera_wallet_address")
        ?.trim() || "";

    setWalletAddress(wallet);

    if (wallet) {
      loadDashboardStats(wallet);
    } else {
      setLoadingStats(false);
      setStatsAvailable(false);
    }
  }, []);

  async function loadDashboardStats(wallet: string) {
    try {
      setLoadingStats(true);

      const encodedWallet = encodeURIComponent(wallet);

      const [questsResponse, achievementsResponse] =
        await Promise.all([
          fetch(
            `/api/admin/quests?walletAddress=${encodedWallet}`,
            {
              method: "GET",
              cache: "no-store",
            }
          ),

          fetch(
            `/api/admin/achievements?walletAddress=${encodedWallet}`,
            {
              method: "GET",
              cache: "no-store",
            }
          ),
        ]);

      const questsResult =
        await questsResponse.json().catch(() => null);

      const achievementsResult =
        await achievementsResponse
          .json()
          .catch(() => null);

      const questsLoaded =
        questsResponse.ok &&
        questsResult?.success === true &&
        Array.isArray(questsResult?.quests);

      const achievementsLoaded =
        achievementsResponse.ok &&
        achievementsResult?.success === true &&
        Array.isArray(
          achievementsResult?.achievements
        );

      setStats({
        quests: questsLoaded
          ? questsResult.quests.length
          : null,

        achievements: achievementsLoaded
          ? achievementsResult.achievements.length
          : null,
      });

      setStatsAvailable(
        questsLoaded || achievementsLoaded
      );

      if (!questsLoaded) {
        console.warn(
          "Admin quest stats could not be loaded."
        );
      }

      if (!achievementsLoaded) {
        console.warn(
          "Admin achievement stats could not be loaded."
        );
      }
    } catch (error) {
      console.error(
        "Failed to load admin dashboard stats:",
        error
      );

      setStats({
        quests: null,
        achievements: null,
      });

      setStatsAvailable(false);
    } finally {
      setLoadingStats(false);
    }
  }

  const shortWallet = walletAddress
    ? `${walletAddress.slice(
        0,
        8
      )}...${walletAddress.slice(-6)}`
    : "";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
      {/* ================================= */}
      {/* BACKGROUND */}
      {/* ================================= */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-48 -top-48 h-[520px] w-[520px] rounded-full bg-cyan-500/[0.07] blur-[150px]" />

        <div className="absolute right-[-200px] top-[18%] h-[540px] w-[540px] rounded-full bg-purple-500/[0.065] blur-[160px]" />

        <div className="absolute bottom-[-260px] left-[28%] h-[520px] w-[520px] rounded-full bg-blue-500/[0.045] blur-[150px]" />

        <div className="absolute left-[40%] top-[45%] h-[300px] w-[300px] rounded-full bg-cyan-400/[0.025] blur-[130px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.3)_58%,rgba(8,9,12,0.85)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        {/* ================================= */}
        {/* TOP NAVIGATION */}
        {/* ================================= */}

        <nav className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="group flex items-center gap-3"
          >
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.055] shadow-lg shadow-cyan-500/[0.04] transition duration-200 group-hover:border-cyan-400/30 group-hover:bg-cyan-400/[0.09]">
              <img
                src="/hedera-quest/logo.png"
                alt="Pengu Rebels"
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <div className="text-sm font-black tracking-tight text-white">
                Pengu Rebels
              </div>

              <div className="mt-0.5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-700">
                Admin Panel
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/quests"
              className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5 text-xs font-bold text-slate-500 transition duration-200 hover:border-cyan-400/15 hover:bg-cyan-400/[0.045] hover:text-cyan-300"
            >
              View Quests
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5 text-xs font-bold text-slate-500 transition duration-200 hover:border-white/15 hover:bg-white/[0.05] hover:text-white"
            >
              Website
            </Link>
          </div>
        </nav>

        {/* ================================= */}
        {/* HERO */}
        {/* ================================= */}

        <section className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.055] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />

            <span className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-300">
              Pengu Rebels Admin
            </span>
          </div>

          <div className="mt-6 max-w-3xl">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-700">
              Platform Control Center
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
              Admin{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Dashboard
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
              Manage quests, achievements and the core
              Pengu Rebels platform from one place.
            </p>
          </div>

          {/* WALLET */}

          <div className="mt-7 inline-flex max-w-full items-center gap-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0a0c11]/75 px-4 py-3.5 shadow-xl shadow-black/10 backdrop-blur-2xl">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/[0.055]">
              <span className="text-xs text-cyan-300">
                ◉
              </span>
            </div>

            <div className="min-w-0">
              <div className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-700">
                Connected Wallet
              </div>

              <div className="mt-1 truncate font-mono text-xs text-cyan-300 sm:text-sm">
                {walletAddress
                  ? shortWallet
                  : "No wallet connected"}
              </div>
            </div>

            <div
              className={`ml-1 h-2 w-2 shrink-0 rounded-full ${
                walletAddress
                  ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
                  : "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.4)]"
              }`}
            />
          </div>
        </section>

        {/* ================================= */}
        {/* STATS */}
        {/* ================================= */}

        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          {/* QUESTS */}

          <div className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-[#0a0c11]/75 p-5 shadow-xl shadow-black/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-0.5 hover:border-cyan-400/15">
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-400/[0.055] blur-[70px] transition duration-500 group-hover:bg-cyan-400/[0.09]" />

            <div className="absolute left-0 top-0 h-px w-24 bg-gradient-to-r from-cyan-400/50 to-transparent" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-700">
                  Platform
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-500">
                  Total Quests
                </p>

                <p className="mt-2 text-4xl font-black tracking-tight text-white">
                  {loadingStats
                    ? "—"
                    : stats.quests !== null
                    ? stats.quests
                    : "—"}
                </p>

                {!loadingStats &&
                  stats.quests === null && (
                    <p className="mt-1 text-[10px] text-slate-700">
                      Stats unavailable
                    </p>
                  )}
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.055] text-2xl shadow-lg shadow-cyan-500/[0.03] transition duration-300 group-hover:scale-105">
                🎯
              </div>
            </div>
          </div>

          {/* ACHIEVEMENTS */}

          <div className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-[#0a0c11]/75 p-5 shadow-xl shadow-black/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-0.5 hover:border-purple-400/15">
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-purple-400/[0.055] blur-[70px] transition duration-500 group-hover:bg-purple-400/[0.09]" />

            <div className="absolute left-0 top-0 h-px w-24 bg-gradient-to-r from-purple-400/50 to-transparent" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-700">
                  Platform
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-500">
                  Total Achievements
                </p>

                <p className="mt-2 text-4xl font-black tracking-tight text-white">
                  {loadingStats
                    ? "—"
                    : stats.achievements !== null
                    ? stats.achievements
                    : "—"}
                </p>

                {!loadingStats &&
                  stats.achievements === null && (
                    <p className="mt-1 text-[10px] text-slate-700">
                      Stats unavailable
                    </p>
                  )}
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/10 bg-purple-400/[0.055] text-2xl shadow-lg shadow-purple-500/[0.03] transition duration-300 group-hover:scale-105">
                🏆
              </div>
            </div>
          </div>
        </section>

        {/* ================================= */}
        {/* STATS STATUS */}
        {/* ================================= */}

        {walletAddress &&
          !loadingStats &&
          !statsAvailable && (
            <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-400/10 bg-amber-400/[0.035] px-4 py-3.5 text-xs leading-6 text-amber-300/70">
              <span className="mt-0.5 text-sm">
                ⓘ
              </span>

              <span>
                Dashboard statistics are temporarily
                unavailable. Management tools remain
                accessible.
              </span>
            </div>
          )}

        {/* ================================= */}
        {/* MANAGEMENT */}
        {/* ================================= */}

        <section>
          <div className="mb-5">
            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-700">
              Platform Management
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
              Manage Your Platform
            </h2>

            <p className="mt-1 text-xs text-slate-600">
              Configure the core systems powering Hedera Quest.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* QUEST MANAGEMENT */}

            <Link
              href="/admin/quests"
              className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-[#0a0c11]/80 p-6 shadow-xl shadow-black/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/20 hover:bg-[#0b0e14]"
            >
              <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-cyan-400/[0.055] blur-[80px] transition duration-500 group-hover:bg-cyan-400/[0.09]" />

              <div className="absolute left-0 top-0 h-px w-28 bg-gradient-to-r from-cyan-400/50 to-transparent" />

              <div className="relative">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.055] text-2xl shadow-lg shadow-cyan-500/[0.03] transition duration-300 group-hover:scale-105">
                    🎯
                  </div>

                  <span className="rounded-full border border-emerald-400/10 bg-emerald-400/[0.045] px-3 py-1 text-[8px] font-black uppercase tracking-[0.16em] text-emerald-300">
                    Active
                  </span>
                </div>

                <h3 className="text-xl font-black tracking-tight text-white">
                  Quest Management
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Create, edit, activate, deactivate and
                  delete quests. Manage quiz questions and
                  availability settings.
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.05] pt-4">
                  <span className="text-xs font-black text-cyan-300">
                    Manage Quests
                  </span>

                  <span className="text-lg text-cyan-400 transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>

            {/* ACHIEVEMENTS */}

            <Link
              href="/admin/achievements"
              className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-[#0a0c11]/80 p-6 shadow-xl shadow-black/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-purple-400/20 hover:bg-[#0b0e14]"
            >
              <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-purple-400/[0.055] blur-[80px] transition duration-500 group-hover:bg-purple-400/[0.09]" />

              <div className="absolute left-0 top-0 h-px w-28 bg-gradient-to-r from-purple-400/50 to-transparent" />

              <div className="relative">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/10 bg-purple-400/[0.055] text-2xl shadow-lg shadow-purple-500/[0.03] transition duration-300 group-hover:scale-105">
                    🏆
                  </div>

                  <span className="rounded-full border border-emerald-400/10 bg-emerald-400/[0.045] px-3 py-1 text-[8px] font-black uppercase tracking-[0.16em] text-emerald-300">
                    Active
                  </span>
                </div>

                <h3 className="text-xl font-black tracking-tight text-white">
                  Achievements
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Create, edit and delete achievements.
                  Configure quest, XP and category-based
                  requirements.
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.05] pt-4">
                  <span className="text-xs font-black text-purple-300">
                    Manage Achievements
                  </span>

                  <span className="text-lg text-purple-400 transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>

            {/* PLAYERS */}

            <Link
              href="/admin/players"
              className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-[#0a0c11]/80 p-6 shadow-xl shadow-black/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-emerald-400/20 hover:bg-[#0b0e14]"
            >
              <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-emerald-400/[0.045] blur-[80px] transition duration-500 group-hover:bg-emerald-400/[0.075]" />

              <div className="absolute left-0 top-0 h-px w-28 bg-gradient-to-r from-emerald-400/50 to-transparent" />

              <div className="relative">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.055] text-2xl shadow-lg shadow-emerald-500/[0.03] transition duration-300 group-hover:scale-105">
                    👥
                  </div>

                  <span className="rounded-full border border-emerald-400/10 bg-emerald-400/[0.045] px-3 py-1 text-[8px] font-black uppercase tracking-[0.16em] text-emerald-300">
                    Active
                  </span>
                </div>

                <h3 className="text-xl font-black tracking-tight text-white">
                  Players
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  View player activity, XP, levels,
                  reputation, avatars and quest history.
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.05] pt-4">
                  <span className="text-xs font-black text-emerald-300">
                    Manage Players
                  </span>

                  <span className="text-lg text-emerald-400 transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* ================================= */}
        {/* ADMIN ACCESS */}
        {/* ================================= */}

        <section className="mt-8 overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-[#0a0c11]/75 shadow-xl shadow-black/10 backdrop-blur-2xl">
          <div className="absolute left-0 h-px w-32 bg-gradient-to-r from-cyan-400/40 to-transparent" />

          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/[0.055]">
                🔐
              </div>

              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-700">
                  Security
                </p>

                <h2 className="mt-1 font-black text-white">
                  Admin Access
                </h2>

                <p className="mt-1 max-w-xl text-xs leading-6 text-slate-600">
                  This dashboard is intended for the
                  configured administrator wallet.
                </p>
              </div>
            </div>

            <div
              className={`shrink-0 rounded-full border px-4 py-2 text-[9px] font-black uppercase tracking-[0.14em] ${
                walletAddress
                  ? "border-emerald-400/15 bg-emerald-400/[0.045] text-emerald-300"
                  : "border-amber-400/15 bg-amber-400/[0.045] text-amber-300"
              }`}
            >
              {walletAddress
                ? "● Wallet Connected"
                : "● Wallet Not Connected"}
            </div>
          </div>
        </section>

        {/* ================================= */}
        {/* FOOTER */}
        {/* ================================= */}

        <footer className="mt-10 border-t border-white/[0.05] pt-6 text-center">
          <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-700">
            Pengu Rebels Admin Panel · Hedera Quest
          </p>
        </footer>
      </div>
    </main>
  );
}