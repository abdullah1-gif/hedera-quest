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
  nft_token_id: string | null;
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
      "id, title, description, category, difficulty, xp_reward, verification_type, nft_token_id"
    )
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error || !quest) {
    notFound();
  }

  /*
    Quiz questions are fetched server-side.
    We do NOT expose correct_option to the browser.
  */
  const { data: questions, error: questionsError } = await supabaseAdmin
    .from("quest_questions")
    .select("id, question, option_a, option_b, option_c, option_d")
    .eq("quest_id", id)
    .order("created_at", { ascending: true });

  if (questionsError) {
    console.error("Quest questions error:", questionsError);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#63a8ff]/[0.07] blur-[140px]" />
        <div className="absolute right-[-180px] top-[18%] h-[520px] w-[520px] rounded-full bg-[#63a8ff]/[0.045] blur-[150px]" />
        <div className="absolute bottom-[-220px] left-[28%] h-[480px] w-[480px] rounded-full bg-cyan-400/[0.035] blur-[140px]" />
        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,11,16,0.25)_55%,rgba(9,11,16,0.75)_100%)]" />
      </div>

      <section className="relative z-10 mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6 sm:py-12 md:py-16">
        {/* Back navigation */}
        <div className="mb-7">
          <Link
            href="/quests"
            className="group inline-flex items-center gap-3 border border-white/[0.09] bg-[#10131c] px-4 py-2.5 text-sm font-bold text-[#8e929e] transition-colors duration-200 hover:border-[#63a8ff]/40 hover:text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center border border-white/[0.09] bg-white/[0.025] text-[#63a8ff] transition-colors group-hover:border-[#63a8ff]/40">
              ←
            </span>
            <span>Back to Quests</span>
          </Link>
        </div>

        {/* Quest detail panel */}
        <div className="relative overflow-hidden border border-white/[0.09] bg-[#10131c]/95 shadow-2xl shadow-black/30">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#63a8ff]/[0.055] blur-[110px]" />
            <div className="absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-cyan-400/[0.035] blur-[110px]" />
          </div>
          <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#63a8ff]/50 to-transparent" />

          <div className="relative p-5 sm:p-8 md:p-10">
            {/* Quest metadata */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 border border-[#63a8ff]/25 bg-[#63a8ff]/[0.07] px-3.5 py-1.5 text-xs font-bold capitalize tracking-wide text-[#8ec2ff]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#63a8ff] shadow-[0_0_9px_rgba(99,168,255,0.7)]" />
                {quest.category}
              </span>
              <span className="border border-white/[0.10] bg-white/[0.025] px-3.5 py-1.5 text-xs font-bold capitalize tracking-wide text-[#a6a9b3]">
                {quest.difficulty}
              </span>
              <span className="inline-flex items-center border border-[#63a8ff]/25 bg-[#63a8ff]/[0.06] px-3.5 py-1.5 text-xs font-black tracking-wide text-[#8ec2ff]">
                +{quest.xp_reward} XP
              </span>
            </div>

            {/* Quest title */}
            <div className="mt-7">
              <h1 className="max-w-3xl text-3xl font-black leading-[1.08] tracking-[-0.035em] text-[#f4f4f5] sm:text-5xl">
                {quest.title}
              </h1>
              <div className="mt-5 flex items-center gap-1.5">
                <div className="h-1 w-10 bg-[#63a8ff]" />
                <div className="h-1 w-3 bg-[#63a8ff]/45" />
                <div className="h-1 w-1.5 bg-cyan-300/30" />
              </div>
            </div>

            {/* Quest description */}
            <p className="mt-5 max-w-3xl text-sm leading-7 text-[#8e929e] sm:text-base sm:leading-8">
              {quest.description}
            </p>

            <div className="my-8 h-px bg-gradient-to-r from-white/[0.10] via-white/[0.05] to-transparent" />

            {/* Quest interaction */}
            <QuestGuard questId={quest.id}>
              <Quiz
                questions={(questions ?? []) as Question[]}
                questId={quest.id}
                verificationType={quest.verification_type}
                requiredTokenId={quest.nft_token_id}
              />
            </QuestGuard>
          </div>
        </div>

        {/* Footer branding */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-center text-[10px] font-bold uppercase tracking-[0.25em] text-[#555b68]">
          <span className="h-1 w-1 rounded-full bg-[#63a8ff]/70" />
          Pengu Rebels
          <span className="text-[#343945]">•</span>
          Built on Hedera
        </div>
      </section>
    </main>
  );
}