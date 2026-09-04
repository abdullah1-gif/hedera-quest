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
      <div className="mt-6 text-slate-400">
        Loading challenge...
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
            className={`rounded-3xl border p-6 transition ${
              completed
                ? "border-green-500/20 bg-green-500/5"
                : "border-white/10 bg-white/5 hover:bg-white/10"
            }`}
          >
            {/* Top Row */}
            <div className="flex items-center justify-between gap-4">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs capitalize text-slate-300">
                {quest.category}
              </span>

              <span
                className={
                  completed
                    ? "font-semibold text-green-400"
                    : "font-semibold text-white"
                }
              >
                {completed
                  ? "✓ Completed"
                  : `+${quest.xp_reward} XP`}
              </span>
            </div>

            {/* Title */}
            <h3 className="mt-5 text-2xl font-bold">
              {quest.title}
            </h3>

            {/* Description */}
            <p className="mt-3 leading-7 text-slate-400">
              {quest.description}
            </p>

            {/* Bottom Row */}
            <div className="mt-6 flex items-center justify-between gap-4">
              <span className="text-sm capitalize text-slate-500">
                {quest.difficulty}
              </span>

              {completed ? (
                <span className="rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-2.5 text-sm font-semibold text-green-400">
                  ✓ Completed
                </span>
              ) : (
                <Link
                  href={`/quests/${quest.id}`}
                  className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
                >
                  {isDaily
                    ? "Start Daily Quest"
                    : isWeekly
                      ? "Start Weekly Quest"
                      : "Start Quest"}
                </Link>
              )}
            </div>

            {/* Completion Period Info */}
            {completed && isDaily && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs text-slate-500">
                  Daily quest completed for
                  today. A new daily quest will
                  be available after the next
                  rotation.
                </p>
              </div>
            )}

            {completed && isWeekly && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-xs text-slate-500">
                  Weekly quest completed for
                  this week.
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}