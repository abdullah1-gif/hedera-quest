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
    const availableFrom = new Date(
      quest.available_from
    );

    const availableUntil = new Date(
      quest.available_until
    );

    return (
      now >= availableFrom &&
      now < availableUntil
    );
  }

  // Unknown quest types are not shown.
  return false;
};

  /*
   * Only active + currently available quests.
   */
  const activeQuests = (quests ?? []).filter(
    (quest) => isQuestAvailable(quest as Quest)
  );

  /*
   * Quest type filtering.
   *
   * toLowerCase() makes this work even if Supabase contains
   * Daily / DAILY / daily etc.
   */
  const dailyQuests = activeQuests.filter(
    (quest) =>
      quest.quest_type?.toLowerCase() === "daily"
  );

  const weeklyQuests = activeQuests.filter(
    (quest) =>
      quest.quest_type?.toLowerCase() === "weekly"
  );

  const permanentQuests = activeQuests.filter(
    (quest) =>
      quest.quest_type?.toLowerCase() === "permanent"
  );

const quizQuests = activeQuests.filter(
  (quest) =>
    quest.quest_type?.toLowerCase() === "quiz"
);


  /*
   * Debug information.
   *
   * Check your browser/server terminal if Daily Quest
   * still doesn't appear.
   */
  console.log("Total quests:", quests?.length ?? 0);
  console.log("Active quests:", activeQuests.length);
  console.log("Daily quests:", dailyQuests.length);
  console.log("Weekly quests:", weeklyQuests.length);
  console.log("Permanent quests:", permanentQuests.length);
  console.log("Quiz quests:", quizQuests.length);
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

          <div className="flex items-center gap-3">

            <Link
              href="/leaderboard"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              🏆 Leaderboard
            </Link>

            <Link
              href="/dashboard"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Dashboard
            </Link>

            <ConnectWallet />

          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-20">

        {/* Hero */}

        <div className="max-w-3xl">

          <div className="mb-6 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
            Learn • Explore • Complete • Earn
          </div>

          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            Your journey through Hedera starts here.
          </h1>

          <p className="mt-6 text-lg leading-8 text-slate-400">
            Complete quests, earn XP, unlock achievements, and build
            your Hedera reputation.
          </p>

        </div>

{/* Quiz Quests */}

{quizQuests.length > 0 && (
  <div className="mt-14">

    <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
      Knowledge Quests
    </p>

    <h2 className="mt-2 text-3xl font-bold">
      Quiz Quests
    </h2>

    <p className="mt-2 text-slate-400">
      Test your Hedera knowledge and earn XP.
    </p>

    <QuestList
      quests={quizQuests}
    />

  </div>
)}


        {/* Quest Overview */}

        <div className="mt-16">

          <h2 className="text-3xl font-bold">
            Quest Overview
          </h2>

          <QuestOverview
            quests={activeQuests}
          />

        </div>

        {/* Daily Challenges */}

        {dailyQuests.length > 0 && (
          <div className="mt-14">

            <div className="flex items-end justify-between">
              <div>

                <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  Daily Challenge
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  🔥 Today&apos;s Quest
                </h2>

                <p className="mt-2 text-slate-400">
                  Complete today&apos;s challenge and earn bonus XP.
                </p>

              </div>
            </div>

            <SpecialQuestList
              quests={dailyQuests}
            />

          </div>
        )}

        {/* Weekly Challenges */}

        {weeklyQuests.length > 0 && (
          <div className="mt-14">

            <div>

              <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Weekly Challenge
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                🏆 This Week&apos;s Quest
              </h2>

              <p className="mt-2 text-slate-400">
                Take on the weekly challenge for a bigger XP reward.
              </p>

            </div>

            <SpecialQuestList
              quests={weeklyQuests}
            />

          </div>
        )}

        {/* Permanent Quests */}

        <div className="mt-16">

          <h2 className="text-3xl font-bold">
            All Quests
          </h2>

          <p className="mt-2 text-slate-400">
            Explore the full collection of permanent Hedera quests.
          </p>

          <QuestList
            quests={permanentQuests}
          />

        </div>

      </section>
    </main>
  );
}