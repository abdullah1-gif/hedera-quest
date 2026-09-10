"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  xp_reward: number;
  quest_type: string;
};

type SpecialQuestListProps = {
  quests: Quest[];
};

/**
 * Returns the completion period for the current UTC date/week.
 *
 * Daily:
 * daily:2026-09-04
 *
 * Weekly:
 * weekly:2026-W36
 *
 * Permanent:
 * permanent
 */
function getCurrentCompletionPeriod(
  questType: string
): string {
  const now = new Date();

  // DAILY
  if (questType === "daily") {
    const year = now.getUTCFullYear();
    const month = String(
      now.getUTCMonth() + 1
    ).padStart(2, "0");
    const day = String(
      now.getUTCDate()
    ).padStart(2, "0");

    return `daily:${year}-${month}-${day}`;
  }

  // WEEKLY
  if (questType === "weekly") {
    const date = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
      )
    );

    // ISO weekday:
    // Monday = 1
    // Tuesday = 2
    // ...
    // Sunday = 7
    const day = date.getUTCDay() || 7;

    // Move to Thursday of the current ISO week
    date.setUTCDate(
      date.getUTCDate() + 4 - day
    );

    const isoYear = date.getUTCFullYear();

    const yearStart = new Date(
      Date.UTC(isoYear, 0, 1)
    );

    const weekNumber = Math.ceil(
      (
        (
          date.getTime() -
          yearStart.getTime()
        ) /
          86400000 +
          1
      ) / 7
    );

    return `weekly:${isoYear}-W${String(
      weekNumber
    ).padStart(2, "0")}`;
  }

  // PERMANENT
  return "permanent";
}

