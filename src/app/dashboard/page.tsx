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
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <p className="text-slate-400">
            Loading your dashboard...
          </p>
        </div>
      </main>
    );
  }

  // Error / wallet not connected
  if (error || !user) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/5 p-8">
            <div className="text-4xl">
              👛
            </div>

            <h1 className="mt-5 text-2xl font-bold">
              Wallet Required
            </h1>

            <p className="mt-3 text-slate-400">
              {error ||
                "Please connect your wallet first."}
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-slate-950"
            >
              Go to Quests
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
    <main className="min-h-screen bg-slate-950 text-white">
      {/* NAVBAR */}
      <nav className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-xl font-bold"
          >
            Hedera Quest
          </Link>

          <Link
            href="/"
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
          >
            Quests
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-12">
        {/* HEADER */}
        <p className="text-sm text-slate-400">
          Your Profile
        </p>

        <h1 className="mt-2 text-4xl font-bold">
          Dashboard
        </h1>

        <p className="mt-3 text-slate-400">
          Track your Hedera Quest progress, XP and
          reputation.
        </p>

        {/* PROFILE */}
        <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-400">
                Wallet
              </p>

              <p className="mt-2 break-all font-mono text-sm">
                {user.wallet_address}
              </p>

              {user.username && (
                <p className="mt-2 text-sm text-slate-500">
                  @{user.username}
                </p>
              )}
            </div>

            {/* LEVEL */}
            <div className="rounded-2xl bg-white/10 px-8 py-5 text-center">
              <p className="text-xs text-slate-400">
                LEVEL
              </p>

              <p className="mt-1 text-3xl font-bold">
                {currentLevel.level}
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-300">
                {getLevelTitle(currentLevel.level)}
              </p>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {/* XP */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Total XP
            </p>

            <p className="mt-2 text-3xl font-bold">
              {user.xp}
            </p>
          </div>

          {/* QUESTS */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Quests Completed
            </p>

            <p className="mt-2 text-3xl font-bold">
              {completedQuests.length}
            </p>
          </div>

          {/* REPUTATION */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Reputation
            </p>

            <p className="mt-2 text-3xl font-bold">
              {user.reputation}
            </p>
          </div>
        </div>

        {/* XP PROGRESS */}
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            {/* CURRENT RANK */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Current Rank
              </p>

              <div className="mt-3 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-3xl">
                  🐧
                </div>

                <div>
                  <h2 className="text-2xl font-bold">
                    {getLevelTitle(
                      currentLevel.level
                    )}
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Level {currentLevel.level}
                  </p>
                </div>
              </div>
            </div>

            {/* TOTAL XP */}
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Total XP
              </p>

              <p className="mt-1 text-3xl font-black">
                {user.xp} XP
              </p>
            </div>
          </div>

          {/* PROGRESS HEADER */}
          <div className="mt-8 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-300">
              {nextLevel
                ? `Level ${currentLevel.level} → Level ${nextLevel.level}`
                : "Maximum Level"}
            </span>

            <span className="font-semibold text-slate-300">
              {nextLevel
                ? `${xpIntoLevel} / ${xpNeededForLevel} XP`
                : "MAX"}
            </span>
          </div>

          {/* PROGRESS BAR */}
          <div className="mt-3 h-4 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-white transition-all duration-1000 ease-out"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          {/* PROGRESS DETAILS */}
          <div className="mt-4 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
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
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    Next Rank
                  </p>

                  <p className="mt-1 font-semibold">
                    {getLevelTitle(
                      nextLevel.level
                    )}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    Required XP
                  </p>

                  <p className="mt-1 font-semibold">
                    {nextLevel.xp} XP
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ACHIEVEMENTS */}
        <Achievements userId={user.id} />

        {/* COMPLETED QUESTS */}
        <div className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Your Activity
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Completed Quests
              </h2>
            </div>

            {completedQuests.length > 0 && (
              <p className="text-sm text-slate-500">
                {completedQuests.length} completed
              </p>
            )}
          </div>

          {/* NO QUESTS */}
          {completedQuests.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
              <div className="text-4xl">
                🐧
              </div>

              <p className="mt-4 text-slate-400">
                You haven't completed any quests
                yet.
              </p>

              <Link
                href="/"
                className="mt-5 inline-block rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
              >
                Explore Quests
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {completedQuests.map((completion) => {
                // Quest data missing
                if (!completion.quests) {
                  return (
                    <div
                      key={completion.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-6"
                    >
                      <p className="text-slate-400">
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
                    className="group rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:border-white/20 hover:bg-white/[0.07] sm:p-6"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      {/* LEFT SIDE */}
                      <div className="flex min-w-0 items-start gap-4">
                        {/* QUEST ICON */}
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-2xl transition group-hover:scale-105">
                          {questIcon}
                        </div>

                        {/* QUEST INFO */}
                        <div className="min-w-0">
                          <h3 className="truncate text-lg font-bold sm:text-xl">
                            {completion.quests.title}
                          </h3>

                          {/* BADGES */}
                          <div className="mt-2 flex flex-wrap gap-2">
                            {/* CATEGORY */}
                            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium capitalize text-slate-300">
                              {completion.quests.category}
                            </span>

                            {/* DIFFICULTY */}
                            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium capitalize text-slate-300">
                              {completion.quests.difficulty}
                            </span>

                            {/* QUEST TYPE */}
                            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium text-slate-300">
                              {periodLabel}
                            </span>
                          </div>

                          {/* COMPLETION DATE */}
                          <p className="mt-3 text-xs text-slate-500">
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
                          <p className="text-lg font-bold text-white">
                            +
                            {
                              completion
                                .quests
                                .xp_reward
                            }{" "}
                            XP
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Reward
                          </p>
                        </div>

                        {/* COMPLETED STATUS */}
                        <div className="flex items-center gap-2 text-xs font-medium text-green-400">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500/10">
                            ✓
                          </span>

                          Completed
                        </div>
                      </div>
                    </div>

                    {/* PERIOD DETAILS */}
                    {!isPermanent && (
                      <div className="mt-5 border-t border-white/10 pt-4">
                        <p className="text-xs text-slate-500">
                          {isDaily
                            ? "This quest was completed as part of today's daily rotation."
                            : "This quest was completed as part of this week's rotation."}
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