"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getLevelProgress } from "@/lib/levelUtils";
import { getLevelTitle } from "@/lib/levelTitles";
import Achievements from "@/components/Achievements";
import Footer from "@/components/Footer";

type User = {
  id: string;
  wallet_address: string;
  username: string | null;
  avatar_url: string | null;
  xp: number;
  level: number;
  reputation: number;
};

type CompletedQuest = {
  id: string;
  completed_at: string;
  completion_period: string;
  quests: {
    title: string;
    category: string;
    difficulty: string;
    xp_reward: number;
  } | null;
};

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);

  const [completedQuests, setCompletedQuests] = useState<
    CompletedQuest[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const walletAddress = localStorage.getItem(
          "hedera_wallet_address"
        );

        if (!walletAddress) {
          setError(
            "Please connect your HashPack wallet first."
          );
          setLoading(false);
          return;
        }

        // Load user profile
        const { data: userData, error: userError } =
          await supabase
            .from("users")
            .select(
              "id, wallet_address, username, avatar_url, xp, level, reputation"
            )
            .eq("wallet_address", walletAddress)
            .single();

        if (userError) {
          console.error(
            "User dashboard error:",
            userError
          );

          setError("Could not load your profile.");
          setLoading(false);
          return;
        }

        setUser(userData);

        // Load completed quests
        const {
          data: completions,
          error: completionError,
        } = await supabase
          .from("quest_completions")
          .select(`
            id,
            completed_at,
            completion_period,
            quests (
              title,
              category,
              difficulty,
              xp_reward
            )
          `)
          .eq("user_id", userData.id)
          .order("completed_at", {
            ascending: false,
          });

        if (completionError) {
          console.error(
            "Completed quests error:",
            completionError
          );
        } else {
          setCompletedQuests(
            (completions as unknown as CompletedQuest[]) ?? []
          );
        }
      } catch (err) {
        console.error("Dashboard error:", err);

        setError("Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  // Loading
  if (loading) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-220px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-500/[0.07] blur-[150px]" />

          <div className="absolute right-[-160px] top-[30%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.05] blur-[140px]" />

          <div className="absolute bottom-[-180px] left-[20%] h-[380px] w-[380px] rounded-full bg-cyan-400/[0.035] blur-[130px]" />

          <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <div className="animate-pulse">
            <div className="h-3 w-28 rounded-full bg-white/[0.08]" />

            <div className="mt-5 h-11 w-52 rounded-xl bg-white/[0.07]" />

            <div className="mt-4 h-4 w-80 max-w-full rounded-full bg-white/[0.05]" />

            <div className="mt-10 h-52 rounded-[2rem] border border-white/[0.06] bg-white/[0.025]" />

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="h-28 rounded-2xl bg-white/[0.025]" />
              <div className="h-28 rounded-2xl bg-white/[0.025]" />
              <div className="h-28 rounded-2xl bg-white/[0.025]" />
            </div>

            <div className="mt-5 h-72 rounded-[2rem] bg-white/[0.025]" />
          </div>
        </div>
      </main>
    );
  }

  // Error / wallet not connected
  if (error || !user) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-220px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-500/[0.07] blur-[150px]" />

          <div className="absolute right-[-160px] top-[30%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.05] blur-[140px]" />

          <div className="absolute bottom-[-180px] left-[20%] h-[380px] w-[380px] rounded-full bg-cyan-400/[0.035] blur-[130px]" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center justify-center px-5 py-20 sm:px-6">
          <div className="w-full max-w-md overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#0a0c11]/85 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06] text-3xl">
              👛
            </div>

            <h1 className="mt-6 text-2xl font-black tracking-tight">
              Wallet Required
            </h1>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              {error ||
                "Please connect your wallet first."}
            </p>

            <Link
              href="/"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-black text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-50"
            >
              Go to Quests
              <span>→</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // XP / Level information
  const {
    currentLevel,
    nextLevel,
    progress,
    xpIntoLevel,
    xpNeededForLevel,
    xpRemaining,
  } = getLevelProgress(user.xp);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
      {/* Background */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-260px] h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-blue-500/[0.065] blur-[150px]" />

        <div className="absolute left-[-180px] top-[30%] h-[440px] w-[440px] rounded-full bg-cyan-400/[0.04] blur-[140px]" />

        <div className="absolute right-[-180px] top-[40%] h-[480px] w-[480px] rounded-full bg-purple-500/[0.05] blur-[150px]" />

        <div className="absolute bottom-[-220px] left-[30%] h-[420px] w-[420px] rounded-full bg-blue-500/[0.025] blur-[140px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.3)_55%,rgba(8,9,12,0.8)_100%)]" />
      </div>

      <section className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* HEADER */}

        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.045] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_9px_rgba(34,211,238,0.65)]" />

            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-300">
              Your Profile
            </span>
          </div>

          <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-[-0.04em] sm:text-5xl">
            Dashboard
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
            Track your Hedera Quest progress, XP,
            reputation and achievements.
          </p>
        </div>

        {/* PROFILE HERO */}

        <div className="relative mt-9 overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#0a0c11]/75 p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-7">
          <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-blue-500/[0.07] blur-[100px]" />

          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-purple-500/[0.05] blur-[100px]" />

          <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />

          <div className="relative flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
            {/* PROFILE INFO */}

            <div className="min-w-0">
              <div className="flex items-center gap-4">
                {/* PROFILE PHOTO */}

                <Link
                  href="/profile"
                  className="group relative shrink-0"
                  aria-label="View profile"
                >
                  <div className="absolute -inset-1.5 rounded-full bg-gradient-to-br from-blue-500/30 via-cyan-400/10 to-purple-500/30 opacity-70 blur-md transition duration-300 group-hover:opacity-100" />

                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={
                        user.username ||
                        "Pengu Rebel profile"
                      }
                      className="relative h-16 w-16 rounded-full border border-white/[0.15] object-cover shadow-xl transition duration-300 group-hover:scale-[1.03] sm:h-[72px] sm:w-[72px]"
                    />
                  ) : (
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/[0.1] bg-gradient-to-br from-white/[0.08] to-white/[0.025] text-2xl shadow-xl transition duration-300 group-hover:scale-[1.03] sm:h-[72px] sm:w-[72px] sm:text-3xl">
                      🐧
                    </div>
                  )}

                  <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0a0c11] bg-emerald-400 text-[8px] font-black text-slate-950">
                    ✓
                  </span>
                </Link>

                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">
                    Quest Explorer
                  </p>

                  <p className="mt-1 truncate text-lg font-black text-white">
                    {user.username
                      ? `@${user.username}`
                      : "Pengu Explorer"}
                  </p>

                  <Link
                    href="/profile"
                    className="mt-1 inline-flex text-[10px] font-semibold text-slate-600 transition hover:text-cyan-300"
                  >
                    View profile →
                  </Link>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-700">
                  Connected Wallet
                </p>

                <p className="mt-1.5 break-all font-mono text-[11px] text-slate-500 sm:text-xs">
                  {user.wallet_address}
                </p>
              </div>
            </div>

            {/* LEVEL */}

            <div className="relative shrink-0 overflow-hidden rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.045] px-8 py-5 text-center">
              <div className="pointer-events-none absolute inset-0 bg-cyan-400/[0.025] blur-xl" />

              <div className="relative">
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-300/65">
                  Level
                </p>

                <p className="mt-1 text-4xl font-black tracking-tight text-white">
                  {currentLevel.level}
                </p>

                <p className="mt-1 text-sm font-bold text-cyan-300">
                  {getLevelTitle(currentLevel.level)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* STATS */}

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {/* XP */}

          <div className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-300 hover:border-blue-400/15 hover:bg-white/[0.04]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-blue-500/[0.09] blur-2xl opacity-0 transition-opacity group-hover:opacity-100" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">
                  Total XP
                </p>

                <p className="mt-2 text-3xl font-black tracking-tight">
                  {user.xp}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-400/[0.06] text-lg text-blue-300">
                ✦
              </div>
            </div>
          </div>

          {/* QUESTS */}

          <div className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-300 hover:border-purple-400/15 hover:bg-white/[0.04]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-purple-500/[0.09] blur-2xl opacity-0 transition-opacity group-hover:opacity-100" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">
                  Quests Completed
                </p>

                <p className="mt-2 text-3xl font-black tracking-tight">
                  {completedQuests.length}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/15 bg-purple-400/[0.06] text-lg text-purple-300">
                ✓
              </div>
            </div>
          </div>

          {/* REPUTATION */}

          <div className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-300 hover:border-cyan-400/15 hover:bg-white/[0.04]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-cyan-500/[0.09] blur-2xl opacity-0 transition-opacity group-hover:opacity-100" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">
                  Reputation
                </p>

                <p className="mt-2 text-3xl font-black tracking-tight">
                  {user.reputation}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.06] text-lg text-cyan-300">
                ◆
              </div>
            </div>
          </div>
        </div>

        {/* XP PROGRESS */}

        <div className="relative mt-5 overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#0a0c11]/70 p-6 shadow-2xl shadow-black/15 backdrop-blur-2xl sm:p-7">
          <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-blue-500/[0.07] blur-[100px]" />

          <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-purple-500/[0.05] blur-[100px]" />

          <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent" />

          <div className="relative">
            {/* TOP */}

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-700">
                  Current Rank
                </p>

                <div className="mt-3 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06]">
                    {user.avatar_url ? (
                      <img
                        src={user.avatar_url}
                        alt={
                          user.username ||
                          "Pengu Rebel"
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl">
                        🐧
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-xl font-black tracking-tight sm:text-2xl">
                      {getLevelTitle(
                        currentLevel.level
                      )}
                    </h2>

                    <p className="mt-1 text-xs font-medium text-slate-600">
                      Level {currentLevel.level}
                    </p>
                  </div>
                </div>
              </div>

              <div className="sm:text-right">
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-700">
                  Total XP
                </p>

                <p className="mt-1 text-3xl font-black tracking-tight text-white">
                  {user.xp}
                  <span className="ml-1 text-sm font-bold text-cyan-300">
                    XP
                  </span>
                </p>
              </div>
            </div>

            {/* PROGRESS HEADER */}

            <div className="mt-7 flex items-center justify-between gap-4 text-xs sm:text-sm">
              <span className="font-semibold text-slate-400">
                {nextLevel
                  ? `Level ${currentLevel.level} → Level ${nextLevel.level}`
                  : "Maximum Level"}
              </span>

              <span className="font-bold text-cyan-300">
                {nextLevel
                  ? `${xpIntoLevel} / ${xpNeededForLevel} XP`
                  : "MAX"}
              </span>
            </div>

            {/* PROGRESS BAR */}

            <div className="relative mt-3 h-3 overflow-hidden rounded-full border border-white/[0.05] bg-white/[0.06]">
              <div
                className="relative h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 transition-all duration-1000 ease-out"
                style={{
                  width: `${progress}%`,
                }}
              >
                <div className="absolute right-0 top-0 h-full w-16 bg-white/20 blur-md" />
              </div>
            </div>

            {/* PROGRESS DETAILS */}

            <div className="mt-4 flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
              <span className="text-slate-600">
                {nextLevel
                  ? `${xpIntoLevel} XP earned in this level`
                  : "You have reached the maximum level"}
              </span>

              <span className="font-semibold text-slate-400">
                {nextLevel
                  ? `${xpRemaining} XP until ${getLevelTitle(
                      nextLevel.level
                    )}`
                  : "🏆 Max Level"}
              </span>
            </div>

            {/* NEXT LEVEL */}

            {nextLevel && (
              <div className="mt-5 rounded-2xl border border-white/[0.06] bg-black/[0.12] px-4 py-3.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-400/15 bg-purple-400/[0.06] text-sm text-purple-300">
                      ↑
                    </div>

                    <div>
                      <p className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-700">
                        Next Rank
                      </p>

                      <p className="mt-0.5 text-sm font-bold text-white">
                        {getLevelTitle(
                          nextLevel.level
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-700">
                      Required XP
                    </p>

                    <p className="mt-0.5 text-sm font-bold text-purple-300">
                      {nextLevel.xp} XP
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ACHIEVEMENTS */}

        <Achievements userId={user.id} />

        {/* COMPLETED QUESTS */}

        <div className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-700">
                Your Activity
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-tight">
                Completed Quests
              </h2>
            </div>

            {completedQuests.length > 0 && (
              <div className="rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5">
                <p className="text-[10px] font-semibold text-slate-500">
                  {completedQuests.length} completed
                </p>
              </div>
            )}
          </div>

          {/* NO QUESTS */}

          {completedQuests.length === 0 ? (
            <div className="relative mt-5 overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-white/[0.025] p-8 text-center backdrop-blur-xl">
              <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-blue-500/[0.07] blur-3xl" />

              <div className="relative">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06] text-2xl">
                  🐧
                </div>

                <p className="mt-4 text-sm text-slate-500">
                  You haven't completed any quests
                  yet.
                </p>

                <Link
                  href="/"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-black text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-50"
                >
                  Explore Quests
                  <span>→</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {completedQuests.map((completion) => {
                if (!completion.quests) {
                  return (
                    <div
                      key={completion.id}
                      className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"
                    >
                      <p className="text-sm text-slate-500">
                        Quest information unavailable.
                      </p>
                    </div>
                  );
                }

                const category =
                  completion.quests.category.toLowerCase();

                const questIcon =
                  category.includes("transaction")
                    ? "⚡"
                    : category.includes("nft")
                      ? "🖼️"
                      : category.includes("defi")
                        ? "💱"
                        : category.includes(
                            "explorer"
                          )
                          ? "🔎"
                          : "🐧";

                const period =
                  completion.completion_period ||
                  "permanent";

                const isDaily =
                  period.startsWith("daily:");

                const isWeekly =
                  period.startsWith("weekly:");

                const isPermanent =
                  period === "permanent";

                const periodLabel = isDaily
                  ? "Daily Quest"
                  : isWeekly
                    ? "Weekly Quest"
                    : "Permanent Quest";

                return (
                  <div
                    key={completion.id}
                    className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-white/[0.025] p-5 backdrop-blur-xl transition-all duration-300 hover:border-cyan-400/15 hover:bg-white/[0.04] sm:p-6"
                  >
                    <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-cyan-400/[0.05] blur-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-xl transition-all duration-300 group-hover:scale-105 group-hover:border-cyan-400/15">
                          {questIcon}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-base font-black text-white sm:text-lg">
                            {completion.quests.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <span className="rounded-full border border-cyan-400/10 bg-cyan-400/[0.045] px-2.5 py-1 text-[9px] font-bold capitalize text-cyan-300">
                              {completion.quests.category}
                            </span>

                            <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[9px] font-bold capitalize text-slate-500">
                              {completion.quests.difficulty}
                            </span>

                            <span className="rounded-full border border-purple-400/10 bg-purple-400/[0.045] px-2.5 py-1 text-[9px] font-bold text-purple-300">
                              {periodLabel}
                            </span>
                          </div>

                          <p className="mt-2.5 text-[10px] text-slate-700">
                            Completed{" "}
                            {new Date(
                              completion.completed_at
                            ).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-5 sm:flex-col sm:items-end sm:gap-1">
                        <div className="text-left sm:text-right">
                          <p className="text-base font-black text-white">
                            +
                            {
                              completion
                                .quests
                                .xp_reward
                            }{" "}
                            <span className="text-xs text-cyan-300">
                              XP
                            </span>
                          </p>

                          <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-700">
                            Reward
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] text-[10px]">
                            ✓
                          </span>

                          Completed
                        </div>
                      </div>
                    </div>

                    {!isPermanent && (
                      <div className="relative mt-4 border-t border-white/[0.06] pt-3">
                        <p className="text-[9px] leading-5 text-slate-700">
                          {isDaily
                            ? "Completed as part of today's daily rotation."
                            : "Completed as part of this week's rotation."}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}