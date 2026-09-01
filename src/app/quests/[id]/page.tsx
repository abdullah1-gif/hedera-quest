import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Quiz from "./Quiz";
import TaskQuest from "./TaskQuest";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  xp_reward: number;
  verification_type: string;
};

type Question = {
  id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
};

export default async function QuestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: quest, error } = await supabase
    .from("quests")
    .select(
      "id, title, description, category, difficulty, xp_reward, verification_type"
    )
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error || !quest) {
    notFound();
  }

  const { data: questions } = await supabase
    .from("quest_questions")
    .select(
      "id, question, option_a, option_b, option_c, option_d"
    )
    .eq("quest_id", id)
    .order("created_at", { ascending: true });

  /*
   * Transaction quests
   *
   * Quiz.tsx handles the transaction quest.
   */
  const isTransactionQuest =
    quest.verification_type === "transaction" ||
    quest.verification_type === "on_chain";

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <nav className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-xl font-bold"
          >
            Hedera Quest
          </Link>

          <Link
            href="/dashboard"
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
          >
            Dashboard
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-3xl px-6 py-20">
        {/* Back */}
        <Link
          href="/"
          className="text-sm text-slate-400 transition hover:text-white"
        >
          ← Back to Quests
        </Link>

        {/* Quest Card */}
        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8">
          {/* Meta */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
              {quest.category}
            </span>

            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
              {quest.difficulty}
            </span>

            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
              +{quest.xp_reward} XP
            </span>
          </div>

          {/* Title */}
          <h1 className="mt-6 text-4xl font-bold">
            {quest.title}
          </h1>

          {/* Description */}
          <p className="mt-5 text-lg leading-8 text-slate-400">
            {quest.description}
          </p>

          {/* ========================= */}
          {/* TRANSACTION QUEST */}
          {/* ========================= */}

          {isTransactionQuest && (
            <Quiz
              questions={questions ?? []}
              questId={quest.id}
              verificationType="transaction"
            />
          )}

          {/* ========================= */}
          {/* NFT / EXPLORER / DEFI QUEST */}
          {/* ========================= */}

          {!isTransactionQuest &&
            (quest.verification_type === "nft" ||
              quest.verification_type === "exploration" ||
              quest.verification_type === "defi") && (
              <TaskQuest
                questId={quest.id}
                verificationType={quest.verification_type}
              />
            )}

          {/* ========================= */}
          {/* UNKNOWN QUEST TYPE */}
          {/* ========================= */}

          {!isTransactionQuest &&
            quest.verification_type !== "nft" &&
            quest.verification_type !== "exploration" &&
            quest.verification_type !== "defi" && (
              <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">
                <p className="text-slate-400">
                  This quest type is not configured yet.
                </p>
              </div>
            )}
        </div>
      </section>
    </main>
  );
}