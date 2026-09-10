import { supabase } from "@/lib/supabase";
import Link from "next/link";
import ConnectWallet from "@/components/ConnectWallet";
import QuestList from "@/components/QuestList";
import QuestOverview from "@/components/QuestOverview";
import SpecialQuestList from "@/components/SpecialQuestList";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  xp_reward: number;
  quest_type: string;
  available_from: string | null;
  available_until: string | null;
};

export default async function Home() {
  const { data: quests, error } = await supabase
    .from("quests")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Quest loading error:", error);
  }

  const now = new Date();

  /*
   * Check whether a quest is currently available.
   */
  const isQuestAvailable = (quest: Quest) => {
    const questType = quest.quest_type?.toLowerCase();

    // Permanent quests are always available.
    if (questType === "permanent") {
      return true;
    }

    // Daily and weekly quests require an availability window.
    if (
      (questType === "daily" || questType === "weekly") &&
      quest.available_from &&
      quest.available_until
    ) {
      const availableFrom = new Date(quest.available_from);
      const availableUntil = new Date(quest.available_until);

      return now >= availableFrom && now < availableUntil;
    }

    // Unknown quest types are not shown.
    return false;
  };

  /*
   * Only active + currently available quests.
   */
  const activeQuests = (quests ?? []).filter((quest) =>
    isQuestAvailable(quest as Quest)
  );

  /*
   * Quest type filtering.
   */
  const dailyQuests = activeQuests.filter(
    (quest) => quest.quest_type?.toLowerCase() === "daily"
  );

  const weeklyQuests = activeQuests.filter(
    (quest) => quest.quest_type?.toLowerCase() === "weekly"
  );

  const permanentQuests = activeQuests.filter(
    (quest) => quest.quest_type?.toLowerCase() === "permanent"
  );

  const quizQuests = activeQuests.filter(
    (quest) => quest.quest_type?.toLowerCase() === "quiz"
  );

  /*
   * Debug information.
   */
  console.log("Total quests:", quests?.length ?? 0);
  console.log("Active quests:", activeQuests.length);
  console.log("Daily quests:", dailyQuests.length);
  console.log("Weekly quests:", weeklyQuests.length);
  console.log("Permanent quests:", permanentQuests.length);
  console.log("Quiz quests:", quizQuests.length);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#020617] text-white">

      {/* ========================================================= */}
      {/* AMBIENT BACKGROUND */}
      {/* ========================================================= */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute -left-48 -top-48 h-[650px] w-[650px] rounded-full bg-blue-600/[0.07] blur-[150px]" />

        <div className="absolute right-[-220px] top-[10%] h-[600px] w-[600px] rounded-full bg-purple-600/[0.06] blur-[150px]" />

        <div className="absolute bottom-[-250px] left-[25%] h-[600px] w-[600px] rounded-full bg-cyan-500/[0.035] blur-[150px]" />

      </div>


      {/* ========================================================= */}
      {/* NAVBAR */}
      {/* ========================================================= */}

      <nav className="relative z-30 border-b border-white/[0.07] bg-slate-950/60 backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6">

          {/* Logo */}

          <Link
            href="/"
            className="group flex items-center gap-3"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 shadow-[0_0_25px_rgba(59,130,246,0.08)] transition-all duration-200 group-hover:border-blue-400/40 group-hover:bg-blue-500/15"
            >
              <span className="text-base font-black text-blue-400">
                H
              </span>
            </div>

            <div>
              <p className="text-base font-black tracking-tight text-white">
                Hedera Quest
              </p>

              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500 sm:block">
                Learn • Explore • Earn
              </p>
            </div>

          </Link>


          {/* Navigation */}

          <div className="flex items-center gap-2 sm:gap-3">

            <Link
              href="/leaderboard"
              className="group hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-sm font-semibold text-slate-300 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-yellow-400/20 hover:bg-yellow-400/[0.06] hover:text-white sm:flex"
            >

              <span className="text-sm">
                🏆
              </span>

              <span>
                Leaderboard
              </span>

            </Link>


            <Link
              href="/dashboard"
              className="group flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-sm font-semibold text-slate-300 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/25 hover:bg-blue-500/[0.06] hover:text-white"
            >

              <span>
                Dashboard
              </span>

              <span className="text-slate-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-blue-400">
                →
              </span>

            </Link>


            <ConnectWallet />

          </div>

        </div>

      </nav>


      {/* ========================================================= */}
      {/* HERO */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-6 sm:pt-20 md:pt-24">

        <div className="max-w-4xl">

          {/* Eyebrow */}

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-500/[0.06] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-300">

            <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />

            Hedera Learning Adventure

          </div>


          {/* Heading */}

          <h1 className="max-w-4xl text-5xl font-black leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl md:text-7xl">

            Your journey through{" "}

            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
              Hedera
            </span>

            <br className="hidden sm:block" />

            starts here.

          </h1>


          {/* Description */}

          <p className="mt-7 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">

            Complete quests, test your knowledge, earn XP, unlock
            achievements, and build your reputation across the Hedera
            ecosystem.

          </p>


          {/* Hero Stats */}

          <div className="mt-9 flex flex-wrap items-center gap-3">

            <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5">

              <span className="text-sm">
                ⚡
              </span>

              <span className="text-sm font-semibold text-slate-300">
                Earn XP
              </span>

            </div>


            <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5">

              <span className="text-sm">
                🏆
              </span>

              <span className="text-sm font-semibold text-slate-300">
                Unlock Achievements
              </span>

            </div>


            <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5">

              <span className="text-sm">
                🎯
              </span>

              <span className="text-sm font-semibold text-slate-300">
                Master Hedera
              </span>

            </div>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* MAIN QUEST AREA */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-24 sm:px-6">


        {/* ======================================================= */}
        {/* QUIZ QUESTS */}
        {/* ======================================================= */}

        {quizQuests.length > 0 && (
          <div className="mt-12">

            <div className="mb-6 flex items-end justify-between gap-4">

              <div>

                <div className="flex items-center gap-2">

                  <div className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.7)]" />

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
                    Knowledge Quests
                  </p>

                </div>

                <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                  Quiz Quests
                </h2>

                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  Test your Hedera knowledge and earn XP.
                </p>

              </div>

            </div>


            <div className="rounded-[2rem] border border-white/[0.07] bg-white/[0.02] p-3 shadow-2xl backdrop-blur-xl sm:p-4">

              <QuestList
                quests={quizQuests}
              />

            </div>

          </div>
        )}


        {/* ======================================================= */}
        {/* QUEST OVERVIEW */}
        {/* ======================================================= */}

        <div className="mt-16">

          <div className="mb-6">

            <div className="flex items-center gap-2">

              <div className="h-1.5 w-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.7)]" />

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-400">
                Your Adventure
              </p>

            </div>

            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Quest Overview
            </h2>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Explore what&apos;s waiting for you across the ecosystem.
            </p>

          </div>


          <div className="rounded-[2rem] border border-white/[0.07] bg-white/[0.02] p-4 shadow-2xl backdrop-blur-xl sm:p-5">

            <QuestOverview
              quests={activeQuests}
            />

          </div>

        </div>


        {/* ======================================================= */}
        {/* DAILY CHALLENGE */}
        {/* ======================================================= */}

        {dailyQuests.length > 0 && (
          <div className="mt-16">

            <div className="mb-6 flex items-end justify-between">

              <div>

                <div className="flex items-center gap-2">

                  <div className="h-1.5 w-1.5 rounded-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.7)]" />

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
                    Daily Challenge
                  </p>

                </div>

                <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                  Today&apos;s Quest
                </h2>

                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  Complete today&apos;s challenge and earn bonus XP.
                </p>

              </div>


              <div className="hidden rounded-full border border-orange-400/15 bg-orange-400/[0.05] px-3 py-1.5 text-xs font-bold text-orange-300 sm:block">
                🔥 Daily
              </div>

            </div>


            <SpecialQuestList
              quests={dailyQuests}
            />

          </div>
        )}


        {/* ======================================================= */}
        {/* WEEKLY CHALLENGE */}
        {/* ======================================================= */}

        {weeklyQuests.length > 0 && (
          <div className="mt-16">

            <div className="mb-6 flex items-end justify-between">

              <div>

                <div className="flex items-center gap-2">

                  <div className="h-1.5 w-1.5 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.7)]" />

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-yellow-400">
                    Weekly Challenge
                  </p>

                </div>

                <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                  This Week&apos;s Quest
                </h2>

                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  Take on the weekly challenge for a bigger XP reward.
                </p>

              </div>


              <div className="hidden rounded-full border border-yellow-400/15 bg-yellow-400/[0.05] px-3 py-1.5 text-xs font-bold text-yellow-300 sm:block">
                🏆 Weekly
              </div>

            </div>


            <SpecialQuestList
              quests={weeklyQuests}
            />

          </div>
        )}


        {/* ======================================================= */}
        {/* PERMANENT QUESTS */}
        {/* ======================================================= */}

        <div className="mt-16">

          <div className="mb-6">

            <div className="flex items-center gap-2">

              <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
                Keep Exploring
              </p>

            </div>

            <div className="mt-2 flex flex-wrap items-end justify-between gap-4">

              <div>

                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                  All Quests
                </h2>

                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  Explore the full collection of permanent Hedera quests.
                </p>

              </div>


              <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-500">
                {permanentQuests.length} quests
              </div>

            </div>

          </div>


          <div className="rounded-[2rem] border border-white/[0.07] bg-white/[0.02] p-3 shadow-2xl backdrop-blur-xl sm:p-4">

            <QuestList
              quests={permanentQuests}
            />

          </div>

        </div>


        {/* ======================================================= */}
        {/* BOTTOM CTA */}
        {/* ======================================================= */}

        <div className="relative mt-20 overflow-hidden rounded-[2rem] border border-blue-400/10 bg-gradient-to-br from-blue-500/[0.08] via-slate-900/70 to-purple-500/[0.06] p-8 text-center shadow-2xl sm:p-12">

          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 rounded-full bg-blue-500/[0.08] blur-[80px]" />

          <div className="relative">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-400">
              Your Journey
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Learn. Complete. Level Up.
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Every quest brings you one step closer to mastering
              the Hedera ecosystem.
            </p>

          </div>

        </div>

      </section>

    </main>
  );
}