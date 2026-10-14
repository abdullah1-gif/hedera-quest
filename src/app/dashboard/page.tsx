"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getLevelProgress } from "@/lib/levelUtils";
import { getLevelTitle } from "@/lib/levelTitles";
import Achievements from "@/components/Achievements";
import Footer from "@/components/Footer";

type User = {
  id: string;
  wallet_address: string;
  username: string | null;
  avatar_url: string | null;
  xp: number;
  level: number;
  reputation: number;
};

type CompletedQuest = {
  id: string;
  completed_at: string;
  completion_period: string;
  quests: {
    title: string;
    category: string;
    difficulty: string;
    xp_reward: number;
  } | null;
};

function DashboardBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#090b10]">
      <div className="absolute left-1/2 top-[-280px] h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[#63a8ff]/[0.09] blur-[150px]" />
      <div className="absolute left-[-220px] top-[28%] h-[440px] w-[440px] rounded-full bg-[#63a8ff]/[0.045] blur-[140px]" />
      <div className="absolute right-[-220px] top-[42%] h-[480px] w-[480px] rounded-full bg-violet-500/[0.045] blur-[150px]" />
      <div className="absolute bottom-[-240px] left-[28%] h-[440px] w-[440px] rounded-full bg-[#63a8ff]/[0.035] blur-[140px]" />
      <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,11,16,0.32)_55%,rgba(9,11,16,0.88)_100%)]" />
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 border border-[#63a8ff]/20 bg-[#63a8ff]/[0.055] px-3 py-1.5">
      <span className="h-1.5 w-1.5 rounded-full bg-[#63a8ff] shadow-[0_0_10px_rgba(99,168,255,0.7)]" />
      <span className="text-[9px] font-black uppercase tracking-[0.22em] text-[#8fc2ff]">
        {children}
      </span>
    </div>
  );
}

function LoadingDashboard() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
      <DashboardBackground />
      <div className="relative z-10 mx-auto max-w-[1180px] px-5 py-16 sm:px-6 sm:py-20">
        <div className="animate-pulse">
          <div className="h-3 w-28 bg-white/[0.08]" />
          <div className="mt-5 h-12 w-60 bg-white/[0.07]" />
          <div className="mt-4 h-4 w-80 max-w-full bg-white/[0.05]" />
          <div className="mt-10 h-56 border border-white/[0.07] bg-white/[0.025]" />
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="h-28 bg-white/[0.025]" />
            <div className="h-28 bg-white/[0.025]" />
            <div className="h-28 bg-white/[0.025]" />
          </div>
          <div className="mt-5 h-72 bg-white/[0.025]" />
        </div>
      </div>
    </main>
  );
}

