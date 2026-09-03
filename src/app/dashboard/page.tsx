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
          setError("Please connect your HashPack wallet first.");
          setLoading(false);
          return;
        }

        const { data: userData, error: userError } =
          await supabase
            .from("users")
            .select(
              "id, wallet_address, username, xp, level, reputation"
            )
            .eq("wallet_address", walletAddress)
            .single();

        if (userError) {
          console.error("User dashboard error:", userError);
          setError("Could not load your profile.");
          setLoading(false);
          return;
        }

        setUser(userData);

        const { data: completions, error: completionError } =
          await supabase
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
          setCompletedQuests((completions as unknown as CompletedQuest[]) ?? []);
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

  if (error || !user) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/5 p-8">
            <div className="text-4xl">👛</div>

            <h1 className="mt-5 text-2xl font-bold">
              Wallet Required
            </h1>

            <p className="mt-3 text-slate-400">
              {error || "Please connect your wallet first."}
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
        <p className="text-sm text-slate-400">
          Your Profile
        </p>

        <h1 className="mt-2 text-4xl font-bold">
          Dashboard
        </h1>

        <p className="mt-3 text-slate-400">
          Track your Hedera Quest progress, XP and reputation.
        </p>

        {/* Profile */}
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

        {/* Stats */}
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Total XP
            </p>

            <p className="mt-2 text-3xl font-bold">
              {user.xp}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Quests Completed
            </p>

            <p className="mt-2 text-3xl font-bold">
              {completedQuests.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Reputation
            </p>

            <p className="mt-2 text-3xl font-bold">
              {user.reputation}
            </p>
          </div>
        </div>

       {/* XP Progress */}
<div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
  <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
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
            {getLevelTitle(currentLevel.level)}
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Level {currentLevel.level}
          </p>
        </div>
      </div>
    </div>

    <div className="sm:text-right">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
        Total XP
      </p>

      <p className="mt-1 text-3xl font-black">
        {user.xp} XP
      </p>
    </div>
  </div>

  {/* Progress Header */}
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

  {/* Progress Bar */}
  <div className="mt-3 h-4 overflow-hidden rounded-full bg-white/10">
    <div
      className="h-full rounded-full bg-white transition-all duration-1000 ease-out"
      style={{
        width: `${progress}%`,
      }}
    />
  </div>

  {/* Progress Details */}
  <div className="mt-4 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
    <span className="text-slate-500">
      {nextLevel
        ? `${xpIntoLevel} XP earned in this level`
        : "You have reached the maximum level"}
    </span>

    <span className="font-semibold text-slate-300">
      {nextLevel
        ? `${xpRemaining} XP until ${getLevelTitle(nextLevel.level)}`
        : "🏆 Max Level"}
    </span>
  </div>

  {/* Next Level Preview */}
  {nextLevel && (
    <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Next Rank
          </p>

          <p className="mt-1 font-semibold">
            {getLevelTitle(nextLevel.level)}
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

{/* Achievements */}

<Achievements userId={user.id} />

        {/* Completed Quests */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold">
            Completed Quests
          </h2>

          {completedQuests.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
              <p className="text-slate-400">
                You haven't completed any quests yet.
              </p>

              <Link
                href="/"
                className="mt-5 inline-block rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950"
              >
                Explore Quests
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {completedQuests.map((completion) => (
                <div
                  key={completion.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6"
                >
                  {completion.quests ? (
                    <>
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h3 className="text-xl font-semibold">
                            {completion.quests.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
                              {completion.quests.category}
                            </span>

                            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
                              {completion.quests.difficulty}
                            </span>
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="font-semibold">
                            +{completion.quests.xp_reward} XP
                          </p>

                         <p className="mt-1 text-xs text-slate-500">
  {new Date(completion.completed_at).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  )}
</p>
{completion.completion_period !== "permanent" && (
  <p className="mt-1 text-xs font-medium text-slate-400">
    {completion.completion_period.startsWith("daily:")
      ? "Daily Quest"
      : "Weekly Quest"}
  </p>
)}
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-slate-400">
                      Quest information unavailable.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}