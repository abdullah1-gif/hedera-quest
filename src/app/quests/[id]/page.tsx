import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import Quiz from "./Quiz";
import QuestGuard from "@/components/QuestGuard";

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

  /*
    IMPORTANT:
    Quiz questions are fetched server-side.
    We do NOT expose correct_option to the browser.
  */

  const { data: questions, error: questionsError } =
    await supabaseAdmin
      .from("quest_questions")
      .select(
        "id, question, option_a, option_b, option_c, option_d"
      )
      .eq("quest_id", id)
      .order("created_at", { ascending: true });

  if (questionsError) {
    console.error(
      "Quest questions error:",
      questionsError
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
      {/* ========================================================= */}
      {/* AMBIENT BACKGROUND */}
      {/* ========================================================= */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-blue-500/[0.07] blur-[140px]" />

        <div className="absolute right-[-180px] top-[18%] h-[520px] w-[520px] rounded-full bg-purple-500/[0.055] blur-[150px]" />

        <div className="absolute bottom-[-220px] left-[28%] h-[480px] w-[480px] rounded-full bg-cyan-400/[0.045] blur-[140px]" />

        <div className="absolute left-[45%] top-[42%] h-[300px] w-[300px] rounded-full bg-blue-500/[0.025] blur-[120px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.25)_55%,rgba(8,9,12,0.75)_100%)]" />
      </div>

      {/* ========================================================= */}
      {/* MAIN QUEST SECTION */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 md:py-16">
        {/* ======================================================= */}
        {/* BACK TO QUESTS */}
        {/* ======================================================= */}

        <div className="mb-7">
          <Link
            href="/"
            className="group inline-flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-2.5 text-sm font-semibold text-slate-500 backdrop-blur-xl transition-all duration-200 hover:-translate-x-0.5 hover:border-cyan-400/20 hover:bg-cyan-400/[0.04] hover:text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] text-slate-500 transition-all duration-200 group-hover:border-cyan-400/20 group-hover:bg-cyan-400/[0.06] group-hover:text-cyan-300">
              ←
            </span>

            <span>Back to Quests</span>
          </Link>
        </div>

        {/* ======================================================= */}
        {/* QUEST CARD */}
        {/* ======================================================= */}

        <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#0a0c11]/80 shadow-2xl shadow-black/30 backdrop-blur-2xl">
          {/* Card ambient glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-500/[0.055] blur-[110px]" />

            <div className="absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-purple-500/[0.05] blur-[110px]" />

            <div className="absolute left-[35%] top-[20%] h-48 w-48 rounded-full bg-blue-500/[0.025] blur-[100px]" />
          </div>

          {/* Top accent */}
          <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent" />

          <div className="relative p-5 sm:p-8 md:p-10">
            {/* ================================================= */}
            {/* QUEST META */}
            {/* ================================================= */}

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Category */}
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.055] px-3.5 py-1.5 text-xs font-bold capitalize tracking-wide text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_9px_rgba(34,211,238,0.7)]" />

                {quest.category}
              </span>

              {/* Difficulty */}
              <span className="rounded-full border border-purple-400/15 bg-purple-400/[0.05] px-3.5 py-1.5 text-xs font-bold capitalize tracking-wide text-purple-300">
                {quest.difficulty}
              </span>

              {/* XP */}
              <span className="inline-flex items-center rounded-full border border-blue-400/15 bg-blue-400/[0.05] px-3.5 py-1.5 text-xs font-black tracking-wide text-blue-300">
                +{quest.xp_reward} XP
              </span>
            </div>

            {/* ================================================= */}
            {/* TITLE */}
            {/* ================================================= */}

            <div className="mt-7">
              <h1 className="max-w-3xl text-3xl font-black leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl">
                {quest.title}
              </h1>

              {/* Accent */}
              <div className="mt-5 flex items-center gap-1.5">
                <div className="h-1 w-10 rounded-full bg-cyan-400" />

                <div className="h-1 w-3 rounded-full bg-blue-400/45" />

                <div className="h-1 w-1.5 rounded-full bg-purple-400/25" />
              </div>
            </div>

            {/* ================================================= */}
            {/* DESCRIPTION */}
            {/* ================================================= */}

            <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-500 sm:text-base sm:leading-8">
              {quest.description}
            </p>

            {/* ================================================= */}
            {/* DIVIDER */}
            {/* ================================================= */}

            <div className="my-8 h-px bg-gradient-to-r from-white/[0.08] via-white/[0.045] to-transparent" />

            {/* ================================================= */}
            {/* QUEST CONTENT */}
            {/* ================================================= */}

            <QuestGuard questId={quest.id}>
              <Quiz
                questions={(questions ?? []) as Question[]}
                questId={quest.id}
                verificationType={quest.verification_type}
              />
            </QuestGuard>
          </div>
        </div>

        {/* ======================================================= */}
        {/* BOTTOM BRANDING */}
        {/* ======================================================= */}

        <div className="mt-7 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-slate-700">
          <span className="h-1 w-1 rounded-full bg-cyan-400/60" />

          Pengu Rebels

          <span className="text-slate-800">•</span>

          Built on Hedera
        </div>
      </section>
    </main>
  );
}