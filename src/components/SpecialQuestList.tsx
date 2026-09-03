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

function getCurrentCompletionPeriod(questType: string) {
  const now = new Date();

  if (questType === "daily") {
    return `daily:${now.toISOString().slice(0, 10)}`;
  }

  if (questType === "weekly") {
    const tempDate = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
      )
    );

    const day = tempDate.getUTCDay();

    const daysToThursday = day === 0 ? 4 : 4 - day;

    tempDate.setUTCDate(
      tempDate.getUTCDate() + daysToThursday
    );

    const year = tempDate.getUTCFullYear();

    const firstThursday = new Date(
      Date.UTC(year, 0, 4)
    );

    const firstThursdayDay = firstThursday.getUTCDay();

    const firstWeekThursday = new Date(firstThursday);

    firstWeekThursday.setUTCDate(
      firstThursday.getUTCDate() +
        (4 - firstThursdayDay)
    );

    const weekNumber =
      Math.floor(
        (tempDate.getTime() - firstWeekThursday.getTime()) /
          (7 * 24 * 60 * 60 * 1000)
      ) + 1;

    return `weekly:${year}-W${String(
      weekNumber
    ).padStart(2, "0")}`;
  }

  return "permanent";
}

export default function SpecialQuestList({
  quests,
}: SpecialQuestListProps) {
  const [completedQuestIds, setCompletedQuestIds] =
    useState<string[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCompletedQuests() {
      try {
        const walletAddress = localStorage.getItem(
          "hedera_wallet_address"
        );

        if (!walletAddress) {
          setCompletedQuestIds([]);
          return;
        }

        const { data: user, error: userError } =
          await supabase
            .from("users")
            .select("id")
            .eq("wallet_address", walletAddress)
            .single();

        if (userError || !user) {
          setCompletedQuestIds([]);
          return;
        }

        const questPeriods = quests.map((quest) => ({
          id: quest.id,
          period: getCurrentCompletionPeriod(quest.quest_type),
        }));

        const { data: completions, error } =
          await supabase
            .from("quest_completions")
            .select("quest_id, completion_period")
            .eq("user_id", user.id);

        if (error) {
          console.error(
            "Special quest completion error:",
            error
          );
          return;
        }

        const completedIds = (completions ?? [])
          .filter((completion) => {
            const quest = questPeriods.find(
              (item) => item.id === completion.quest_id
            );

            if (!quest) return false;

            return (
              completion.completion_period === quest.period
            );
          })
          .map((completion) => completion.quest_id);

        setCompletedQuestIds(completedIds);
      } catch (error) {
        console.error(
          "Load special quest completions error:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadCompletedQuests();
  }, [quests]);

  if (loading) {
    return (
      <div className="mt-6 text-slate-400">
        Loading challenge...
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {quests.map((quest) => {
        const completed =
          completedQuestIds.includes(quest.id);

        const isDaily =
          quest.quest_type === "daily";

        return (
          <div
            key={quest.id}
            className={`rounded-3xl border p-6 transition ${
              completed
                ? "border-green-500/20 bg-green-500/5"
                : "border-white/10 bg-white/5 hover:bg-white/10"
            }`}
          >
            <div className="flex items-center justify-between">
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

            <h3 className="mt-5 text-2xl font-bold">
              {quest.title}
            </h3>

            <p className="mt-3 leading-7 text-slate-400">
              {quest.description}
            </p>

            <div className="mt-6 flex items-center justify-between">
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
                    : "Start Weekly Quest"}
                </Link>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}