export default function SpecialQuestList({
  quests,
}: SpecialQuestListProps) {
  const [completedQuestIds, setCompletedQuestIds] =
    useState<string[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadCompletedQuests() {
      setLoading(true);

      try {
        const walletAddress =
          localStorage.getItem(
            "hedera_wallet_address"
          );

        // Wallet not connected
        if (!walletAddress) {
          if (!cancelled) {
            setCompletedQuestIds([]);
          }

          return;
        }

        // Find user
        const { data: user, error: userError } =
          await supabase
            .from("users")
            .select("id")
            .eq(
              "wallet_address",
              walletAddress
            )
            .single();

        if (userError || !user) {
          console.error(
            "Special quest user error:",
            userError
          );

          if (!cancelled) {
            setCompletedQuestIds([]);
          }

          return;
        }

        // Get all completions for this user
        const {
          data: completions,
          error: completionError,
        } = await supabase
          .from("quest_completions")
          .select(
            "quest_id, completion_period"
          )
          .eq("user_id", user.id);

        if (completionError) {
          console.error(
            "Special quest completion error:",
            completionError
          );

          if (!cancelled) {
            setCompletedQuestIds([]);
          }

          return;
        }

        /**
         * Determine which currently displayed quests
         * were completed during their CURRENT period.
         */
        const completedIds = quests
          .filter((quest) => {
            const currentPeriod =
              getCurrentCompletionPeriod(
                quest.quest_type
              );

            return (completions ?? []).some(
              (completion) =>
                completion.quest_id ===
                  quest.id &&
                completion.completion_period ===
                  currentPeriod
            );
          })
          .map((quest) => quest.id);

        if (!cancelled) {
          setCompletedQuestIds(
            completedIds
          );
        }
      } catch (error) {
        console.error(
          "Load special quest completions error:",
          error
        );

        if (!cancelled) {
          setCompletedQuestIds([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCompletedQuests();

    return () => {
      cancelled = true;
    };
  }, [quests]);

  if (loading) {
    return (
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {Array.from({ length: 2 }).map(
          (_, index) => (
            <div
              key={index}
              className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5"
            >
              <div className="animate-pulse space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-6 w-24 rounded-full bg-white/10" />
                  <div className="h-5 w-20 rounded-full bg-white/10" />
                </div>

                <div className="h-7 w-3/4 rounded-lg bg-white/10" />

                <div className="space-y-2">
                  <div className="h-4 w-full rounded bg-white/5" />
                  <div className="h-4 w-5/6 rounded bg-white/5" />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="h-4 w-16 rounded bg-white/5" />
                  <div className="h-10 w-28 rounded-xl bg-white/10" />
                </div>
              </div>
            </div>
          )
        )}
      </div>
    );
  }

  if (quests.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {quests.map((quest) => {
        const completed =
          completedQuestIds.includes(
            quest.id
          );

        const isDaily =
          quest.quest_type === "daily";

        const isWeekly =
          quest.quest_type === "weekly";

        return (
          <div
            key={quest.id}
            className={`group relative overflow-hidden rounded-[1.5rem] border p-5 transition-all duration-300 ${
              completed
                ? "border-emerald-400/20 bg-emerald-400/[0.045] hover:border-emerald-400/30"
                : "border-white/10 bg-white/[0.035] hover:-translate-y-1 hover:border-blue-400/25 hover:bg-white/[0.055]"
            }`}
          >
            {/* Glow */}
            <div
              className={`pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full blur-3xl transition-opacity duration-300 ${
                completed
                  ? "bg-emerald-400/10 opacity-100"
                  : "bg-blue-500/10 opacity-0 group-hover:opacity-100"
              }`}
            />

            <div
              className={`pointer-events-none absolute -bottom-20 -left-16 h-40 w-40 rounded-full blur-3xl ${
                completed
                  ? "bg-cyan-400/5"
                  : "bg-purple-500/5"
              }`}
            />

            <div className="relative">
              {/* Top Row */}
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                    isDaily
                      ? "border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
                      : "border-purple-400/20 bg-purple-400/10 text-purple-300"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {quest.category}
                </span>

                {completed ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                    ✓ Completed
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-blue-400/20 bg-blue-400/10 px-2.5 py-1 text-[11px] font-bold text-blue-300">
                    +{quest.xp_reward} XP
                  </span>
                )}
              </div>

              {/* Quest Icon */}
              <div
                className={`mt-4 flex h-10 w-10 items-center justify-center rounded-xl border text-base font-black ${
                  completed
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-400"
                    : isDaily
                      ? "border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
                      : "border-purple-400/20 bg-purple-400/10 text-purple-300"
                }`}
              >
                {completed
                  ? "✓"
                  : isDaily
                    ? "D"
                    : "W"}
              </div>

              {/* Title */}
              <h3 className="mt-4 text-xl font-black tracking-tight text-white transition-colors group-hover:text-blue-100">
                {quest.title}
              </h3>

              {/* Description */}
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {quest.description}
              </p>

              {/* Meta */}
              <div className="mt-4 flex items-center gap-2.5">
                <span className="rounded-lg border border-white/10 bg-black/20 px-2.5 py-1 text-[11px] font-semibold capitalize text-slate-400">
                  {quest.difficulty}
                </span>

                <span className="h-1 w-1 rounded-full bg-slate-700" />

                <span className="text-[11px] font-medium text-slate-500">
                  {isDaily
                    ? "Resets every day"
                    : isWeekly
                      ? "Resets every week"
                      : "One-time challenge"}
                </span>
              </div>

              {/* Divider */}
              <div className="my-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

              {/* Bottom */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
                    Reward
                  </p>

                  <p
                    className={`mt-0.5 text-sm font-bold ${
                      completed
                        ? "text-emerald-400"
                        : "text-white"
                    }`}
                  >
                    {completed
                      ? "Completed"
                      : `+${quest.xp_reward} XP`}
                  </p>
                </div>

                {completed ? (
                  <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-4 py-2.5 text-xs font-bold text-emerald-400">
                    ✓ Done
                  </div>
                ) : (
                  <Link
                    href={`/quests/${quest.id}`}
                    className="group/button inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white px-4 py-2.5 text-xs font-bold text-slate-950 transition-all duration-200 hover:bg-blue-50 hover:shadow-lg hover:shadow-blue-500/10"
                  >
                    <span>
                      {isDaily
                        ? "Start Daily"
                        : isWeekly
                          ? "Start Weekly"
                          : "Start Quest"}
                    </span>

                    <span className="text-sm transition-transform duration-200 group-hover/button:translate-x-1">
                      →
                    </span>
                  </Link>
                )}
              </div>

              {/* Completion Info */}
              {completed && isDaily && (
                <div className="mt-4 rounded-xl border border-emerald-400/10 bg-emerald-400/[0.035] px-3.5 py-2.5">
                  <p className="text-[11px] leading-5 text-slate-500">
                    Daily challenge completed for
                    today. A new challenge will be
                    available after the next rotation.
                  </p>
                </div>
              )}

              {completed && isWeekly && (
                <div className="mt-4 rounded-xl border border-emerald-400/10 bg-emerald-400/[0.035] px-3.5 py-2.5">
                  <p className="text-[11px] leading-5 text-slate-500">
                    Weekly challenge completed for
                    this week. Check back after the
                    next weekly rotation.
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}