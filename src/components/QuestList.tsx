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

  if (loading) {
    return (
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-64 animate-pulse rounded-[1.75rem] border border-white/[0.06] bg-white/[0.025]"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="mt-8">

      {/* ====================================================== */}
      {/* FILTER PANEL */}
      {/* ====================================================== */}

      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-slate-950/70 p-5 shadow-xl backdrop-blur-xl sm:p-6">

        {/* Filter glow */}

        <div className="pointer-events-none absolute -right-20 -top-24 h-48 w-48 rounded-full bg-blue-500/[0.07] blur-3xl" />

        <div className="relative">

          {/* Category */}

          <div>

            <div className="mb-3 flex items-center gap-2">

              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />

              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Category
              </p>

            </div>

            <div className="flex flex-wrap gap-2">

              <button
                onClick={() =>
                  setCategoryFilter("All")
                }
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 ${
                  categoryFilter === "All"
                    ? "border border-blue-400/30 bg-blue-500/15 text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.08)]"
                    : "border border-white/[0.08] bg-white/[0.025] text-slate-400 hover:border-white/15 hover:bg-white/[0.05] hover:text-white"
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
                    className={`rounded-xl border px-4 py-2 text-xs font-bold capitalize transition-all duration-200 ${
                      active
                        ? "border-blue-400/30 bg-blue-500/15 text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.08)]"
                        : "border-white/[0.08] bg-white/[0.025] text-slate-400 hover:border-white/15 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}

            </div>

          </div>


          {/* Difficulty */}

          <div className="mt-6 border-t border-white/[0.06] pt-5">

            <div className="mb-3 flex items-center gap-2">

              <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />

              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Difficulty
              </p>

            </div>

            <div className="flex flex-wrap gap-2">

              <button
                onClick={() =>
                  setDifficultyFilter("All")
                }
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 ${
                  difficultyFilter === "All"
                    ? "border border-purple-400/30 bg-purple-500/15 text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.08)]"
                    : "border border-white/[0.08] bg-white/[0.025] text-slate-400 hover:border-white/15 hover:bg-white/[0.05] hover:text-white"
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
                    className={`rounded-xl border px-4 py-2 text-xs font-bold capitalize transition-all duration-200 ${
                      active
                        ? "border-purple-400/30 bg-purple-500/15 text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.08)]"
                        : "border-white/[0.08] bg-white/[0.025] text-slate-400 hover:border-white/15 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {difficulty}
                  </button>
                );
              })}

            </div>

          </div>


          {/* Result info */}

          <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-sm text-slate-500">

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
                className="text-left text-xs font-bold uppercase tracking-wider text-slate-500 transition hover:text-blue-400 sm:text-right"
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

        <div className="relative mt-6 overflow-hidden rounded-[2rem] border border-white/[0.07] bg-white/[0.025] p-12 text-center">

          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-64 -translate-x-1/2 rounded-full bg-blue-500/[0.05] blur-3xl" />

          <div className="relative">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-2xl">
              🔍
            </div>

            <h3 className="mt-5 text-xl font-black">
              No quests found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Try changing your category or difficulty
              filters to discover more quests.
            </p>

            <button
              onClick={() => {
                setCategoryFilter("All");
                setDifficultyFilter("All");
              }}
              className="mt-6 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-slate-200"
            >
              Clear Filters
            </button>

          </div>

        </div>

      ) : (

        /* ==================================================== */
        /* QUEST GRID */
        /* ==================================================== */

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {filteredQuests.map((quest) => {

            const completed =
              completedQuestIds.includes(quest.id);

            return (
              <div
                key={quest.id}
                className={`group relative overflow-hidden rounded-[1.75rem] border p-6 shadow-xl backdrop-blur-xl transition-all duration-300 ${
                  completed
                    ? "border-green-400/15 bg-green-500/[0.045] hover:-translate-y-1 hover:border-green-400/25 hover:shadow-[0_20px_60px_rgba(34,197,94,0.08)]"
                    : "border-white/[0.07] bg-white/[0.025] hover:-translate-y-1.5 hover:border-blue-400/20 hover:bg-white/[0.04] hover:shadow-[0_20px_70px_rgba(59,130,246,0.08)]"
                }`}
              >

                {/* Card glow */}

                {!completed && (
                  <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-500/[0.06] blur-3xl transition-opacity duration-300 group-hover:bg-blue-500/[0.1]" />
                )}

                {completed && (
                  <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-green-500/[0.06] blur-3xl" />
                )}


                <div className="relative">

                  {/* Top row */}

                  <div className="flex items-center justify-between gap-3">

                    <span
                      className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        completed
                          ? "border-green-400/15 bg-green-400/[0.07] text-green-400"
                          : "border-blue-400/15 bg-blue-400/[0.06] text-blue-300"
                      }`}
                    >
                      {quest.category}
                    </span>


                    <span className="text-[11px] font-semibold capitalize text-slate-500">
                      {quest.difficulty}
                    </span>

                  </div>


                  {/* Quest number */}

                  <div className="mt-6 flex items-center gap-3">

                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-black ${
                        completed
                          ? "border-green-400/15 bg-green-400/[0.06] text-green-400"
                          : "border-blue-400/15 bg-blue-400/[0.06] text-blue-300"
                      }`}
                    >
                      {completed ? "✓" : "Q"}
                    </div>

                    <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />

                  </div>


                  {/* Title */}

                  <h3 className="mt-5 text-xl font-black leading-tight tracking-tight text-white transition-colors group-hover:text-blue-100">
                    {quest.title}
                  </h3>


                  {/* Description */}

                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                    {quest.description}
                  </p>


                  {/* Bottom */}

                  <div className="mt-7 flex items-center justify-between border-t border-white/[0.06] pt-5">

                    {completed ? (

                      <div className="flex items-center gap-2">

                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-400/10 text-xs font-black text-green-400">
                          ✓
                        </span>

                        <div>

                          <p className="text-xs font-bold text-green-400">
                            Completed
                          </p>

                          <p className="text-[10px] text-slate-600">
                            Quest finished
                          </p>

                        </div>

                      </div>

                    ) : (

                      <div>

                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Reward
                        </p>

                        <p className="mt-0.5 text-base font-black text-emerald-400">
                          +{quest.xp_reward} XP
                        </p>

                      </div>

                    )}


                    {completed ? (

                      <span className="rounded-xl border border-green-400/10 bg-green-400/[0.05] px-4 py-2.5 text-xs font-bold text-green-400">
                        Completed
                      </span>

                    ) : (

                      <Link
                        href={`/quests/${quest.id}`}
                        className="group/button relative overflow-hidden rounded-xl bg-white px-4 py-2.5 text-xs font-black text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-[0_8px_30px_rgba(255,255,255,0.12)]"
                      >

                        <span className="relative z-10 flex items-center gap-2">
                          Start Quest
                          <span className="transition-transform duration-200 group-hover/button:translate-x-0.5">
                            →
                          </span>
                        </span>

                      </Link>

                    )}

                  </div>

                </div>

              </div>
            );
          })}

        </div>

      )}

    </div>
  );
}