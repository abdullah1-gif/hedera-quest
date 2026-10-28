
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
  required_token_id: string | null;
  nft_any_collection: boolean;
  project_name: string | null;
  project_logo_url: string | null;
  project_banner_url: string | null;
  project_background_url: string | null;
  project_accent_color: string | null;
  project_gallery_urls: string[] | null;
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

function isValidHexColor(value: string | null | undefined): boolean {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

export default async function QuestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data, error } = await supabase
    .from("quests")
    .select(`
      id,
      title,
      description,
      category,
      difficulty,
      xp_reward,
      verification_type,
      nft_token_id,
      required_token_id,
      nft_any_collection,
      project_name,
      project_logo_url,
      project_banner_url,
      project_background_url,
      project_accent_color,
      project_gallery_urls
    `)
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error || !data) {
    notFound();
  }

  const quest = data as Quest;

  const projectName = quest.project_name?.trim() || "Pengu Rebels";
  const projectAccent = isValidHexColor(quest.project_accent_color)
    ? quest.project_accent_color!
    : "#63a8ff";

  const projectLogo = quest.project_logo_url?.trim() || null;
  const projectBanner = quest.project_banner_url?.trim() || null;
  const projectBackground = quest.project_background_url?.trim() || null;

  const projectGallery: string[] = Array.isArray(quest.project_gallery_urls)
    ? Array.from(
        new Set(
          quest.project_gallery_urls.filter(
            (url): url is string =>
              typeof url === "string" && url.trim().length > 0
          ).map((url) => url.trim())
        )
      )
    : [];

  // Correct answers are deliberately excluded from the client-side data.
  const {
    data: questions,
    error: questionsError,
  } = await supabaseAdmin
    .from("quest_questions")
    .select("id, question, option_a, option_b, option_c, option_d")
    .eq("quest_id", id)
    .order("created_at", { ascending: true });

  if (questionsError) {
    console.error("Quest questions error:", questionsError);
  }

  const safeQuestions: Question[] = (questions ?? []).map(
    (question) => ({
      id: question.id,
      question: question.question,
      option_a: question.option_a,
      option_b: question.option_b,
      option_c: question.option_c,
      option_d: question.option_d,
    })
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full blur-[140px]"
          style={{ backgroundColor: `${projectAccent}1f` }}
        />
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
            className="group inline-flex items-center gap-3 rounded-full border border-white/[0.09] bg-[#10131c]/80 py-2 pl-2 pr-5 text-sm font-semibold text-[#b0b5c2] backdrop-blur-xl transition hover:border-white/20 hover:text-white"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-lg transition"
              style={{ color: projectAccent }}
            >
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
        <div
          className={`${panel} relative isolate overflow-hidden`}
          style={{
            borderColor: `${projectAccent}55`,
            backgroundImage: projectBackground
              ? `linear-gradient(rgba(9,11,16,0.78), rgba(9,11,16,0.94)), url("${projectBackground.replace(/["\\]/g, "")}")`
              : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div
              className="absolute -right-20 -top-36 h-96 w-96 rounded-full blur-[100px]"
              style={{ backgroundColor: `${projectAccent}20` }}
            />
            <div className="absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-violet-500/[0.07] blur-[110px]" />
          </div>

          <div
            className="absolute inset-x-8 top-0 h-px"
            style={{
              backgroundImage: `linear-gradient(to right, transparent, ${projectAccent}, transparent)`,
            }}
          />

          <div className="relative p-5 sm:p-8 md:p-10 lg:p-12">
            {/* Project branding */}
            <div className="mb-7">
              {projectBanner && (
                <div
                  className="relative mb-6 h-40 overflow-hidden rounded-2xl border sm:h-56 md:h-64"
                  style={{ borderColor: `${projectAccent}55` }}
                >
                  <img
                    src={projectBanner}
                    alt={`${projectName} project banner`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090b10]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-white backdrop-blur-md">
                    Project spotlight
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4">
                {projectLogo && (
                  <img
                    src={projectLogo}
                    alt={`${projectName} logo`}
                    className="h-14 w-14 rounded-xl border bg-black/20 object-contain p-1 sm:h-16 sm:w-16"
                    style={{ borderColor: `${projectAccent}60` }}
                  />
                )}

                <div>
                  <p
                    className="text-[10px] font-black uppercase tracking-[0.22em]"
                    style={{ color: projectAccent }}
                  >
                    PROJECT QUEST
                  </p>
                  <h2 className="mt-1 text-xl font-black text-white sm:text-2xl">
                    {projectName}
                  </h2>
                </div>
              </div>
            </div>

            {/* Quest category and difficulty */}
            <div className="mb-7 flex flex-wrap items-center gap-3">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.18em]"
                style={{
                  borderColor: `${projectAccent}55`,
                  backgroundColor: `${projectAccent}16`,
                  color: projectAccent,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: projectAccent }}
                />
                {quest.category}
              </span>

              <span className="rounded-full border border-white/[0.09] bg-white/[0.035] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a8adba]">
                {quest.difficulty}
              </span>
            </div>

            {/* Quest title and description */}
            <div className="max-w-4xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#777f91]">
                YOUR NEXT CHALLENGE
              </p>

              <h1 className="text-3xl font-black leading-[1.12] tracking-[-0.04em] text-white sm:text-4xl md:text-5xl lg:text-6xl">
                {quest.title}
              </h1>

              <div className="mt-6 flex items-center gap-1.5">
                <span
                  className="h-1 w-12 rounded-full"
                  style={{ backgroundColor: projectAccent }}
                />
                <span
                  className="h-1 w-5 rounded-full"
                  style={{ backgroundColor: `${projectAccent}80` }}
                />
                <span className="h-1 w-2 rounded-full bg-violet-400/50" />
              </div>

              <p className="mt-6 max-w-3xl whitespace-pre-line text-sm leading-7 text-[#a1a7b5] sm:text-base sm:leading-8">
                {quest.description}
              </p>
            </div>

            {/* Reward cards */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div
                className="rounded-2xl border p-4 sm:p-5"
                style={{
                  borderColor: `${projectAccent}45`,
                  backgroundColor: `${projectAccent}0e`,
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl border text-xl"
                    style={{
                      borderColor: `${projectAccent}45`,
                      backgroundColor: `${projectAccent}18`,
                      color: projectAccent,
                    }}
                  >
                    ✦
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8e98aa]">
                      XP REWARD
                    </p>
                    <p className="mt-1 text-2xl font-black tracking-tight text-white">
                      +{quest.xp_reward}{" "}
                      <span
                        className="text-sm font-bold"
                        style={{ color: projectAccent }}
                      >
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

        {/* Project NFT gallery */}
        {projectGallery.length > 0 && (
          <section className="mt-8">
            <div className="mb-4">
              <p
                className="text-[10px] font-black uppercase tracking-[0.22em]"
                style={{ color: projectAccent }}
              >
                EXPLORE THE COLLECTION
              </p>
              <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                {projectName} NFTs
              </h2>
              <p className="mt-2 text-sm text-[#858c9c]">
                Discover the NFTs featured in this project quest.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {projectGallery.map((imageUrl, index) => (
                <div
                  key={`${imageUrl}-${index}`}
                  className="group overflow-hidden rounded-2xl border bg-white/[0.025]"
                  style={{ borderColor: `${projectAccent}45` }}
                >
                  <img
                    src={imageUrl}
                    alt={`${projectName} NFT ${index + 1}`}
                    loading="lazy"
                    className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="border-t border-white/[0.06] px-3 py-2.5">
                    <p className="text-xs font-semibold text-[#c4cad6]">
                      {projectName}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#737d90]">
                      Collection item {index + 1}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quest completion area */}
        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-1">
            <div>
              <p
                className="text-[10px] font-black uppercase tracking-[0.22em]"
                style={{ color: projectAccent }}
              >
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

            <span
              className="rounded-full border bg-white/[0.025] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em]"
              style={{
                borderColor: `${projectAccent}45`,
                color: projectAccent,
              }}
            >
              {projectName}
            </span>
          </div>

          <div className={`${panel} relative overflow-hidden p-4 sm:p-7 md:p-9`}>
            <div
              className="pointer-events-none absolute left-0 top-0 h-px w-full"
              style={{
                backgroundImage: `linear-gradient(to right, transparent, ${projectAccent}90, transparent)`,
              }}
            />

            <QuestGuard questId={quest.id}>
              <Quiz
                questions={safeQuestions}
                questId={quest.id}
                verificationType={quest.verification_type}
                requiredTokenId={
                  quest.nft_token_id || quest.required_token_id
                }
                allowAnyCollection={quest.nft_any_collection}
                projectName={projectName}
                projectLogoUrl={projectLogo}
                projectAccentColor={projectAccent}
              />
            </QuestGuard>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 flex flex-col items-center justify-center gap-3 text-center">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[#777f91]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: projectAccent }}
            />
            {projectName}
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