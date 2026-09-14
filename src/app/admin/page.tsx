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
      window.localStorage.getItem("hedera_wallet_address")?.trim() || "";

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

      const questsResult = await questsResponse.json().catch(() => null);
      const achievementsResult =
        await achievementsResponse.json().catch(() => null);

      const questsLoaded =
        questsResponse.ok &&
        questsResult?.success === true &&
        Array.isArray(questsResult?.quests);

      const achievementsLoaded =
        achievementsResponse.ok &&
        achievementsResult?.success === true &&
        Array.isArray(achievementsResult?.achievements);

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
    ? `${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)}`
    : "";

  return (
    <main className="min-h-screen overflow-hidden bg-[#020617] text-white">
      {/* Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-180px] top-[-180px] h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />

        <div className="absolute right-[-180px] top-[20%] h-[420px] w-[420px] rounded-full bg-purple-500/10 blur-[120px]" />

        <div className="absolute bottom-[-220px] left-[30%] h-[420px] w-[420px] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Top Navigation */}
        <nav className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-xl transition group-hover:border-cyan-400/40 group-hover:bg-cyan-400/15">
              🐧
            </div>

            <div>
              <div className="text-sm font-semibold text-white">
                Pengu Rebels
              </div>

              <div className="text-xs text-slate-500">
                Admin Panel
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/quests"
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              View Quests
            </Link>

            <Link
              href="/"
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              Website
            </Link>
          </div>
        </nav>

        {/* Hero */}
        <section className="mb-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
            Pengu Rebels Admin
          </div>

          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Admin{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Dashboard
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
              Manage quests, achievements and the core
              Pengu Rebels platform from one place.
            </p>
          </div>

          {/* Wallet */}
          <div className="mt-7 inline-flex max-w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 backdrop-blur-xl">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-sm">
              ◉
            </div>

            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Connected Wallet
              </div>

              <div className="mt-0.5 truncate font-mono text-sm text-cyan-300">
                {walletAddress
                  ? shortWallet
                  : "No wallet connected"}
              </div>
            </div>

            <div
              className={`ml-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                walletAddress
                  ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
                  : "bg-amber-400"
              }`}
            />
          </div>
        </section>

        {/* Stats */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          {/* Quests */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5 backdrop-blur-xl transition hover:border-cyan-400/20">
            <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-cyan-400/10 blur-2xl transition group-hover:bg-cyan-400/15" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Quests
                </p>

                <p className="mt-2 text-3xl font-bold text-white">
                  {loadingStats
                    ? "—"
                    : stats.quests !== null
                    ? stats.quests
                    : "—"}
                </p>

                {!loadingStats &&
                  stats.quests === null && (
                    <p className="mt-1 text-xs text-slate-600">
                      Stats unavailable
                    </p>
                  )}
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/10 text-2xl">
                🎯
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5 backdrop-blur-xl transition hover:border-purple-400/20">
            <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-purple-400/10 blur-2xl transition group-hover:bg-purple-400/15" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Achievements
                </p>

                <p className="mt-2 text-3xl font-bold text-white">
                  {loadingStats
                    ? "—"
                    : stats.achievements !== null
                    ? stats.achievements
                    : "—"}
                </p>

                {!loadingStats &&
                  stats.achievements === null && (
                    <p className="mt-1 text-xs text-slate-600">
                      Stats unavailable
                    </p>
                  )}
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-purple-400/10 bg-purple-400/10 text-2xl">
                🏆
              </div>
            </div>
          </div>
        </section>

        {/* Stats Status */}
        {walletAddress &&
          !loadingStats &&
          !statsAvailable && (
            <div className="mb-8 flex items-center gap-3 rounded-2xl border border-amber-400/10 bg-amber-400/5 px-4 py-3 text-sm text-amber-300/80">
              <span className="text-base">ⓘ</span>

              <span>
                Dashboard statistics are temporarily
                unavailable. Management tools remain
                accessible.
              </span>
            </div>
          )}

        {/* Management */}
        <section>
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Platform Management
            </p>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Manage Your Platform
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {/* Quest Management */}
            <Link
              href="/admin/quests"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]/90 p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-[#111c32]"
            >
              <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl transition duration-500 group-hover:bg-cyan-400/15" />

              <div className="relative">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/10 text-2xl">
                    🎯
                  </div>

                  <span className="rounded-full border border-emerald-400/10 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                    Active
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-white">
                  Quest Management
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Create, edit, activate, deactivate and
                  delete quests. Manage quiz questions and
                  availability settings.
                </p>

                <div className="mt-6 flex items-center justify-between">
                  <span className="text-sm font-semibold text-cyan-300 transition group-hover:text-cyan-200">
                    Manage Quests
                  </span>

                  <span className="text-lg text-cyan-400 transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>

            {/* Achievements */}
            <Link
              href="/admin/achievements"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]/90 p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-purple-400/30 hover:bg-[#111c32]"
            >
              <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-purple-400/10 blur-3xl transition duration-500 group-hover:bg-purple-400/15" />

              <div className="relative">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/10 bg-purple-400/10 text-2xl">
                    🏆
                  </div>

                  <span className="rounded-full border border-emerald-400/10 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                    Active
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-white">
                  Achievements
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Create, edit and delete achievements.
                  Configure quest, XP and category-based
                  requirements.
                </p>

                <div className="mt-6 flex items-center justify-between">
                  <span className="text-sm font-semibold text-purple-300 transition group-hover:text-purple-200">
                    Manage Achievements
                  </span>

                  <span className="text-lg text-purple-400 transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>

            {/* Players */}
<Link
  href="/admin/players"
  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]/90 p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 hover:bg-[#111c32]"
>
  <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl transition duration-500 group-hover:bg-emerald-400/15" />

  <div className="relative">
    <div className="mb-6 flex items-center justify-between">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/10 bg-emerald-400/10 text-2xl">
        👥
      </div>

      <span className="rounded-full border border-emerald-400/10 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
        Active
      </span>
    </div>

    <h3 className="text-xl font-semibold text-white">
      Players
    </h3>

    <p className="mt-2 text-sm leading-6 text-slate-400">
      View player activity, XP, levels, reputation,
      avatars and quest history.
    </p>

    <div className="mt-6 flex items-center justify-between">
      <span className="text-sm font-semibold text-emerald-300 transition group-hover:text-emerald-200">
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

        {/* Admin Access */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/10">
                🔐
              </div>

              <div>
                <h2 className="font-semibold text-white">
                  Admin Access
                </h2>

                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
                  This dashboard is intended for the
                  configured administrator wallet.
                </p>
              </div>
            </div>

            <div
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${
                walletAddress
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                  : "border-amber-400/20 bg-amber-400/10 text-amber-300"
              }`}
            >
              {walletAddress
                ? "● Wallet Connected"
                : "● Wallet Not Connected"}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 border-t border-white/5 pt-6 text-center text-xs text-slate-600">
          Pengu Rebels Admin Panel · Hedera Quest
        </footer>
      </div>
    </main>
  );
}