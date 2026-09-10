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
    <main className="relative min-h-screen overflow-hidden bg-[#020617] text-white">

      {/* ====================================================== */}
      {/* BACKGROUND GLOWS */}
      {/* ====================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/[0.07] blur-[130px]" />

        <div className="absolute right-[-180px] top-[15%] h-[550px] w-[550px] rounded-full bg-purple-600/[0.06] blur-[140px]" />

        <div className="absolute bottom-[-220px] left-[25%] h-[500px] w-[500px] rounded-full bg-cyan-500/[0.04] blur-[140px]" />

      </div>


      {/* ====================================================== */}
      {/* HERO */}
      {/* ====================================================== */}

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-8 pt-12 sm:px-6 sm:pb-10 sm:pt-16">

        <div className="max-w-3xl">

          {/* Small badge */}

          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-500/[0.07] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-300">

            <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />

            Quest Hub

          </div>


          {/* Heading */}

          <h1 className="mt-6 text-4xl font-black leading-[1.05] tracking-[-0.04em] text-white sm:text-5xl md:text-6xl">

            Learn Hedera.
            <br />

            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
              Complete Quests.
            </span>

          </h1>


          {/* Description */}

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
            Explore interactive quests, test your Hedera knowledge,
            earn XP, and level up your profile as you discover the
            ecosystem.
          </p>

        </div>


        {/* ==================================================== */}
        {/* QUICK STATS */}
        {/* ==================================================== */}

        <div className="mt-9 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-4 backdrop-blur-xl">

            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600">
              Available
            </p>

            <p className="mt-1 text-2xl font-black text-white">
              {questData.length}
            </p>

          </div>


          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-4 backdrop-blur-xl">

            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600">
              Earn
            </p>

            <p className="mt-1 text-2xl font-black text-emerald-400">
              XP
            </p>

          </div>


          <div className="col-span-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-4 backdrop-blur-xl sm:col-span-1">

            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600">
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

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-20 sm:px-6">

        <div className="mb-6 flex items-end justify-between gap-4">

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-600">
              Explore
            </p>

            <h2 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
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