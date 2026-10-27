
"use client";

import { useEffect, useMemo, useState } from "react";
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

type QuestListProps = { quests: Quest[] };

function QuestCard({
  quest,
  completed,
}: {
  quest: Quest;
  completed: boolean;
}) {
  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border p-5 backdrop-blur-xl transition-all duration-300 sm:p-6 ${
        completed
          ? "border-emerald-400/15 bg-emerald-400/[0.035] hover:border-emerald-400/25 hover:bg-emerald-400/[0.05]"
          : "border-white/[0.08] bg-[#10131c]/75 hover:-translate-y-1 hover:border-[#3fa7ff]/30 hover:bg-[#131927]/95 hover:shadow-[0_22px_65px_rgba(30,136,255,0.09)]"
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full blur-[75px] transition duration-500 ${
          completed
            ? "bg-emerald-400/[0.07]"
            : "bg-[#1e88ff]/[0.07] group-hover:bg-[#1e88ff]/[0.14]"
        }`}
      />

      {!completed && (
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#3fa7ff]/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      )}

      <div className="relative flex h-full flex-col">
        {/* Category and difficulty */}
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex max-w-[68%] items-center gap-2 truncate rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.14em] sm:text-[10px] ${
              completed
                ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-400"
                : "border-[#3fa7ff]/20 bg-[#3fa7ff]/[0.07] text-[#83c4ff]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                completed ? "bg-emerald-400" : "bg-[#3fa7ff] shadow-[0_0_8px_rgba(63,167,255,0.6)]"
              }`}
            />
            {quest.category}
          </span>

          <span className="shrink-0 text-[10px] font-semibold capitalize text-[#858c9c]">
            {quest.difficulty}
          </span>
        </div>

        {/* Quest identity */}
        <div className="mt-6 flex items-center gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-lg font-black transition-colors ${
              completed
                ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-400"
                : "border-[#3fa7ff]/20 bg-[#3fa7ff]/[0.07] text-[#83c4ff] group-hover:border-[#3fa7ff]/35 group-hover:bg-[#3fa7ff]/[0.12]"
            }`}
            aria-label={completed ? "Quest completed" : "Quest"}
          >
            {completed ? "✓" : "Q"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-bold uppercase tracking-[0.19em] text-[#737d90]">
              {completed ? "CHALLENGE CLEARED" : "YOUR NEXT CHALLENGE"}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#a5adbd]">
              {quest.quest_type || "Quest"} Challenge
            </p>
          </div>
        </div>

        {/* Title and description */}
        <h3 className="mt-5 text-lg font-extrabold leading-snug tracking-[-0.025em] text-white transition-colors group-hover:text-[#a8d5ff] sm:text-xl">
          {quest.title}
        </h3>

        <p className="mt-3 line-clamp-3 text-[13px] leading-6 text-[#9299a9]">
          {quest.description}
        </p>

        {/* Reward and action */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.07] pt-5 mt-6">
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#737d90]">
              {completed ? "STATUS" : "XP REWARD"}
            </p>

            {completed ? (
              <p className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-emerald-400">
                <span>✓</span> Completed
              </p>
            ) : (
              <p className="mt-1 text-lg font-black tracking-tight text-white">
                +{quest.xp_reward}{" "}
                <span className="text-xs font-bold text-emerald-400">XP</span>
              </p>
            )}
          </div>

          {completed ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2.5 text-[10px] font-bold text-emerald-400 sm:px-4 sm:text-xs">
              <span>✓</span> Completed
            </span>
          ) : (
            <Link
              href={`/quests/${quest.id}`}
              className="group/button inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[11px] font-black text-[#090b10] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#a8d5ff] hover:shadow-[0_8px_28px_rgba(63,167,255,0.18)] sm:px-5 sm:text-xs"
            >
              Start Quest
              <span className="transition-transform duration-300 group-hover/button:translate-x-1">
                →
              </span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

function QuestSection({
  title,
  subtitle,
  quests,
  icon,
  completedQuestIds,
}: {
  title: string;
  subtitle: string;
  quests: Quest[];
  icon: string;
  completedQuestIds: string[];
}) {
  if (quests.length === 0) return null;

  const completedCount = quests.filter((quest) =>
    completedQuestIds.includes(quest.id)
  ).length;

  return (
    <section className="mt-10 first:mt-0 sm:mt-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3fa7ff]/15 bg-[#3fa7ff]/[0.06] text-lg">
              {icon}
            </span>
            <div>
              <h3 className="text-xl font-black tracking-[-0.03em] text-white sm:text-2xl">
                {title}
              </h3>
              <p className="mt-1 text-[11px] text-[#858c9c] sm:text-xs">
                {subtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-2">
          <span className="text-[10px] font-bold text-[#aab2c2]">
            {completedCount}/{quests.length}
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#737d90]">
            Done
          </span>
        </div>
      </div>

      <div className="grid items-stretch gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {quests.map((quest) => (
          <QuestCard
            key={quest.id}
            quest={quest}
            completed={completedQuestIds.includes(quest.id)}
          />
        ))}
      </div>
    </section>
  );
}

export default function QuestList({ quests }: QuestListProps) {
  const [completedQuestIds, setCompletedQuestIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [difficultyFilter, setDifficultyFilter] = useState("All");

  useEffect(() => {
    let cancelled = false;

    async function loadCompletedQuests() {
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
          if (!cancelled) setCompletedQuestIds([]);
          return;
        }

        const { data: completions, error } = await supabase
          .from("quest_completions")
          .select("quest_id")
          .eq("user_id", user.id);

        if (error) {
          console.error("Completed quests error:", error);
          return;
        }

        if (!cancelled) {
          setCompletedQuestIds(
            (completions ?? []).map((completion) => completion.quest_id)
          );
        }
      } catch (error) {
        console.error("Load completed quests error:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCompletedQuests();

    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(quests.map((quest) => quest.category).filter(Boolean))
      ),
    [quests]
  );

  const difficulties = useMemo(() => {
  const uniqueDifficulties = new Map<string, string>();

  quests.forEach((quest) => {
    const difficulty = quest.difficulty?.trim();

    if (difficulty) {
      const normalized = difficulty.toLowerCase();

      if (!uniqueDifficulties.has(normalized)) {
        uniqueDifficulties.set(normalized, normalized);
      }
    }
  });

  return Array.from(uniqueDifficulties.values());
}, [quests]);

  const filteredQuests = useMemo(
    () =>
      quests.filter((quest) => {
        const categoryMatches =
          categoryFilter === "All" ||
          quest.category.toLowerCase() === categoryFilter.toLowerCase();

        const difficultyMatches =
          difficultyFilter === "All" ||
          quest.difficulty.toLowerCase() === difficultyFilter.toLowerCase();

        return categoryMatches && difficultyMatches;
      }),
    [quests, categoryFilter, difficultyFilter]
  );

  const dailyQuests = useMemo(
    () =>
      filteredQuests.filter(
        (quest) => quest.quest_type?.toLowerCase() === "daily"
      ),
    [filteredQuests]
  );

  const weeklyQuests = useMemo(
    () =>
      filteredQuests.filter(
        (quest) => quest.quest_type?.toLowerCase() === "weekly"
      ),
    [filteredQuests]
  );

  const permanentQuests = useMemo(
    () =>
      filteredQuests.filter(
        (quest) => quest.quest_type?.toLowerCase() === "permanent"
      ),
    [filteredQuests]
  );

  if (loading) {
    return (
      <div
        className="mt-7 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
        aria-label="Loading quests"
      >
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="h-64 animate-pulse rounded-3xl border border-white/[0.07] bg-[#10131c]/70"
          >
            <div className="space-y-5 p-6">
              <div className="h-5 w-24 rounded-full bg-white/[0.06]" />
              <div className="h-12 w-12 rounded-2xl bg-white/[0.05]" />
              <div className="h-5 w-3/4 rounded-lg bg-white/[0.06]" />
              <div className="h-4 w-full rounded-lg bg-white/[0.04]" />
              <div className="h-4 w-2/3 rounded-lg bg-white/[0.04]" />
              <div className="pt-4">
                <div className="h-10 rounded-xl bg-white/[0.04]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const hasActiveFilters =
    categoryFilter !== "All" || difficultyFilter !== "All";

  return (
    <div className="mt-7 sm:mt-8">
      {/* Filters */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#10131c]/80 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:p-6 md:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-64 w-64 rounded-full bg-[#1e88ff]/[0.08] blur-[90px]"
        />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#3fa7ff]">
                Find your challenge
              </p>
              <h3 className="mt-2 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                Filter Quests
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#858c9c]">
                Choose a category and difficulty to find your next quest.
              </p>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter("All");
                  setDifficultyFilter("All");
                }}
                className="rounded-xl border border-white/[0.09] bg-white/[0.035] px-3.5 py-2.5 text-[10px] font-bold text-[#b1b8c7] transition hover:border-[#3fa7ff]/30 hover:text-white sm:text-xs"
              >
                Reset filters ↺
              </button>
            )}
          </div>

          <div className="mt-6 border-t border-white/[0.07] pt-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#858c9c]">
              Category
            </p>

            <div className="flex flex-wrap gap-2">
              {["All", ...categories].map((category) => {
                const active =
                  categoryFilter.toLowerCase() === category.toLowerCase();

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setCategoryFilter(category)}
                    aria-pressed={active}
                    className={`min-h-10 rounded-xl border px-4 py-2 text-[11px] font-bold capitalize transition-all duration-200 sm:text-xs ${
                      active
                        ? "border-[#3fa7ff]/30 bg-[#3fa7ff]/[0.11] text-[#9bd0ff] shadow-[0_0_24px_rgba(30,136,255,0.07)]"
                        : "border-white/[0.07] bg-white/[0.025] text-[#9299a9] hover:border-white/[0.15] hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 border-t border-white/[0.07] pt-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#858c9c]">
              Difficulty
            </p>

            <div className="flex flex-wrap gap-2">
              {["All", ...difficulties].map((difficulty) => {
                const active =
                  difficultyFilter.toLowerCase() === difficulty.toLowerCase();

                return (
                  <button
                    key={difficulty}
                    type="button"
                    onClick={() => setDifficultyFilter(difficulty)}
                    aria-pressed={active}
                    className={`min-h-10 rounded-xl border px-4 py-2 text-[11px] font-bold capitalize transition-all duration-200 sm:text-xs ${
                      active
                        ? "border-violet-400/30 bg-violet-400/[0.10] text-violet-300 shadow-[0_0_24px_rgba(168,85,247,0.06)]"
                        : "border-white/[0.07] bg-white/[0.025] text-[#9299a9] hover:border-white/[0.15] hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {difficulty}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
            <p className="text-xs text-[#858c9c]">
              Showing{" "}
              <span className="font-extrabold text-white">
                {filteredQuests.length}
              </span>{" "}
              of{" "}
              <span className="font-extrabold text-white">{quests.length}</span>{" "}
              quests
            </p>

            <div className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3fa7ff]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#9299a9]">
                {hasActiveFilters ? "Filtered view" : "All challenges"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quest sections */}
      {filteredQuests.length === 0 ? (
        <div className="relative mt-6 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#10131c]/75 px-5 py-12 text-center backdrop-blur-xl sm:px-10 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-48 w-72 -translate-x-1/2 rounded-full bg-[#1e88ff]/[0.08] blur-[85px]"
          />

          <div className="relative">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.09] bg-white/[0.035] text-2xl">
              ⌕
            </div>

            <p className="mt-5 text-[10px] font-black uppercase tracking-[0.22em] text-[#3fa7ff]">
              No matching results
            </p>

            <h3 className="mt-2 text-xl font-black text-white sm:text-2xl">
              No quests found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#858c9c]">
              Try another category or difficulty to discover more challenges.
            </p>

            <button
              type="button"
              onClick={() => {
                setCategoryFilter("All");
                setDifficultyFilter("All");
              }}
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-black text-[#090b10] transition hover:-translate-y-0.5 hover:bg-[#a8d5ff]"
            >
              Show all quests <span>→</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-10 sm:mt-10 sm:space-y-12">
          <QuestSection
            title="Daily Quests"
            subtitle="Fresh challenges to keep your learning streak going."
            quests={dailyQuests}
            icon="⚡"
            completedQuestIds={completedQuestIds}
          />

          <QuestSection
            title="Weekly Quests"
            subtitle="Take on bigger challenges throughout the week."
            quests={weeklyQuests}
            icon="🔥"
            completedQuestIds={completedQuestIds}
          />

          <QuestSection
            title="Permanent Quests"
            subtitle="Explore at your own pace and build your Hedera knowledge."
            quests={permanentQuests}
            icon="♾️"
            completedQuestIds={completedQuestIds}
          />
        </div>
      )}
    </div>
  );
}