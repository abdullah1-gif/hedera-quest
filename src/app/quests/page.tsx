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

const pageShell = "relative min-h-screen overflow-x-hidden bg-[#090b10] text-[#f4f4f5]";
const panel = "border border-white/[0.08] bg-[#10131c]/90 backdrop-blur-xl";
const eyebrow = "text-[10px] font-black uppercase tracking-[0.2em] text-[#8e929e]";

export default async function QuestsPage() {
  const { data: quests, error } = await supabase
    .from("quests")
    .select("id, title, description, category, difficulty, xp_reward, quest_type")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) console.error("Quests page error:", error);

  const questData = (quests ?? []) as Quest[];
  const totalXP = questData.reduce((total, quest) => total + (quest.xp_reward || 0), 0);

  return (
    <main className={pageShell}>
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-[380px] w-[380px] rounded-full bg-blue-500/[0.065] blur-[120px] sm:-left-40 sm:-top-40 sm:h-[520px] sm:w-[520px] sm:blur-[140px]" />
        <div className="absolute -right-32 top-[20%] h-[400px] w-[400px] rounded-full bg-purple-500/[0.045] blur-[120px] sm:right-[-180px] sm:h-[560px] sm:w-[560px] sm:blur-[150px]" />
        <div className="absolute bottom-[-180px] left-[20%] h-[380px] w-[380px] rounded-full bg-cyan-400/[0.03] blur-[120px] sm:bottom-[-240px] sm:left-[30%] sm:h-[520px] sm:w-[520px] sm:blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:72px_72px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,11,16,0.35)_55%,rgba(9,11,16,0.88)_100%)]" />
      </div>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-9 pt-10 sm:px-6 sm:pb-12 sm:pt-16 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] px-3 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#63a8ff]">
              <span className="h-1.5 w-1.5 bg-[#63a8ff] shadow-[0_0_10px_rgba(99,168,255,0.7)]" />
              Quest Hub
            </div>
            <h1 className="mt-5 text-[40px] font-black uppercase leading-[1.02] tracking-[-0.055em] text-white sm:mt-6 sm:text-5xl md:text-6xl">
              Learn Hedera.
              <br />
              <span className="text-[#63a8ff]">Complete Quests.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#8e929e] sm:text-lg sm:leading-8">
              Explore interactive quests, test your Hedera knowledge, earn XP, and level up your profile as you discover the ecosystem.
            </p>
          </div>

          <div className={`${panel} hidden rounded-[4px] p-5 lg:block`}>
            <p className={eyebrow}>Quest rewards pool</p>
            <p className="mt-3 text-3xl font-black tracking-tight text-[#63a8ff]">{totalXP.toLocaleString()} <span className="text-sm font-bold text-[#8e929e]">XP</span></p>
            <p className="mt-2 text-xs leading-5 text-[#8e929e]">Total XP available across active quests.</p>
            <div className="mt-4 h-px bg-white/[0.08]" />
            <p className="mt-3 text-xs text-[#8e929e]">Choose a quest. Learn something new. Level up.</p>
          </div>
        </div>

        <div className="mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3">
          <div className={`${panel} rounded-[4px] p-4 transition-colors hover:border-[#63a8ff]/25`}>
            <p className={eyebrow}>Available</p>
            <p className="mt-2 text-2xl font-black tracking-tight text-white">{questData.length}</p>
            <p className="mt-1 text-xs text-[#8e929e]">Active quests</p>
          </div>
          <div className={`${panel} rounded-[4px] p-4 transition-colors hover:border-[#63a8ff]/25`}>
            <p className={eyebrow}>Reward</p>
            <p className="mt-2 text-2xl font-black tracking-tight text-[#63a8ff]">XP</p>
            <p className="mt-1 text-xs text-[#8e929e]">Earn as you learn</p>
          </div>
          <div className={`${panel} col-span-2 rounded-[4px] p-4 transition-colors hover:border-[#63a8ff]/25 sm:col-span-1`}>
            <p className={eyebrow}>Progress</p>
            <p className="mt-2 text-2xl font-black tracking-tight text-white">Level Up</p>
            <p className="mt-1 text-xs text-[#8e929e]">Build your reputation</p>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-7">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-5 bg-[#63a8ff]/60" />
              <p className={eyebrow}>Explore</p>
            </div>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.035em] text-white sm:text-3xl">Available Quests</h2>
            <p className="mt-2 text-sm text-[#8e929e]">Choose a quest and start earning XP.</p>
          </div>
          <span className="hidden border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-xs font-bold text-[#8e929e] sm:inline-flex">
            {questData.length} {questData.length === 1 ? "QUEST" : "QUESTS"}
          </span>
        </div>
        <QuestList quests={questData} />
      </section>
      <Footer />
    </main>
  );
}