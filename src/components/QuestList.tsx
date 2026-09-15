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

type QuestListProps = {
  quests: Quest[];
};

export default function QuestList({
  quests,
}: QuestListProps) {
  const [completedQuestIds, setCompletedQuestIds] =
    useState<string[]>([]);

  const [loading, setLoading] = useState(true);

  const [categoryFilter, setCategoryFilter] =
    useState("All");

  const [difficultyFilter, setDifficultyFilter] =
    useState("All");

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

        const { data: completions, error } =
          await supabase
            .from("quest_completions")
            .select("quest_id")
            .eq("user_id", user.id);

        if (error) {
          console.error(
            "Completed quests error:",
            error
          );
          return;
        }

        setCompletedQuestIds(
          (completions ?? []).map(
            (completion) => completion.quest_id
          )
        );
      } catch (error) {
        console.error(
          "Load completed quests error:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadCompletedQuests();
  }, []);

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        quests
          .map((quest) => quest.category)
          .filter(Boolean)
      )
    );
  }, [quests]);

  const difficulties = useMemo(() => {
    return Array.from(
      new Set(
        quests
          .map((quest) => quest.difficulty)
          .filter(Boolean)
      )
    );
  }, [quests]);

  const filteredQuests = useMemo(() => {
    return quests.filter((quest) => {
      const categoryMatches =
        categoryFilter === "All" ||
        quest.category.toLowerCase() ===
          categoryFilter.toLowerCase();

      const difficultyMatches =
        difficultyFilter === "All" ||
        quest.difficulty.toLowerCase() ===
          difficultyFilter.toLowerCase();

      return categoryMatches && difficultyMatches;
    });
  }, [
    quests,
    categoryFilter,
    difficultyFilter,
  ]);

  /* ==========================================================
     QUEST TYPE GROUPING
     ========================================================== */

  const dailyQuests = useMemo(() => {
    return filteredQuests.filter(
      (quest) =>
        quest.quest_type?.toLowerCase() === "daily"
    );
  }, [filteredQuests]);

  const weeklyQuests = useMemo(() => {
    return filteredQuests.filter(
      (quest) =>
        quest.quest_type?.toLowerCase() === "weekly"
    );
  }, [filteredQuests]);

  const permanentQuests = useMemo(() => {
    return filteredQuests.filter(
      (quest) =>
        quest.quest_type?.toLowerCase() === "permanent"
    );
  }, [filteredQuests]);

  /* ==========================================================
     QUEST CARD
     ========================================================== */

  function QuestCard({ quest }: { quest: Quest }) {
    const completed =
      completedQuestIds.includes(quest.id);

    return (
      <div
        className={`group relative overflow-hidden rounded-[1.5rem] border p-4 backdrop-blur-xl transition-all duration-300 sm:rounded-[1.75rem] sm:p-6 ${
          completed
            ? "border-emerald-400/15 bg-emerald-400/[0.035] hover:-translate-y-1 hover:border-emerald-400/25 hover:shadow-[0_20px_60px_rgba(16,185,129,0.07)]"
            : "border-white/[0.07] bg-white/[0.022] hover:-translate-y-1.5 hover:border-blue-400/20 hover:bg-white/[0.035] hover:shadow-[0_20px_70px_rgba(59,130,246,0.07)]"
        }`}
      >

        {/* Card ambient glow */}

        {!completed && (
          <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-500/[0.055] blur-3xl transition-all duration-500 group-hover:bg-blue-500/[0.09]" />
        )}

        {completed && (
          <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-emerald-400/[0.055] blur-3xl" />
        )}


        <div className="relative">

          {/* ================================================= */}
          {/* TOP ROW */}
          {/* ================================================= */}

          <div className="flex items-center justify-between gap-2">

            <span
              className={`max-w-[65%] truncate rounded-lg border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] sm:text-[10px] ${
                completed
                  ? "border-emerald-400/15 bg-emerald-400/[0.06] text-emerald-400"
                  : "border-blue-400/15 bg-blue-400/[0.05] text-blue-300"
              }`}
            >
              {quest.category}
            </span>


            <span className="shrink-0 text-[10px] font-semibold capitalize text-slate-600 sm:text-[11px]">
              {quest.difficulty}
            </span>

          </div>


          {/* ================================================= */}
          {/* QUEST MARKER */}
          {/* ================================================= */}

          <div className="mt-5 flex items-center gap-3 sm:mt-6">

            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-xs font-black transition-all duration-300 sm:h-11 sm:w-11 sm:text-sm ${
                completed
                  ? "border-emerald-400/15 bg-emerald-400/[0.055] text-emerald-400"
                  : "border-blue-400/15 bg-blue-400/[0.055] text-blue-300"
              }`}
            >
              {completed ? "✓" : "Q"}
            </div>


            <div className="h-px flex-1 bg-gradient-to-r from-white/[0.09] to-transparent" />

          </div>


          {/* ================================================= */}
          {/* TITLE */}
          {/* ================================================= */}

          <h3 className="mt-4 text-lg font-black leading-tight tracking-[-0.02em] text-white transition-colors duration-300 group-hover:text-blue-100 sm:mt-5 sm:text-xl">
            {quest.title}
          </h3>


          {/* ================================================= */}
          {/* DESCRIPTION */}
          {/* ================================================= */}

          <p className="mt-2.5 line-clamp-3 text-[13px] leading-5.5 text-slate-500 sm:mt-3 sm:text-sm sm:leading-6">
            {quest.description}
          </p>


          {/* ================================================= */}
          {/* BOTTOM */}
          {/* ================================================= */}

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.055] pt-4 sm:mt-7 sm:pt-5">

            {completed ? (

              <div className="flex min-w-0 items-center gap-2">

                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-400/10 bg-emerald-400/[0.06] text-xs font-black text-emerald-400">
                  ✓
                </span>

                <div className="min-w-0">

                  <p className="text-xs font-bold text-emerald-400">
                    Completed
                  </p>

                  <p className="text-[9px] text-slate-600 sm:text-[10px]">
                    Quest finished
                  </p>

                </div>

              </div>

            ) : (

              <div className="min-w-0">

                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-600 sm:text-[10px]">
                  Reward
                </p>

                <p className="mt-0.5 text-sm font-black text-emerald-400 sm:text-base">
                  +{quest.xp_reward} XP
                </p>

              </div>

            )}


            {completed ? (

              <span className="shrink-0 rounded-xl border border-emerald-400/10 bg-emerald-400/[0.04] px-3 py-2 text-[10px] font-bold text-emerald-400 sm:px-4 sm:py-2.5 sm:text-xs">
                Completed
              </span>

            ) : (

              <Link
                href={`/quests/${quest.id}`}
                className="group/button relative min-h-9 shrink-0 overflow-hidden rounded-xl bg-white px-3.5 py-2 text-[10px] font-black text-slate-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-[0_8px_30px_rgba(255,255,255,0.1)] sm:px-4 sm:py-2.5 sm:text-xs"
              >

                <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">

                  Start Quest

                  <span className="transition-transform duration-300 group-hover/button:translate-x-1">
                    →
                  </span>

                </span>

              </Link>

            )}

          </div>

        </div>

      </div>
    );
  }


  /* ==========================================================
     QUEST SECTION
     ========================================================== */

  function QuestSection({
    title,
    subtitle,
    quests: sectionQuests,
    icon,
  }: {
    title: string;
    subtitle: string;
    quests: Quest[];
    icon: string;
  }) {

    if (sectionQuests.length === 0) {
      return null;
    }

    return (
      <section className="mt-11 first:mt-0 sm:mt-13">

        {/* Section heading */}

        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">

          <div>

            <div className="flex items-center gap-2.5">

              <span className="text-lg sm:text-xl">
                {icon}
              </span>

              <h3 className="text-xl font-black tracking-[-0.025em] text-white sm:text-2xl">
                {title}
              </h3>

            </div>

            <p className="mt-1.5 text-[11px] text-slate-600 sm:text-xs">
              {subtitle}
            </p>

          </div>


          <span className="shrink-0 rounded-full border border-white/[0.07] bg-white/[0.02] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-600 sm:px-3 sm:text-[10px]">
            {sectionQuests.length}{" "}
            {sectionQuests.length === 1
              ? "Quest"
              : "Quests"}
          </span>

        </div>


        {/* Quest grid */}

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

          {sectionQuests.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
            />
          ))}

        </div>

      </section>
    );
  }


  /* ==========================================================
     LOADING
     ========================================================== */

  if (loading) {
    return (
      <div className="mt-7 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-60 animate-pulse rounded-[1.5rem] border border-white/[0.06] bg-white/[0.022] sm:h-64 sm:rounded-[1.75rem]"
          />
        ))}

      </div>
    );
  }


  return (
    <div className="mt-7 sm:mt-8">

      {/* ====================================================== */}
      {/* FILTER PANEL */}
      {/* ====================================================== */}

      <div className="relative overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-white/[0.018] p-4 shadow-xl shadow-black/10 backdrop-blur-xl sm:rounded-[1.75rem] sm:p-6">

        {/* Filter glow */}

        <div className="pointer-events-none absolute -right-24 -top-24 h-52 w-52 rounded-full bg-blue-500/[0.055] blur-3xl" />

        <div className="relative">

          {/* ================================================= */}
          {/* CATEGORY */}
          {/* ================================================= */}

          <div>

            <div className="mb-3 flex items-center gap-2">

              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.45)]" />

              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-xs sm:tracking-[0.18em]">
                Category
              </p>

            </div>


            <div className="flex flex-wrap gap-2">

              <button
                onClick={() => setCategoryFilter("All")}
                className={`min-h-9 rounded-xl border px-3.5 py-2 text-[11px] font-bold transition-all duration-300 sm:px-4 sm:text-xs ${
                  categoryFilter === "All"
                    ? "border-blue-400/25 bg-blue-400/[0.09] text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.06)]"
                    : "border-white/[0.07] bg-white/[0.02] text-slate-500 hover:border-white/[0.14] hover:bg-white/[0.045] hover:text-white"
                }`}
              >
                All
              </button>


              {categories.map((category) => {

                const active =
                  categoryFilter.toLowerCase() ===
                  category.toLowerCase();

                return (
                  <button
                    key={category}
                    onClick={() =>
                      setCategoryFilter(category)
                    }
                    className={`min-h-9 rounded-xl border px-3.5 py-2 text-[11px] font-bold capitalize transition-all duration-300 sm:px-4 sm:text-xs ${
                      active
                        ? "border-blue-400/25 bg-blue-400/[0.09] text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.06)]"
                        : "border-white/[0.07] bg-white/[0.02] text-slate-500 hover:border-white/[0.14] hover:bg-white/[0.045] hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}

            </div>

          </div>


          {/* ================================================= */}
          {/* DIFFICULTY */}
          {/* ================================================= */}

          <div className="mt-5 border-t border-white/[0.055] pt-4 sm:mt-6 sm:pt-5">

            <div className="mb-3 flex items-center gap-2">

              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.4)]" />

              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-xs sm:tracking-[0.18em]">
                Difficulty
              </p>

            </div>


            <div className="flex flex-wrap gap-2">

              <button
                onClick={() =>
                  setDifficultyFilter("All")
                }
                className={`min-h-9 rounded-xl border px-3.5 py-2 text-[11px] font-bold transition-all duration-300 sm:px-4 sm:text-xs ${
                  difficultyFilter === "All"
                    ? "border-purple-400/25 bg-purple-400/[0.09] text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.06)]"
                    : "border-white/[0.07] bg-white/[0.02] text-slate-500 hover:border-white/[0.14] hover:bg-white/[0.045] hover:text-white"
                }`}
              >
                All
              </button>


              {difficulties.map((difficulty) => {

                const active =
                  difficultyFilter.toLowerCase() ===
                  difficulty.toLowerCase();

                return (
                  <button
                    key={difficulty}
                    onClick={() =>
                      setDifficultyFilter(difficulty)
                    }
                    className={`min-h-9 rounded-xl border px-3.5 py-2 text-[11px] font-bold capitalize transition-all duration-300 sm:px-4 sm:text-xs ${
                      active
                        ? "border-purple-400/25 bg-purple-400/[0.09] text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.06)]"
                        : "border-white/[0.07] bg-white/[0.02] text-slate-500 hover:border-white/[0.14] hover:bg-white/[0.045] hover:text-white"
                    }`}
                  >
                    {difficulty}
                  </button>
                );
              })}

            </div>

          </div>


          {/* ================================================= */}
          {/* RESULT INFO */}
          {/* ================================================= */}

          <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.055] pt-4 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:pt-5">

            <p className="text-xs text-slate-600 sm:text-sm">

              Showing{" "}

              <span className="font-bold text-slate-300">
                {filteredQuests.length}
              </span>{" "}

              of{" "}

              <span className="font-bold text-slate-300">
                {quests.length}
              </span>{" "}

              quests

            </p>


            {(categoryFilter !== "All" ||
              difficultyFilter !== "All") && (

              <button
                onClick={() => {
                  setCategoryFilter("All");
                  setDifficultyFilter("All");
                }}
                className="self-start text-left text-[10px] font-bold uppercase tracking-[0.12em] text-slate-600 transition hover:text-blue-400 sm:self-auto sm:text-right sm:text-xs"
              >
                Clear Filters →
              </button>

            )}

          </div>

        </div>

      </div>


      {/* ====================================================== */}
      {/* NO RESULTS */}
      {/* ====================================================== */}

      {filteredQuests.length === 0 ? (

        <div className="relative mt-5 overflow-hidden rounded-[1.5rem] border border-white/[0.07] bg-white/[0.018] p-8 text-center sm:mt-6 sm:rounded-[2rem] sm:p-12">

          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-64 -translate-x-1/2 rounded-full bg-blue-500/[0.045] blur-3xl" />

          <div className="relative">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-xl sm:h-16 sm:w-16 sm:text-2xl">
              🔍
            </div>


            <h3 className="mt-4 text-lg font-black text-white sm:mt-5 sm:text-xl">
              No quests found
            </h3>


            <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
              Try changing your category or difficulty
              filters to discover more quests.
            </p>


            <button
              onClick={() => {
                setCategoryFilter("All");
                setDifficultyFilter("All");
              }}
              className="mt-5 min-h-10 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-slate-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-200 sm:mt-6 sm:text-sm"
            >
              Clear Filters
            </button>

          </div>

        </div>

      ) : (

        /* ==================================================== */
        /* QUEST SECTIONS */
        /* ==================================================== */

        <div>

          {/* DAILY */}

          <QuestSection
            title="Daily Quests"
            subtitle="Fresh challenges available every day."
            quests={dailyQuests}
            icon="⚡"
          />


          {/* WEEKLY */}

          <QuestSection
            title="Weekly Quests"
            subtitle="Bigger challenges to complete each week."
            quests={weeklyQuests}
            icon="🔥"
          />


          {/* PERMANENT */}

          <QuestSection
            title="Permanent Quests"
            subtitle="Quests that remain available permanently."
            quests={permanentQuests}
            icon="♾️"
          />

        </div>

      )}

    </div>
  );
}