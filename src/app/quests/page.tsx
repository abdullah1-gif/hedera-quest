import { supabase } from "@/lib/supabase";
import QuestList from "@/components/QuestList";
import Footer from "@/components/Footer";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  xp_reward: number;
  quest_type: string;
};

export default async function QuestsPage() {
  const { data: quests, error } = await supabase
    .from("quests")
    .select(
      "id, title, description, category, difficulty, xp_reward, quest_type"
    )
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Quests page error:", error);
  }

  const questData = (quests ?? []) as Quest[];

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#08090c] text-white">

      {/* ====================================================== */}
      {/* AMBIENT BACKGROUND */}
      {/* ====================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute -left-32 -top-32 h-[380px] w-[380px] rounded-full bg-blue-500/[0.065] blur-[120px] sm:-left-40 sm:-top-40 sm:h-[520px] sm:w-[520px] sm:blur-[140px]" />

        <div className="absolute -right-32 top-[20%] h-[400px] w-[400px] rounded-full bg-purple-500/[0.055] blur-[120px] sm:right-[-180px] sm:h-[560px] sm:w-[560px] sm:blur-[150px]" />

        <div className="absolute bottom-[-180px] left-[20%] h-[380px] w-[380px] rounded-full bg-cyan-400/[0.035] blur-[120px] sm:bottom-[-240px] sm:left-[30%] sm:h-[520px] sm:w-[520px] sm:blur-[150px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.25)_55%,rgba(8,9,12,0.8)_100%)]" />

      </div>


      {/* ====================================================== */}
      {/* HERO */}
      {/* ====================================================== */}

      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pb-11 sm:pt-16 lg:px-8">

        <div className="max-w-3xl">

          {/* Badge */}

          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.045] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-300 sm:text-[11px]">

            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_9px_rgba(34,211,238,0.8)]" />

            Quest Hub

          </div>


          {/* Heading */}

          <h1 className="mt-5 text-[40px] font-black leading-[1.03] tracking-[-0.045em] text-white sm:mt-6 sm:text-5xl md:text-6xl">

            Learn Hedera.
            <br />

            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
              Complete Quests.
            </span>

          </h1>


          {/* Description */}

          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-slate-500 sm:text-lg sm:leading-8">
            Explore interactive quests, test your Hedera knowledge,
            earn XP, and level up your profile as you discover the
            ecosystem.
          </p>

        </div>


        {/* ==================================================== */}
        {/* QUICK STATS */}
        {/* ==================================================== */}

        <div className="mt-8 grid max-w-3xl grid-cols-2 gap-2.5 sm:mt-10 sm:grid-cols-3 sm:gap-3">

          {/* Available */}

          <div className="group rounded-2xl border border-white/[0.07] bg-white/[0.022] px-4 py-4 backdrop-blur-xl transition-all duration-300 hover:border-blue-400/15 hover:bg-white/[0.035]">

            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600 sm:text-[10px]">
              Available
            </p>

            <p className="mt-1.5 text-2xl font-black tracking-tight text-white">
              {questData.length}
            </p>

            <p className="mt-1 text-[10px] text-slate-600">
              Active quests
            </p>

          </div>


          {/* XP */}

          <div className="group rounded-2xl border border-white/[0.07] bg-white/[0.022] px-4 py-4 backdrop-blur-xl transition-all duration-300 hover:border-emerald-400/15 hover:bg-white/[0.035]">

            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600 sm:text-[10px]">
              Reward
            </p>

            <p className="mt-1.5 text-2xl font-black tracking-tight text-emerald-400">
              XP
            </p>

            <p className="mt-1 text-[10px] text-slate-600">
              Earn as you learn
            </p>

          </div>


          {/* Progress */}

          <div className="col-span-2 group rounded-2xl border border-white/[0.07] bg-white/[0.022] px-4 py-4 backdrop-blur-xl transition-all duration-300 hover:border-cyan-400/15 hover:bg-white/[0.035] sm:col-span-1">

            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600 sm:text-[10px]">
              Progress
            </p>

            <p className="mt-1.5 text-2xl font-black tracking-tight text-cyan-400">
              Level Up
            </p>

            <p className="mt-1 text-[10px] text-slate-600">
              Build your reputation
            </p>

          </div>

        </div>

      </section>


      {/* ====================================================== */}
      {/* QUEST LIST */}
      {/* ====================================================== */}

      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">

        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-7">

          <div>

            <div className="flex items-center gap-2">

              <span className="h-px w-5 bg-cyan-400/40" />

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600 sm:text-xs">
                Explore
              </p>

            </div>

            <h2 className="mt-2 text-[24px] font-black tracking-[-0.025em] text-white sm:text-3xl">
              Available Quests
            </h2>

            <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
              Choose a quest and start earning XP.
            </p>

          </div>

        </div>


        {/* Quest cards */}

        <QuestList quests={questData} />

      </section>


      {/* ====================================================== */}
      {/* FOOTER */}
      {/* ====================================================== */}

      <Footer />

    </main>
  );
}