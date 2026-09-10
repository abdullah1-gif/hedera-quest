"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getLevelProgress } from "@/lib/levelUtils";
import { getLevelTitle } from "@/lib/levelTitles";
import Achievements from "@/components/Achievements";

type User = {
  id: string;
  wallet_address: string;
  username: string | null;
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
              "id, wallet_address, username, xp, level, reputation"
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
      <main className="min-h-screen bg-[#020617] text-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="animate-pulse">
            <div className="h-4 w-24 rounded bg-white/10" />
            <div className="mt-4 h-10 w-48 rounded-xl bg-white/10" />

            <div className="mt-10 h-48 rounded-[2rem] border border-white/10 bg-white/[0.03]" />

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="h-28 rounded-2xl bg-white/[0.03]" />
              <div className="h-28 rounded-2xl bg-white/[0.03]" />
              <div className="h-28 rounded-2xl bg-white/[0.03]" />
            </div>

            <div className="mt-5 h-64 rounded-[2rem] bg-white/[0.03]" />
          </div>
        </div>
      </main>
    );
  }

  // Error / wallet not connected
  if (error || !user) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#020617] text-white">
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-20 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl" />

        <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-20">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.045] p-8 text-center shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-400/10 text-3xl">
              👛
            </div>

            <h1 className="mt-6 text-2xl font-black">
              Wallet Required
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              {error ||
                "Please connect your wallet first."}
            </p>

            <Link
              href="/"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-blue-50"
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
    <main className="relative min-h-screen overflow-hidden bg-[#020617] text-white">
      {/* Background Glows */}
      <div className="pointer-events-none fixed -left-40 top-20 h-96 w-96 rounded-full bg-blue-500/[0.07] blur-3xl" />
      <div className="pointer-events-none fixed -right-40 top-1/3 h-96 w-96 rounded-full bg-purple-500/[0.06] blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-500/[0.035] blur-3xl" />

      {/* NAVBAR */}
      <nav className="relative z-10 border-b border-white/[0.07] bg-slate-950/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="text-lg font-black tracking-tight transition hover:text-blue-300"
          >
            Hedera Quest
          </Link>

          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-blue-400/20 hover:bg-blue-400/10 hover:text-white"
          >
            <span>←</span>
            <span>Quests</span>
          </Link>
        </div>
      </nav>

      <section className="relative z-10 mx-auto max-w-6xl px-6 py-10 sm:py-12">
        {/* HEADER */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-400/[0.07] px-3 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300">
              Your Profile
            </span>
          </div>

          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Dashboard
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
            Track your Hedera Quest progress, XP,
            reputation and achievements.
          </p>
        </div>

        {/* PROFILE HERO */}
        <div className="relative mt-8 overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-black/10 backdrop-blur-xl sm:p-7">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-purple-500/[0.07] blur-3xl" />

          <div className="relative flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
            {/* WALLET */}
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-400/10 text-xl">
                  🐧
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                    Quest Explorer
                  </p>

                  <p className="mt-1 text-lg font-black text-white">
                    {user.username
                      ? `@${user.username}`
                      : "Pengu Explorer"}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
                  Connected Wallet
                </p>

                <p className="mt-1.5 break-all font-mono text-xs text-slate-400 sm:text-sm">
                  {user.wallet_address}
                </p>
              </div>
            </div>

            {/* LEVEL */}
            <div className="relative shrink-0 rounded-2xl border border-blue-400/15 bg-blue-400/[0.06] px-8 py-5 text-center">
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-blue-400/[0.03] blur-xl" />

              <div className="relative">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-300/70">
                  Level
                </p>

                <p className="mt-1 text-4xl font-black tracking-tight text-white">
                  {currentLevel.level}
                </p>

                <p className="mt-1 text-sm font-bold text-blue-300">
                  {getLevelTitle(currentLevel.level)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {/* XP */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-blue-400/20 hover:bg-white/[0.05]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-blue-500/10 blur-2xl opacity-0 transition group-hover:opacity-100" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                  Total XP
                </p>

                <p className="mt-2 text-3xl font-black">
                  {user.xp}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-400/10 text-lg">
                ✦
              </div>
            </div>
          </div>

          {/* QUESTS */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-purple-400/20 hover:bg-white/[0.05]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-purple-500/10 blur-2xl opacity-0 transition group-hover:opacity-100" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                  Quests Completed
                </p>

                <p className="mt-2 text-3xl font-black">
                  {completedQuests.length}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/15 bg-purple-400/10 text-lg">
                ✓
              </div>
            </div>
          </div>

          {/* REPUTATION */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-cyan-400/20 hover:bg-white/[0.05]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-cyan-500/10 blur-2xl opacity-0 transition group-hover:opacity-100" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                  Reputation
                </p>

                <p className="mt-2 text-3xl font-black">
                  {user.reputation}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/10 text-lg">
                ◆
              </div>
            </div>
          </div>
        </div>

        {/* XP PROGRESS */}
        <div className="relative mt-5 overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-black/10 backdrop-blur-xl sm:p-7">
          <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-blue-500/[0.08] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-purple-500/[0.06] blur-3xl" />

          <div className="relative">
            {/* TOP */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                  Current Rank
                </p>

                <div className="mt-3 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-400/10 text-2xl">
                    🐧
                  </div>

                  <div>
                    <h2 className="text-xl font-black sm:text-2xl">
                      {getLevelTitle(
                        currentLevel.level
                      )}
                    </h2>

                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Level {currentLevel.level}
                    </p>
                  </div>
                </div>
              </div>

              <div className="sm:text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                  Total XP
                </p>

                <p className="mt-1 text-3xl font-black text-white">
                  {user.xp}
                  <span className="ml-1 text-sm font-bold text-blue-300">
                    XP
                  </span>
                </p>
              </div>
            </div>

            {/* PROGRESS HEADER */}
            <div className="mt-7 flex items-center justify-between gap-4 text-xs sm:text-sm">
              <span className="font-semibold text-slate-300">
                {nextLevel
                  ? `Level ${currentLevel.level} → Level ${nextLevel.level}`
                  : "Maximum Level"}
              </span>

              <span className="font-bold text-blue-300">
                {nextLevel
                  ? `${xpIntoLevel} / ${xpNeededForLevel} XP`
                  : "MAX"}
              </span>
            </div>

            {/* PROGRESS BAR */}
            <div className="relative mt-3 h-3 overflow-hidden rounded-full border border-white/5 bg-white/[0.07]">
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
              <span className="text-slate-500">
                {nextLevel
                  ? `${xpIntoLevel} XP earned in this level`
                  : "You have reached the maximum level"}
              </span>

              <span className="font-semibold text-slate-300">
                {nextLevel
                  ? `${xpRemaining} XP until ${getLevelTitle(
                      nextLevel.level
                    )}`
                  : "🏆 Max Level"}
              </span>
            </div>

            {/* NEXT LEVEL */}
            {nextLevel && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-black/10 px-4 py-3.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-400/15 bg-purple-400/10 text-sm">
                      ↑
                    </div>

                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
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
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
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
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                Your Activity
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-tight">
                Completed Quests
              </h2>
            </div>

            {completedQuests.length > 0 && (
              <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                <p className="text-[11px] font-semibold text-slate-400">
                  {completedQuests.length} completed
                </p>
              </div>
            )}
          </div>

          {/* NO QUESTS */}
          {completedQuests.length === 0 ? (
            <div className="relative mt-5 overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.035] p-8 text-center">
              <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl" />

              <div className="relative">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-400/10 text-2xl">
                  🐧
                </div>

                <p className="mt-4 text-sm text-slate-400">
                  You haven't completed any quests
                  yet.
                </p>

                <Link
                  href="/"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  Explore Quests
                  <span>→</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {completedQuests.map((completion) => {
                // Quest data missing
                if (!completion.quests) {
                  return (
                    <div
                      key={completion.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.035] p-5"
                    >
                      <p className="text-sm text-slate-400">
                        Quest information unavailable.
                      </p>
                    </div>
                  );
                }

                const category =
                  completion.quests.category.toLowerCase();

                // Quest icon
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

                // Completion period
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
                    className="group relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5 transition-all duration-300 hover:border-blue-400/20 hover:bg-white/[0.055] sm:p-6"
                  >
                    <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-500/[0.06] blur-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      {/* LEFT SIDE */}
                      <div className="flex min-w-0 items-start gap-4">
                        {/* QUEST ICON */}
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-xl transition duration-300 group-hover:scale-105 group-hover:border-blue-400/20">
                          {questIcon}
                        </div>

                        {/* QUEST INFO */}
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-black text-white sm:text-lg">
                            {completion.quests.title}
                          </h3>

                          {/* BADGES */}
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {/* CATEGORY */}
                            <span className="rounded-full border border-blue-400/10 bg-blue-400/[0.06] px-2.5 py-1 text-[10px] font-semibold capitalize text-blue-300">
                              {completion.quests.category}
                            </span>

                            {/* DIFFICULTY */}
                            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold capitalize text-slate-400">
                              {completion.quests.difficulty}
                            </span>

                            {/* QUEST TYPE */}
                            <span className="rounded-full border border-purple-400/10 bg-purple-400/[0.06] px-2.5 py-1 text-[10px] font-semibold text-purple-300">
                              {periodLabel}
                            </span>
                          </div>

                          {/* COMPLETION DATE */}
                          <p className="mt-2.5 text-[11px] text-slate-600">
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

                      {/* RIGHT SIDE */}
                      <div className="flex shrink-0 items-center justify-between gap-5 sm:flex-col sm:items-end sm:gap-1">
                        {/* XP */}
                        <div className="text-left sm:text-right">
                          <p className="text-base font-black text-white">
                            +
                            {
                              completion
                                .quests
                                .xp_reward
                            }{" "}
                            <span className="text-xs text-blue-300">
                              XP
                            </span>
                          </p>

                          <p className="mt-0.5 text-[10px] text-slate-600">
                            Reward
                          </p>
                        </div>

                        {/* COMPLETED STATUS */}
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-emerald-400/15 bg-emerald-400/10 text-[10px]">
                            ✓
                          </span>

                          Completed
                        </div>
                      </div>
                    </div>

                    {/* PERIOD DETAILS */}
                    {!isPermanent && (
                      <div className="relative mt-4 border-t border-white/[0.07] pt-3">
                        <p className="text-[10px] leading-5 text-slate-600">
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
    </main>
  );
}