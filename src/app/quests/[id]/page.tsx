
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

const panel =
  "rounded-3xl border border-white/[0.08] bg-[#10131c]/85 shadow-[0_24px_90px_rgba(0,0,0,0.22)] backdrop-blur-xl";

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

  // Questions are fetched server-side. Correct answers are never exposed here.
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
        <div className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-[#1e88ff]/[0.12] blur-[140px]" />
        <div className="absolute right-[-180px] top-[15%] h-[520px] w-[520px] rounded-full bg-violet-500/[0.07] blur-[150px]" />
        <div className="absolute bottom-[-220px] left-[25%] h-[480px] w-[480px] rounded-full bg-cyan-400/[0.045] blur-[140px]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:64px_64px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(9,11,16,0.4)_65%,#090b10_100%)]" />
      </div>

      <section className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12 lg:px-8">
        {/* Navigation */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/quests"
            className="group inline-flex items-center gap-3 rounded-full border border-white/[0.09] bg-[#10131c]/80 py-2 pl-2 pr-5 text-sm font-semibold text-[#b0b5c2] backdrop-blur-xl transition hover:border-[#3fa7ff]/40 hover:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-lg text-[#63a8ff] transition group-hover:border-[#3fa7ff]/40 group-hover:bg-[#3fa7ff]/10">
              ←
            </span>
            Back to Quests
          </Link>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9ca3b2]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.65)]" />
            Quest Learning Hub
          </div>
        </div>

        {/* Quest hero */}
        <div className={`${panel} relative isolate overflow-hidden`}>
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute -right-20 -top-36 h-96 w-96 rounded-full bg-[#1e88ff]/[0.12] blur-[100px]" />
            <div className="absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-violet-500/[0.07] blur-[110px]" />
          </div>

          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#3fa7ff]/70 to-transparent" />

          <div className="relative p-5 sm:p-8 md:p-10 lg:p-12">
            {/* Eyebrow */}
            <div className="mb-7 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#3fa7ff]/25 bg-[#3fa7ff]/[0.09] px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#83c4ff]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3fa7ff] shadow-[0_0_10px_rgba(63,167,255,0.8)]" />
                {quest.category}
              </span>

              <span className="rounded-full border border-white/[0.09] bg-white/[0.035] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a8adba]">
                {quest.difficulty}
              </span>
            </div>

            {/* Title */}
            <div className="max-w-4xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#777f91]">
                YOUR NEXT CHALLENGE
              </p>

              <h1 className="text-3xl font-black leading-[1.12] tracking-[-0.04em] text-white sm:text-4xl md:text-5xl lg:text-6xl">
                {quest.title}
              </h1>

              <div className="mt-6 flex items-center gap-1.5">
                <span className="h-1 w-12 rounded-full bg-[#3fa7ff]" />
                <span className="h-1 w-5 rounded-full bg-[#3fa7ff]/50" />
                <span className="h-1 w-2 rounded-full bg-violet-400/50" />
              </div>

              <p className="mt-6 max-w-3xl whitespace-pre-line text-sm leading-7 text-[#a1a7b5] sm:text-base sm:leading-8">
                {quest.description}
              </p>
            </div>

            {/* Reward */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#3fa7ff]/20 bg-[#3fa7ff]/[0.055] p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#3fa7ff]/20 bg-[#3fa7ff]/10 text-xl text-[#83c4ff]">
                    ✦
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8e98aa]">
                      XP REWARD
                    </p>
                    <p className="mt-1 text-2xl font-black tracking-tight text-white">
                      +{quest.xp_reward}{" "}
                      <span className="text-sm font-bold text-[#83c4ff]">
                        XP
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] text-lg text-[#aeb6c7]">
                    ↗
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8e98aa]">
                      NETWORK
                    </p>
                    <p className="mt-1 text-base font-extrabold text-white">
                      Built on Hedera
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz area */}
        <section className="mt-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-1">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#3fa7ff]">
                TIME TO LEARN
              </p>
              <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Complete your quest
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#858c9c]">
                Follow the instructions below to complete this challenge and
                earn your XP.
              </p>
            </div>

            <span className="hidden rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#9098a8] sm:inline-flex">
              Pengu Rebels
            </span>
          </div>

          <div className={`${panel} relative overflow-hidden p-4 sm:p-7 md:p-9`}>
            <div className="pointer-events-none absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-[#3fa7ff]/35 to-transparent" />

            <QuestGuard questId={quest.id}>
              <Quiz
                questions={(questions ?? []) as Question[]}
                questId={quest.id}
                verificationType={quest.verification_type}
                requiredTokenId={quest.nft_token_id}
              />
            </QuestGuard>
          </div>
        </section>

        {/* Footer branding */}
        <footer className="mt-10 flex flex-col items-center justify-center gap-3 text-center">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[#777f91]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3fa7ff]" />
            Pengu Rebels
            <span className="text-[#363d4b]">/</span>
            Built on Hedera
          </div>
          <p className="text-xs text-[#555d6d]">
            Learn something new. Complete quests. Earn XP.
          </p>
        </footer>
      </section>
    </main>
  );
}