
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

const pageShell =
  "relative min-h-screen overflow-x-clip bg-[#090b10] text-[#f4f4f5]";

const panel =
  "rounded-2xl border border-white/[0.08] bg-[#10131c]/80 shadow-[0_16px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl";

const eyebrow =
  "text-[10px] font-black uppercase tracking-[0.2em] text-[#929bad]";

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
  const totalXP = questData.reduce(
    (total, quest) => total + (quest.xp_reward || 0),
    0
  );

  const dailyCount = questData.filter(
    (quest) => quest.quest_type?.toLowerCase() === "daily"
  ).length;

  const weeklyCount = questData.filter(
    (quest) => quest.quest_type?.toLowerCase() === "weekly"
  ).length;

  const permanentCount = questData.filter(
    (quest) => quest.quest_type?.toLowerCase() === "permanent"
  ).length;

  return (
    <main className={pageShell}>
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#1e88ff]/[0.12] blur-[125px] sm:h-[560px] sm:w-[560px] sm:blur-[155px]" />

        <div className="absolute -right-40 top-[16%] h-[420px] w-[420px] rounded-full bg-violet-500/[0.075] blur-[130px] sm:h-[580px] sm:w-[580px] sm:blur-[160px]" />

        <div className="absolute -bottom-52 left-[15%] h-[420px] w-[420px] rounded-full bg-cyan-400/[0.045] blur-[130px] sm:left-[30%] sm:h-[560px] sm:w-[560px] sm:blur-[160px]" />

        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:64px_64px]" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(9,11,16,0.4)_60%,#090b10_100%)]" />
      </div>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pb-12 sm:pt-14 lg:px-8 lg:pt-16">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#10131c]/75 p-5 shadow-[0_25px_90px_rgba(0,0,0,0.2)] backdrop-blur-xl sm:p-8 md:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-[#1e88ff]/[0.12] blur-[100px] sm:h-[420px] sm:w-[420px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 right-[30%] h-72 w-72 rounded-full bg-violet-500/[0.06] blur-[100px]"
          />

          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#3fa7ff]/65 to-transparent" />

          <div className="relative grid gap-9 lg:grid-cols-[1fr_280px] lg:items-center lg:gap-12">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#3fa7ff]/25 bg-[#3fa7ff]/[0.08] px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#8ecaff] sm:text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3fa7ff] shadow-[0_0_10px_rgba(63,167,255,0.8)]" />
                Hedera Quest Hub
              </div>

              <h1 className="mt-6 text-[38px] font-black leading-[1.04] tracking-[-0.055em] text-white sm:text-5xl md:text-6xl lg:text-[68px]">
                Learn Hedera.
                <br />
                <span className="bg-gradient-to-r from-[#63a8ff] via-[#8ac5ff] to-[#a9a5ff] bg-clip-text text-transparent">
                  Complete Quests.
                </span>
              </h1>

              <div className="mt-6 flex items-center gap-1.5">
                <span className="h-1 w-12 rounded-full bg-[#3fa7ff]" />
                <span className="h-1 w-5 rounded-full bg-[#3fa7ff]/50" />
                <span className="h-1 w-2 rounded-full bg-violet-400/50" />
              </div>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-[#a0a8b8] sm:text-base sm:leading-8">
                Explore interactive challenges, test your Hedera knowledge,
                earn XP, and level up your profile as you discover the
                ecosystem.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#available-quests"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-black text-[#090b10] transition duration-300 hover:-translate-y-0.5 hover:bg-[#b8dcff] hover:shadow-[0_10px_35px_rgba(63,167,255,0.16)] sm:text-sm"
                >
                  Explore Quests
                  <span>↓</span>
                </a>

                <span className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-xs font-semibold text-[#a0a8b8]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Learn · Complete · Level Up
                </span>
              </div>
            </div>

            {/* XP reward feature */}
            <div className="relative">
              <div className="absolute -inset-3 rounded-3xl bg-[#3fa7ff]/[0.045] blur-2xl" />

              <div className="relative overflow-hidden rounded-2xl border border-[#3fa7ff]/20 bg-[#0b111d]/90 p-5 sm:p-6">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#3fa7ff]/70 to-transparent" />

                <div className="flex items-center justify-between gap-3">
                  <p className={eyebrow}>Total XP available</p>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#3fa7ff]/20 bg-[#3fa7ff]/[0.08] text-lg text-[#8ecaff]">
                    ✦
                  </span>
                </div>

                <p className="mt-5 break-words text-4xl font-black tracking-[-0.045em] text-white sm:text-5xl">
                  {totalXP.toLocaleString()}
                </p>

                <p className="mt-2 text-sm font-bold text-[#63a8ff]">
                  XP reward pool
                </p>

                <p className="mt-3 text-xs leading-6 text-[#858fa2]">
                  Earn experience by completing active quests and growing your
                  Hedera knowledge.
                </p>

                <div className="my-5 h-px bg-white/[0.08]" />

                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#858fa2]">Active challenges</span>
                  <span className="font-extrabold text-white">
                    {questData.length}
                  </span>
                </div>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full w-full rounded-full bg-gradient-to-r from-[#3fa7ff] to-violet-400 opacity-80" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overview cards */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-4 sm:gap-4">
          <div className={`${panel} p-4 transition-colors hover:border-[#3fa7ff]/25 sm:p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className={eyebrow}>Available</p>
              <span className="text-sm text-[#63a8ff]">◈</span>
            </div>
            <p className="mt-3 text-3xl font-black tracking-tight text-white">
              {questData.length}
            </p>
            <p className="mt-1 text-[11px] text-[#858c9c]">Active quests</p>
          </div>

          <div className={`${panel} p-4 transition-colors hover:border-[#3fa7ff]/25 sm:p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className={eyebrow}>Daily</p>
              <span className="text-sm">⚡</span>
            </div>
            <p className="mt-3 text-3xl font-black tracking-tight text-white">
              {dailyCount}
            </p>
            <p className="mt-1 text-[11px] text-[#858c9c]">Daily challenges</p>
          </div>

          <div className={`${panel} p-4 transition-colors hover:border-violet-400/25 sm:p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className={eyebrow}>Weekly</p>
              <span className="text-sm">🔥</span>
            </div>
            <p className="mt-3 text-3xl font-black tracking-tight text-white">
              {weeklyCount}
            </p>
            <p className="mt-1 text-[11px] text-[#858c9c]">Weekly challenges</p>
          </div>

          <div className={`${panel} p-4 transition-colors hover:border-cyan-400/25 sm:p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className={eyebrow}>Permanent</p>
              <span className="text-sm">♾️</span>
            </div>
            <p className="mt-3 text-3xl font-black tracking-tight text-white">
              {permanentCount}
            </p>
            <p className="mt-1 text-[11px] text-[#858c9c]">Always available</p>
          </div>
        </div>
      </section>

      {/* Quest listing */}
      <section
        id="available-quests"
        className="relative z-10 mx-auto max-w-6xl scroll-mt-28 px-4 pb-16 pt-5 sm:px-6 sm:pb-20 sm:pt-7 lg:px-8"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-6 bg-[#3fa7ff]" />
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#63a8ff]">
                Explore the ecosystem
              </p>
            </div>

            <h2 className="mt-3 text-2xl font-black tracking-[-0.04em] text-white sm:text-3xl md:text-4xl">
              Available Quests
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#929bad]">
              Pick your next challenge, build your knowledge, and earn XP as
              you progress.
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-4 py-2.5 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3fa7ff]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#a0a8b8]">
              {questData.length}{" "}
              {questData.length === 1 ? "Quest" : "Quests"}
            </span>
          </div>
        </div>

        <QuestList quests={questData} />
      </section>

      <div className="relative z-10">
        <Footer />
      </div>
    </main>
  );
}