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
};

export default async function QuestsPage() {
  const { data: quests, error } = await supabase
    .from("quests")
    .select(
      "id, title, description, category, difficulty, xp_reward"
    )
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Quests page error:", error);
  }

  const questData = (quests ?? []) as Quest[];

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#020617] text-white">
      {/* ====================================================== */}
      {/* BACKGROUND GLOWS */}
      {/* ====================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-[360px] w-[360px] rounded-full bg-blue-600/[0.07] blur-[110px] sm:-left-40 sm:-top-40 sm:h-[500px] sm:w-[500px] sm:blur-[130px]" />

        <div className="absolute -right-32 top-[18%] h-[380px] w-[380px] rounded-full bg-purple-600/[0.06] blur-[110px] sm:right-[-180px] sm:h-[550px] sm:w-[550px] sm:blur-[140px]" />

        <div className="absolute bottom-[-160px] left-[10%] h-[360px] w-[360px] rounded-full bg-cyan-500/[0.04] blur-[110px] sm:bottom-[-220px] sm:left-[25%] sm:h-[500px] sm:w-[500px] sm:blur-[140px]" />
      </div>

      {/* ====================================================== */}
      {/* HERO */}
      {/* ====================================================== */}

      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-7 pt-9 sm:px-6 sm:pb-10 sm:pt-16 lg:px-8">
        <div className="max-w-3xl">
          {/* Small badge */}

          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-500/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-blue-300 sm:px-3.5 sm:text-[11px] sm:tracking-[0.16em]">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
            Quest Hub
          </div>

          {/* Heading */}

          <h1 className="mt-5 text-[40px] font-black leading-[1.04] tracking-[-0.045em] text-white sm:mt-6 sm:text-5xl md:text-6xl">
            Learn Hedera.
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
              Complete Quests.
            </span>
          </h1>

          {/* Description */}

          <p className="mt-4 max-w-2xl text-[15px] leading-6 text-slate-400 sm:mt-5 sm:text-lg sm:leading-8">
            Explore interactive quests, test your Hedera knowledge,
            earn XP, and level up your profile as you discover the
            ecosystem.
          </p>
        </div>

        {/* ==================================================== */}
        {/* QUICK STATS */}
        {/* ==================================================== */}

        <div className="mt-7 grid max-w-2xl grid-cols-2 gap-2.5 sm:mt-9 sm:grid-cols-3 sm:gap-3">
          {/* Available */}

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3.5 backdrop-blur-xl sm:px-4 sm:py-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-600 sm:text-[10px] sm:tracking-[0.15em]">
              Available
            </p>

            <p className="mt-1 text-2xl font-black text-white sm:text-2xl">
              {questData.length}
            </p>
          </div>

          {/* Earn */}

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3.5 backdrop-blur-xl sm:px-4 sm:py-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-600 sm:text-[10px] sm:tracking-[0.15em]">
              Earn
            </p>

            <p className="mt-1 text-2xl font-black text-emerald-400">
              XP
            </p>
          </div>

          {/* Progress */}

          <div className="col-span-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3.5 backdrop-blur-xl sm:col-span-1 sm:px-4 sm:py-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-600 sm:text-[10px] sm:tracking-[0.15em]">
              Progress
            </p>

            <p className="mt-1 text-2xl font-black text-blue-400">
              Level Up
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================== */}
      {/* QUEST LIST */}
      {/* ====================================================== */}

      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-slate-600 sm:text-xs sm:tracking-[0.18em]">
              Explore
            </p>

            <h2 className="mt-1 text-[23px] font-black tracking-tight text-white sm:text-3xl">
              Available Quests
            </h2>
          </div>
        </div>

        <QuestList quests={questData} />
      </section>

      {/* ====================================================== */}
      {/* GLOBAL FOOTER */}
      {/* ====================================================== */}

      <Footer />
    </main>
  );
}