function WalletRequired({ message }: { message: string }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
      <DashboardBackground />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-20">
        <div className="w-full max-w-md border border-white/[0.1] bg-[#10131c]/90 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] text-3xl">
            👛
          </div>
          <p className="mt-6 text-[9px] font-black uppercase tracking-[0.24em] text-[#8fc2ff]">
            Pengu Rebels
          </p>
          <h1 className="mt-3 text-3xl font-black uppercase leading-none tracking-[-0.045em]">
            Wallet <span className="text-[#63a8ff]">Required</span>
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#8e929e]">{message}</p>
          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-3 bg-[#63a8ff] px-6 py-3 text-xs font-black uppercase tracking-[0.12em] text-[#090b10] transition hover:-translate-y-0.5 hover:bg-[#8fc2ff]"
          >
            Explore Quests <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
  detail,
}: {
  label: string;
  value: number;
  icon: string;
  detail: string;
}) {
  return (
    <div className="group relative overflow-hidden border border-white/[0.09] bg-[#10131c]/75 p-5 transition duration-300 hover:-translate-y-1 hover:border-[#63a8ff]/35 hover:bg-[#10131c] sm:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#63a8ff]/[0.09] blur-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#8e929e]">{label}</p>
          <p className="mt-3 text-3xl font-black tracking-[-0.045em] text-[#f4f4f5]">{value.toLocaleString()}</p>
          <p className="mt-2 text-[10px] leading-5 text-[#8e929e]">{detail}</p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] text-lg text-[#8fc2ff]">
          {icon}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 h-px w-0 bg-[#63a8ff] transition-all duration-500 group-hover:w-full" />
    </div>
  );
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [completedQuests, setCompletedQuests] = useState<CompletedQuest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const walletAddress = localStorage.getItem("hedera_wallet_address")?.trim();
        if (!walletAddress) {
          setError("Please connect your HashPack wallet first.");
          return;
        }

        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("id, wallet_address, username, avatar_url, xp, level, reputation")
          .eq("wallet_address", walletAddress)
          .single();

        if (userError || !userData) {
          console.error("User dashboard error:", userError);
          setError("Could not load your profile.");
          return;
        }

        setUser(userData);

        const { data: completions, error: completionError } = await supabase
          .from("quest_completions")
          .select(`
            id,
            completed_at,
            completion_period,
            quests (
              title,
              category,
              difficulty,
              xp_reward
            )
          `)
          .eq("user_id", userData.id)
          .order("completed_at", { ascending: false });

        if (completionError) {
          console.error("Completed quests error:", completionError);
        } else {
          setCompletedQuests((completions as unknown as CompletedQuest[]) ?? []);
        }
      } catch (err) {
        console.error("Dashboard error:", err);
        setError("Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) return <LoadingDashboard />;
  if (error || !user) return <WalletRequired message={error || "Please connect your wallet first."} />;

  const { currentLevel, nextLevel, progress, xpIntoLevel, xpNeededForLevel, xpRemaining } =
    getLevelProgress(user.xp);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
      <DashboardBackground />

      <section className="relative z-10 mx-auto max-w-[1180px] px-5 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Page header */}
        <header className="flex flex-col gap-5 border-b border-white/[0.09] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Your Profile</Eyebrow>
            <h1 className="mt-5 text-4xl font-black uppercase leading-[0.98] tracking-[-0.055em] sm:text-6xl">
              Rebel <span className="text-[#63a8ff]">Dashboard.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#8e929e] sm:text-base">
              Your journey, your progress. Track XP, reputation and every quest you conquer.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-3 border border-white/[0.14] px-4 py-3 text-[10px] font-black uppercase tracking-[0.14em] text-[#f4f4f5] transition hover:border-[#63a8ff]/50 hover:text-[#8fc2ff]"
          >
            Explore Quests <span aria-hidden="true" className="text-[#63a8ff]">↗</span>
          </Link>
        </header>

        {/* Profile hero */}
        <section className="relative mt-7 overflow-hidden border border-white/[0.1] bg-[#10131c]/85 p-5 sm:p-7 lg:p-8">
          <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-[#63a8ff]/[0.09] blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-violet-500/[0.055] blur-[100px]" />
          <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#63a8ff]/65 to-transparent" />

          <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                <Link href="/profile" className="group relative shrink-0" aria-label="View profile">
                  <div className="absolute -inset-1 rounded-full bg-[#63a8ff]/25 opacity-70 blur-md transition group-hover:opacity-100" />
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.username || "Pengu Rebel profile"}
                      className="relative h-[68px] w-[68px] rounded-full border border-white/[0.18] object-cover transition group-hover:scale-[1.03] sm:h-[76px] sm:w-[76px]"
                    />
                  ) : (
                    <div className="relative flex h-[68px] w-[68px] items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-3xl transition group-hover:scale-[1.03] sm:h-[76px] sm:w-[76px]">🐧</div>
                  )}
                  <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#10131c] bg-[#63a8ff] text-[9px] font-black text-[#090b10]">✓</span>
                </Link>
                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#8e929e]">Quest Explorer</p>
                  <p className="mt-1 truncate text-xl font-black tracking-tight text-white sm:text-2xl">
                    {user.username ? `@${user.username}` : "Pengu Explorer"}
                  </p>
                  <Link href="/profile" className="mt-2 inline-flex text-[10px] font-bold uppercase tracking-[0.12em] text-[#8fc2ff] transition hover:text-white">
                    View profile <span className="ml-2">↗</span>
                  </Link>
                </div>
              </div>
              <div className="mt-6 border-l-2 border-[#63a8ff]/60 pl-3">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#8e929e]">Connected Wallet</p>
                <p className="mt-1.5 break-all font-mono text-[10px] text-[#b5bac5] sm:text-xs">{user.wallet_address}</p>
              </div>
            </div>

            <div className="relative flex min-w-[180px] items-center justify-between gap-5 border border-[#63a8ff]/25 bg-[#63a8ff]/[0.06] px-5 py-4 md:min-w-[190px] md:flex-col md:items-center md:justify-center md:px-8 md:py-5">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#63a8ff]/[0.07] to-transparent" />
              <div className="relative md:text-center">
                <p className="text-[9px] font-black uppercase tracking-[0.24em] text-[#8fc2ff]">Current Level</p>
                <p className="mt-1 text-5xl font-black leading-none tracking-[-0.06em] text-white">{currentLevel.level}</p>
                <p className="mt-2 text-xs font-bold text-[#8fc2ff]">{getLevelTitle(currentLevel.level)}</p>
              </div>
              <div className="relative text-right md:text-center">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#8e929e]">Total XP</p>
                <p className="mt-1 text-2xl font-black tracking-tight text-white">{user.xp.toLocaleString()}</p>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#8e929e]">Experience</p>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Total XP" value={user.xp} icon="✦" detail="Keep earning to rise through the ranks." />
          <StatCard label="Quests Completed" value={completedQuests.length} icon="✓" detail="Every completed quest moves you forward." />
          <StatCard label="Reputation" value={user.reputation} icon="◆" detail="Your standing in the Rebel community." />
        </div>

        {/* XP progress */}
        <section className="relative mt-4 overflow-hidden border border-white/[0.1] bg-[#10131c]/80 p-5 sm:p-7 lg:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#63a8ff]/[0.075] blur-[100px]" />
          <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#63a8ff]/45 to-transparent" />
          <div className="relative">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#8e929e]">Your Progress</p>
                <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.045em] sm:text-3xl">
                  Current <span className="text-[#63a8ff]">Rank.</span>
                </h2>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07]">
                    {user.avatar_url ? <img src={user.avatar_url} alt={user.username || "Pengu Rebel"} className="h-full w-full object-cover" /> : <span className="text-2xl">🐧</span>}
                  </div>
                  <div>
                    <p className="text-base font-black text-white sm:text-lg">{getLevelTitle(currentLevel.level)}</p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8e929e]">Level {currentLevel.level}</p>
                  </div>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#8e929e]">Experience Points</p>
                <p className="mt-1 text-3xl font-black tracking-[-0.05em] text-white sm:text-4xl">
                  {user.xp.toLocaleString()} <span className="text-sm font-black text-[#63a8ff]">XP</span>
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between gap-4 text-xs sm:text-sm">
              <span className="font-semibold text-[#b5bac5]">{nextLevel ? `Level ${currentLevel.level} → Level ${nextLevel.level}` : "Maximum Level Reached"}</span>
              <span className="font-black text-[#8fc2ff]">{nextLevel ? `${xpIntoLevel} / ${xpNeededForLevel} XP` : "MAX"}</span>
            </div>
            <div className="relative mt-3 h-3 overflow-hidden border border-white/[0.08] bg-white/[0.055]" role="progressbar" aria-label="Level progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="relative h-full bg-gradient-to-r from-[#4e91ed] via-[#63a8ff] to-[#a4d1ff] transition-all duration-1000 ease-out" style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}>
                <div className="absolute right-0 top-0 h-full w-16 bg-white/25 blur-md" />
              </div>
            </div>
            <div className="mt-3 flex flex-col gap-2 text-[10px] sm:flex-row sm:items-center sm:justify-between sm:text-xs">
              <span className="text-[#8e929e]">{nextLevel ? `${xpIntoLevel} XP earned in this level` : "You have reached the maximum level"}</span>
              <span className="font-bold text-[#b5bac5]">{nextLevel ? `${xpRemaining} XP until ${getLevelTitle(nextLevel.level)}` : "🏆 Max Level"}</span>
            </div>

            {nextLevel && (
              <div className="mt-5 flex items-center justify-between gap-4 border border-white/[0.08] bg-black/[0.16] px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] text-[#8fc2ff]">↑</div>
                  <div>
                    <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#8e929e]">Next Rank</p>
                    <p className="mt-1 text-sm font-black text-white">{getLevelTitle(nextLevel.level)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#8e929e]">Required XP</p>
                  <p className="mt-1 text-sm font-black text-[#8fc2ff]">{nextLevel.xp.toLocaleString()} XP</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Achievements */}
        <section className="mt-10">
          <div className="mb-5">
            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#8e929e]">Milestones</p>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.045em] sm:text-3xl">Your <span className="text-[#63a8ff]">Achievements.</span></h2>
          </div>
          <Achievements userId={user.id} />
        </section>

        {/* Completed quests */}
        <section className="mt-11">
          <div className="flex flex-col gap-3 border-b border-white/[0.09] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#8e929e]">Your Activity</p>
              <h2 className="mt-2 text-2xl font-black uppercase tracking-[-0.045em] sm:text-3xl">Completed <span className="text-[#63a8ff]">Quests.</span></h2>
            </div>
            {completedQuests.length > 0 && (
              <span className="w-fit border border-white/[0.1] bg-white/[0.025] px-3 py-2 text-[9px] font-black uppercase tracking-[0.16em] text-[#b5bac5]">{completedQuests.length} completed</span>
            )}
          </div>

          {completedQuests.length === 0 ? (
            <div className="relative mt-5 overflow-hidden border border-white/[0.09] bg-[#10131c]/70 px-6 py-12 text-center sm:py-16">
              <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-[#63a8ff]/[0.08] blur-3xl" />
              <div className="relative mx-auto flex h-14 w-14 items-center justify-center border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] text-2xl">🐧</div>
              <h3 className="relative mt-5 text-lg font-black uppercase tracking-[-0.025em]">Your journey starts here.</h3>
              <p className="relative mt-2 text-sm leading-6 text-[#8e929e]">You haven&apos;t completed any quests yet.</p>
              <Link href="/" className="relative mt-6 inline-flex items-center gap-3 bg-[#63a8ff] px-5 py-3 text-[10px] font-black uppercase tracking-[0.13em] text-[#090b10] transition hover:-translate-y-0.5 hover:bg-[#8fc2ff]">
                Explore Quests <span aria-hidden="true">↗</span>
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-3">
              {completedQuests.map((completion) => {
                if (!completion.quests) {
                  return <div key={completion.id} className="border border-white/[0.08] bg-[#10131c]/70 p-5 text-sm text-[#8e929e]">Quest information unavailable.</div>;
                }

                const category = completion.quests.category.toLowerCase();
                const questIcon = category.includes("transaction") ? "⚡" : category.includes("nft") ? "▧" : category.includes("defi") ? "◇" : category.includes("explorer") ? "⌕" : "🐧";
                const period = completion.completion_period || "permanent";
                const isDaily = period.startsWith("daily:");
                const isWeekly = period.startsWith("weekly:");
                const isPermanent = period === "permanent";
                const periodLabel = isDaily ? "Daily Quest" : isWeekly ? "Weekly Quest" : "Permanent Quest";

                return (
                  <article key={completion.id} className="group relative overflow-hidden border border-white/[0.09] bg-[#10131c]/70 p-5 transition duration-300 hover:border-[#63a8ff]/30 hover:bg-[#10131c] sm:p-6">
                    <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-[#63a8ff]/[0.07] blur-3xl opacity-0 transition-opacity group-hover:opacity-100" />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] text-xl text-[#8fc2ff] transition group-hover:border-[#63a8ff]/40">{questIcon}</div>
                        <div className="min-w-0">
                          <h3 className="break-words text-base font-black text-white sm:text-lg">{completion.quests.title}</h3>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <span className="border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.08em] text-[#8fc2ff]">{completion.quests.category}</span>
                            <span className="border border-white/[0.1] bg-white/[0.025] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#b5bac5]">{completion.quests.difficulty}</span>
                            <span className="border border-white/[0.1] bg-white/[0.025] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#8e929e]">{periodLabel}</span>
                          </div>
                          <p className="mt-3 text-[10px] text-[#8e929e]">Completed {new Date(completion.completed_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center justify-between gap-5 border-t border-white/[0.07] pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                        <div className="sm:text-right">
                          <p className="text-lg font-black text-white">+{completion.quests.xp_reward} <span className="text-xs text-[#63a8ff]">XP</span></p>
                          <p className="mt-1 text-[8px] font-black uppercase tracking-[0.18em] text-[#8e929e]">Reward</p>
                        </div>
                        <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.12em] text-[#8fc2ff]">
                          <span className="flex h-5 w-5 items-center justify-center border border-[#63a8ff]/25 bg-[#63a8ff]/[0.07]">✓</span>
                          Completed
                        </div>
                      </div>
                    </div>
                    {!isPermanent && (
                      <div className="relative mt-4 border-t border-white/[0.07] pt-3">
                        <p className="text-[9px] leading-5 text-[#8e929e]">{isDaily ? "Completed as part of today's daily rotation." : "Completed as part of this week's rotation."}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </section>
      <Footer />
    </main>
  );
}