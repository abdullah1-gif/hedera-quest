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
    <main className="relative min-h-screen overflow-hidden bg-[#020617] text-white">

      {/* ========================================================= */}
      {/* BACKGROUND AMBIENT GLOW */}
      {/* ========================================================= */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/[0.07] blur-[130px]" />

        <div className="absolute right-[-180px] top-[20%] h-[500px] w-[500px] rounded-full bg-purple-600/[0.06] blur-[140px]" />

        <div className="absolute bottom-[-200px] left-[30%] h-[450px] w-[450px] rounded-full bg-cyan-500/[0.04] blur-[130px]" />

      </div>


      {/* ========================================================= */}
      {/* NAVBAR */}
      {/* ========================================================= */}

      <nav className="relative z-20 border-b border-white/[0.07] bg-slate-950/60 backdrop-blur-xl">

        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">

          {/* Logo */}

          <Link
            href="/"
            className="group flex items-center gap-3"
          >

            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 shadow-[0_0_20px_rgba(59,130,246,0.08)] transition group-hover:border-blue-400/40 group-hover:bg-blue-500/15">
              <span className="text-sm font-black text-blue-400">
                H
              </span>
            </div>

            <span className="text-lg font-black tracking-tight text-white">
              Hedera Quest
            </span>

          </Link>


          {/* Dashboard */}

          <Link
            href="/dashboard"
            className="group flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-slate-200 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/30 hover:bg-blue-500/10 hover:text-white"
          >

            <span>
              Dashboard
            </span>

            <span className="text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-blue-400">
              →
            </span>

          </Link>

        </div>

      </nav>


      {/* ========================================================= */}
      {/* MAIN QUEST SECTION */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-16 md:py-20">


        {/* ======================================================= */}
        {/* BACK TO QUESTS BUTTON */}
        {/* ======================================================= */}

        <div className="mb-7">

          <Link
            href="/"
            className="group inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-sm font-medium text-slate-400 backdrop-blur-md transition-all duration-200 hover:-translate-x-0.5 hover:border-blue-400/25 hover:bg-blue-500/[0.07] hover:text-white"
          >

            {/* Arrow */}

            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition-all duration-200 group-hover:border-blue-400/30 group-hover:bg-blue-500/10 group-hover:text-blue-400">
              ←
            </span>

            <span>
              Back to Quests
            </span>

          </Link>

        </div>


        {/* ======================================================= */}
        {/* QUEST CARD */}
        {/* ======================================================= */}

        <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.09] bg-slate-900/70 shadow-[0_25px_80px_rgba(0,0,0,0.35)] backdrop-blur-2xl">


          {/* Card glow */}

          <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-blue-500/[0.09] blur-[100px]" />

          <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-purple-500/[0.08] blur-[100px]" />


          {/* Top subtle line */}

          <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />


          <div className="relative p-6 sm:p-8 md:p-9">


            {/* ================================================= */}
            {/* QUEST META */}
            {/* ================================================= */}

            <div className="flex flex-wrap items-center gap-2.5">

              {/* Category */}

              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/[0.08] px-3.5 py-1.5 text-xs font-bold capitalize tracking-wide text-blue-300">

                <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.7)]" />

                {quest.category}

              </span>


              {/* Difficulty */}

              <span className="rounded-full border border-purple-400/20 bg-purple-500/[0.08] px-3.5 py-1.5 text-xs font-bold capitalize tracking-wide text-purple-300">
                {quest.difficulty}
              </span>


              {/* XP */}

              <span className="inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-500/[0.08] px-3.5 py-1.5 text-xs font-black tracking-wide text-emerald-400">
                +{quest.xp_reward} XP
              </span>

            </div>


            {/* ================================================= */}
            {/* TITLE */}
            {/* ================================================= */}

            <div className="mt-7">

              <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
                {quest.title}
              </h1>

              {/* Small accent */}

              <div className="mt-5 flex items-center gap-2">

                <div className="h-1 w-10 rounded-full bg-blue-400" />

                <div className="h-1 w-2 rounded-full bg-blue-400/40" />

                <div className="h-1 w-1 rounded-full bg-blue-400/20" />

              </div>

            </div>


            {/* ================================================= */}
            {/* DESCRIPTION */}
            {/* ================================================= */}

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
              {quest.description}
            </p>


            {/* ================================================= */}
            {/* DIVIDER */}
            {/* ================================================= */}

            <div className="my-8 h-px bg-gradient-to-r from-white/[0.08] via-white/[0.05] to-transparent" />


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

      </section>

    </main>
  );
}