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
    const uniqueCategories = Array.from(
      new Set(
        quests
          .map((quest) => quest.category)
          .filter(Boolean)
      )
    );

    return uniqueCategories;
  }, [quests]);

  const difficulties = useMemo(() => {
    const uniqueDifficulties = Array.from(
      new Set(
        quests
          .map((quest) => quest.difficulty)
          .filter(Boolean)
      )
    );

    return uniqueDifficulties;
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

      return (
        categoryMatches &&
        difficultyMatches
      );
    });
  }, [
    quests,
    categoryFilter,
    difficultyFilter,
  ]);

  if (loading) {
    return (
      <div className="mt-8 text-slate-400">
        Loading quests...
      </div>
    );
  }

  return (
    <div className="mt-8">

      {/* Filters */}

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">

        {/* Category */}

        <div>
          <p className="mb-3 text-sm font-semibold text-slate-400">
            Category
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                setCategoryFilter("All")
              }
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                categoryFilter === "All"
                  ? "bg-white text-slate-950"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              All
            </button>

            {categories.map((category) => (
              <button
                key={category}
                onClick={() =>
                  setCategoryFilter(category)
                }
                className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition ${
                  categoryFilter.toLowerCase() ===
                  category.toLowerCase()
                    ? "bg-white text-slate-950"
                    : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}

        <div className="mt-5">
          <p className="mb-3 text-sm font-semibold text-slate-400">
            Difficulty
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                setDifficultyFilter("All")
              }
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                difficultyFilter === "All"
                  ? "bg-white text-slate-950"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              All
            </button>

            {difficulties.map((difficulty) => (
              <button
                key={difficulty}
                onClick={() =>
                  setDifficultyFilter(difficulty)
                }
                className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition ${
                  difficultyFilter.toLowerCase() ===
                  difficulty.toLowerCase()
                    ? "bg-white text-slate-950"
                    : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {difficulty}
              </button>
            ))}
          </div>
        </div>

        {/* Active Filter Info */}

        <div className="mt-5 flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-300">
              {filteredQuests.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-300">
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
              className="text-left text-sm font-semibold text-slate-400 transition hover:text-white sm:text-right"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Quest Grid */}

      {filteredQuests.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
          <div className="text-4xl">🔍</div>

          <h3 className="mt-4 text-xl font-semibold">
            No quests found
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Try changing your category or difficulty filters.
          </p>

          <button
            onClick={() => {
              setCategoryFilter("All");
              setDifficultyFilter("All");
            }}
            className="mt-5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredQuests.map((quest) => {
            const completed =
              completedQuestIds.includes(quest.id);

            return (
              <div
                key={quest.id}
                className={`rounded-2xl border p-6 ${
                  completed
                    ? "border-green-500/20 bg-green-500/5"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs capitalize text-slate-300">
                    {quest.category}
                  </span>

                  <span className="text-sm capitalize text-slate-400">
                    {quest.difficulty}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  {quest.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {quest.description}
                </p>

                <div className="mt-6 flex items-center justify-between">
                  <span
                    className={
                      completed
                        ? "font-semibold text-green-400"
                        : "font-semibold"
                    }
                  >
                    {completed
                      ? "✓ Completed"
                      : `+${quest.xp_reward} XP`}
                  </span>

                  {completed ? (
                    <span className="rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-400">
                      Completed
                    </span>
                  ) : (
                    <Link
                      href={`/quests/${quest.id}`}
                      className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
                    >
                      Start Quest
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}