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

/** Returns the completion period for the current UTC date/week. */
function getCurrentCompletionPeriod(questType: string): string {
  const now = new Date();

  if (questType === "daily") {
    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, "0");
    const day = String(now.getUTCDate()).padStart(2, "0");
    return `daily:${year}-${month}-${day}`;
  }

  if (questType === "weekly") {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    const weekday = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - weekday);

    const isoYear = date.getUTCFullYear();
    const yearStart = new Date(Date.UTC(isoYear, 0, 1));
    const weekNumber = Math.ceil(
      ((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
    );

    return `weekly:${isoYear}-W${String(weekNumber).padStart(2, "0")}`;
  }

  return "permanent";
}

export default function SpecialQuestList({ quests }: SpecialQuestListProps) {
  const [completedQuestIds, setCompletedQuestIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadCompletedQuests() {
      setLoading(true);
      try {
        const walletAddress = localStorage.getItem("hedera_wallet_address");
        if (!walletAddress) {
          if (!cancelled) setCompletedQuestIds([]);
          return;
        }

        const { data: user, error: userError } = await supabase
          .from("users")
          .select("id")
          .eq("wallet_address", walletAddress)
          .single();

        if (userError || !user) {
          console.error("Special quest user error:", userError);
          if (!cancelled) setCompletedQuestIds([]);
          return;
        }

        const { data: completions, error: completionError } = await supabase
          .from("quest_completions")
          .select("quest_id, completion_period")
          .eq("user_id", user.id);

        if (completionError) {
          console.error("Special quest completion error:", completionError);
          if (!cancelled) setCompletedQuestIds([]);
          return;
        }

        const completedIds = quests
          .filter((quest) => {
            const currentPeriod = getCurrentCompletionPeriod(quest.quest_type);
            return (completions ?? []).some(
              (completion) =>
                completion.quest_id === quest.id &&
                completion.completion_period === currentPeriod
            );
          })
          .map((quest) => quest.id);

        if (!cancelled) setCompletedQuestIds(completedIds);
      } catch (error) {
        console.error("Load special quest completions error:", error);
        if (!cancelled) setCompletedQuestIds([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCompletedQuests();
    return () => {
      cancelled = true;
    };
  }, [quests]);

  if (loading) {
    return (
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#10131c] p-5"
          >
            <div className="animate-pulse space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-6 w-24 rounded-full bg-white/[0.08]" />
                <div className="h-5 w-20 rounded-full bg-white/[0.08]" />
              </div>
              <div className="h-7 w-3/4 rounded-lg bg-white/[0.08]" />
              <div className="space-y-2">
                <div className="h-4 w-full rounded bg-white/[0.05]" />
                <div className="h-4 w-5/6 rounded bg-white/[0.05]" />
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="h-4 w-16 rounded bg-white/[0.05]" />
                <div className="h-10 w-28 rounded-lg bg-white/[0.08]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (quests.length === 0) return null;

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {quests.map((quest) => {
        const completed = completedQuestIds.includes(quest.id);
        const isDaily = quest.quest_type === "daily";
        const isWeekly = quest.quest_type === "weekly";
        const cadenceLabel = isDaily
          ? "Resets every day"
          : isWeekly
            ? "Resets every week"
            : "One-time challenge";
        const typeLabel = isDaily ? "Daily" : isWeekly ? "Weekly" : "Permanent";
        const accent = completed
          ? "emerald"
          : isDaily
            ? "blue"
            : isWeekly
              ? "violet"
              : "cyan";
        const accentClasses: Record<string, string> = {
          emerald: "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-300",
          blue: "border-[#63a8ff]/25 bg-[#63a8ff]/[0.08] text-[#8bc0ff]",
          violet: "border-violet-400/20 bg-violet-400/[0.07] text-violet-300",
          cyan: "border-cyan-400/20 bg-cyan-400/[0.07] text-cyan-300",
        };

        return (
          <article
            key={quest.id}
            className={`group relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${
              completed
                ? "border-emerald-400/20 bg-[#101713]"
                : "border-white/[0.08] bg-[#10131c] hover:-translate-y-0.5 hover:border-[#63a8ff]/30 hover:bg-[#121724]"
            }`}
          >
            <div
              className={`pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full blur-3xl transition-opacity ${
                completed
                  ? "bg-emerald-400/[0.08] opacity-100"
                  : "bg-[#63a8ff]/[0.09] opacity-0 group-hover:opacity-100"
              }`}
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${accentClasses[accent]}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {quest.category}
                </span>
                {completed ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                    <span aria-hidden="true">✓</span> Completed
                  </span>
                ) : (
                  <span className="rounded-full border border-[#63a8ff]/20 bg-[#63a8ff]/[0.08] px-2.5 py-1 text-[11px] font-bold text-[#8bc0ff]">
                    +{quest.xp_reward} XP
                  </span>
                )}
              </div>

              <div
                className={`mt-4 flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-black ${accentClasses[accent]}`}
                aria-label={`${typeLabel} quest`}
              >
                {completed ? "✓" : isDaily ? "D" : isWeekly ? "W" : "∞"}
              </div>

              <h3 className="mt-4 text-xl font-extrabold tracking-tight text-white transition-colors group-hover:text-[#c7e2ff]">
                {quest.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#8e929e]">
                {quest.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <span className="rounded-md border border-white/[0.08] bg-black/20 px-2.5 py-1 text-[11px] font-semibold capitalize text-[#a2a7b4]">
                  {quest.difficulty}
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-700" />
                <span className="text-[11px] font-medium text-[#777e8d]">
                  {cadenceLabel}
                </span>
              </div>

              <div className="my-4 h-px bg-gradient-to-r from-transparent via-white/[0.10] to-transparent" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#697182]">
                    Reward
                  </p>
                  <p className={`mt-0.5 text-sm font-bold ${completed ? "text-emerald-300" : "text-white"}`}>
                    {completed ? "Completed" : `+${quest.xp_reward} XP`}
                  </p>
                </div>

                {completed ? (
                  <div className="rounded-lg border border-emerald-400/15 bg-emerald-400/[0.06] px-4 py-2.5 text-xs font-bold text-emerald-300">
                    ✓ Done
                  </div>
                ) : (
                  <Link
                    href={`/quests/${quest.id}`}
                    className="group/button inline-flex items-center gap-2 rounded-lg border border-[#63a8ff]/30 bg-[#63a8ff] px-4 py-2.5 text-xs font-extrabold text-[#07101d] transition-all duration-200 hover:bg-[#8bc0ff] hover:shadow-lg hover:shadow-[#63a8ff]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#63a8ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10131c]"
                  >
                    <span>{isDaily ? "Start Daily" : isWeekly ? "Start Weekly" : "Start Quest"}</span>
                    <span className="text-sm transition-transform duration-200 group-hover/button:translate-x-1" aria-hidden="true">
                      →
                    </span>
                  </Link>
                )}
              </div>

              {completed && (isDaily || isWeekly) && (
                <div className="mt-4 rounded-lg border border-emerald-400/10 bg-emerald-400/[0.035] px-3.5 py-2.5">
                  <p className="text-[11px] leading-5 text-[#8e929e]">
                    {isDaily
                      ? "Daily challenge completed for today. A new challenge will be available after the next rotation."
                      : "Weekly challenge completed for this week. Check back after the next weekly rotation."}
                  </p>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}