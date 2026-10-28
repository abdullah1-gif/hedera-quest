
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Footer from "@/components/Footer";

type LeaderboardUser = {
  id: string;
  wallet_address: string;
  username: string | null;
  xp: number;
  level: number;
  reputation: number;
  avatar_url: string | null;
};

type Reward = {
  name: string;
  shortName: string;
  range: string;
  description: string;
  icon: string;
  count: number;
  border: string;
  background: string;
  accent: string;
  glow: string;
};

const rewards: Reward[] = [
  {
    name: "Free Mint",
    shortName: "FREE MINT",
    range: "#1 – #10",
    description: "Claim a spot among the top performers.",
    icon: "✦",
    count: 10,
    border: "border-amber-300/25",
    background: "from-amber-400/[0.12] via-[#17151b]/90 to-[#10131c]/90",
    accent: "text-amber-300",
    glow: "bg-amber-300/[0.10]",
  },
  {
    name: "OG Rebel",
    shortName: "OG REBEL",
    range: "#11 – #30",
    description: "Earn your place among the OG Rebels.",
    icon: "⬡",
    count: 20,
    border: "border-violet-400/25",
    background: "from-violet-500/[0.12] via-[#15131d]/90 to-[#10131c]/90",
    accent: "text-violet-300",
    glow: "bg-violet-400/[0.10]",
  },
  {
    name: "Pengu-List",
    shortName: "WHITELIST",
    range: "#31 – #80",
    description: "Secure your position on the whitelist.",
    icon: "◈",
    count: 50,
    border: "border-[#3fa7ff]/25",
    background: "from-[#1e88ff]/[0.13] via-[#101722]/90 to-[#10131c]/90",
    accent: "text-[#83c4ff]",
    glow: "bg-[#1e88ff]/[0.12]",
  },
];

const pageShell =
  "relative min-h-screen overflow-x-clip bg-[#090b10] text-[#f4f4f5]";

const panel =
  "border border-white/[0.08] bg-[#10131c]/85 backdrop-blur-xl";

const eyebrow =
  "text-[10px] font-black uppercase tracking-[0.2em] text-[#8e929e]";

function getReward(rank: number): Reward | null {
  if (rank >= 1 && rank <= 10) return rewards[0];
  if (rank >= 11 && rank <= 30) return rewards[1];
  if (rank >= 31 && rank <= 80) return rewards[2];
  return null;
}

function RewardBadge({ rank }: { rank: number }) {
  const reward = getReward(rank);

  if (!reward) {
    return (
      <span className="inline-flex items-center rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-[9px] font-bold text-[#737d90]">
        Outside reward ranks
      </span>
    );
  }

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[9px] font-black tracking-wide ${reward.border} ${reward.accent} bg-white/[0.02]`}
    >
      <span aria-hidden="true">{reward.icon}</span>
      {reward.name}
    </span>
  );
}

export default function Leaderboard() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [currentUser, setCurrentUser] = useState<LeaderboardUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadLeaderboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError(null);

      const walletAddress = localStorage.getItem("hedera_wallet_address");

      const { data, error: leaderboardError } = await supabase
        .from("users")
        .select(
          "id, wallet_address, username, xp, level, reputation, avatar_url"
        )
        .order("xp", { ascending: false })
        .order("reputation", { ascending: false });

      if (leaderboardError) {
        console.error("Leaderboard error:", leaderboardError);
        setError("Could not load the leaderboard.");
        return;
      }

      const leaderboardUsers = (data as LeaderboardUser[]) ?? [];
      setUsers(leaderboardUsers);

      if (walletAddress) {
        const me =
          leaderboardUsers.find(
            (user) => user.wallet_address === walletAddress
          ) ?? null;

        setCurrentUser(me);
      } else {
        setCurrentUser(null);
      }
    } catch (err) {
      console.error("Leaderboard loading error:", err);
      setError("Something went wrong while loading the leaderboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  const currentUserRank = currentUser
    ? users.findIndex((user) => user.id === currentUser.id) + 1
    : null;

  function formatWallet(wallet: string) {
    if (wallet.length <= 12) return wallet;
    return `${wallet.slice(0, 6)}...${wallet.slice(-6)}`;
  }

  function getPlayerName(user: LeaderboardUser) {
    return user.username
      ? `@${user.username}`
      : formatWallet(user.wallet_address);
  }

  function PlayerAvatar({
    user,
    size = "md",
  }: {
    user: LeaderboardUser;
    size?: "sm" | "md" | "lg";
  }) {
    const sizeClass =
      size === "lg"
        ? "h-20 w-20 text-3xl"
        : size === "sm"
          ? "h-11 w-11 text-lg"
          : "h-14 w-14 text-xl";

    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.035] ${sizeClass}`}
      >
        {user.avatar_url ? (
          <img
            src={user.avatar_url}
            alt={getPlayerName(user)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">🐧</span>
        )}
      </div>
    );
  }

  function PlayerLink({
    user,
    className = "",
  }: {
    user: LeaderboardUser;
    className?: string;
  }) {
    return (
      <Link
        href={`/profile?user=${encodeURIComponent(user.id)}`}
        className={`transition-colors hover:text-[#63a8ff] ${className}`}
      >
        {getPlayerName(user)}
      </Link>
    );
  }

  if (loading) {
    return (
      <main className={pageShell}>
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute left-1/2 top-[-220px] h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-blue-500/[0.08] blur-[140px]" />
          <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:72px_72px]" />
        </div>

        <section className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
          <div className={`${panel} rounded-3xl p-10 text-center`}>
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#63a8ff]" />
            <p className="mt-5 text-sm text-[#8e929e]">
              Loading rankings...
            </p>
          </div>
        </section>

        <Footer />
      </main>
    );
  }

  if (error) {
    return (
      <main className={pageShell}>
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute left-1/2 top-[-220px] h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-blue-500/[0.07] blur-[140px]" />
        </div>

        <section className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
          <div
            className={`${panel} mx-auto max-w-xl rounded-3xl border-red-400/20 p-10 text-center`}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/[0.06] text-2xl font-black text-red-300">
              !
            </div>

            <h1 className="mt-6 text-2xl font-black tracking-tight">
              Leaderboard Error
            </h1>

            <p className="mt-3 text-sm leading-7 text-[#8e929e]">{error}</p>

            <button
              onClick={() => void loadLeaderboard()}
              className="mt-7 rounded-xl border border-[#63a8ff]/30 bg-[#63a8ff]/10 px-6 py-3 text-sm font-bold text-[#63a8ff] transition hover:bg-[#63a8ff]/15"
            >
              Try Again
            </button>
          </div>
        </section>

        <Footer />
      </main>
    );
  }

  const topThree = users.slice(0, 3);
  const remainingUsers = users.slice(3);

  const podiumStyles = [
    {
      border: "border-[#e8c86a]/30",
      badge: "border-[#e8c86a]/25 bg-[#e8c86a]/10 text-[#e8c86a]",
      xp: "text-[#e8c86a]",
      accent: "bg-[#e8c86a]",
    },
    {
      border: "border-white/15",
      badge: "border-white/15 bg-white/[0.05] text-[#d6d9e1]",
      xp: "text-[#d6d9e1]",
      accent: "bg-white/50",
    },
    {
      border: "border-[#c98a61]/25",
      badge: "border-[#c98a61]/20 bg-[#c98a61]/10 text-[#d9a07b]",
      xp: "text-[#d9a07b]",
      accent: "bg-[#c98a61]",
    },
  ];

  return (
    <main className={pageShell}>
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-250px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-500/[0.075] blur-[150px]" />
        <div className="absolute left-[-190px] top-[38%] h-[400px] w-[400px] rounded-full bg-cyan-400/[0.035] blur-[140px]" />
        <div className="absolute right-[-180px] top-[40%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.04] blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:72px_72px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,11,16,0.35)_58%,rgba(9,11,16,0.88)_100%)]" />
      </div>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-14 lg:px-8">
        {/* Page hero */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#10131c]/75 px-5 py-10 shadow-[0_25px_90px_rgba(0,0,0,0.2)] backdrop-blur-xl sm:px-10 sm:py-14 lg:px-14">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#1e88ff]/[0.12] blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-36 left-[25%] h-72 w-72 rounded-full bg-violet-500/[0.07] blur-[100px]" />
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#3fa7ff]/70 to-transparent" />

          <div className="relative mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#8ecaff]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#63a8ff] shadow-[0_0_10px_rgba(99,168,255,0.8)]" />
              Pengu Rebels · Season Rewards
            </div>

            <h1 className="mt-6 text-4xl font-black leading-[1.04] tracking-[-0.055em] text-white sm:text-6xl lg:text-7xl">
              Rise to{" "}
              <span className="bg-gradient-to-r from-[#63a8ff] via-[#8ecaff] to-violet-300 bg-clip-text text-transparent">
                the Top.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#a0a8b8] sm:text-base sm:leading-8">
              Complete quests, earn XP, climb the rankings, and secure your
              place among the Pengu Rebels. Your leaderboard position determines
              your reward tier.
            </p>

            <a
              href="#leaderboard-rewards"
              className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-black text-[#090b10] transition hover:-translate-y-0.5 hover:bg-[#b8dcff] sm:text-sm"
            >
              Explore Rewards <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        {/* Rewards */}
        <section id="leaderboard-rewards" className="scroll-mt-24 pt-12 sm:pt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-[#63a8ff]" />
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#63a8ff]">
                  Climb the leaderboard
                </p>
              </div>

              <h2 className="mt-3 text-2xl font-black tracking-[-0.04em] text-white sm:text-3xl md:text-4xl">
                Earn Your Rewards
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#929bad]">
                Every position counts. Aim higher to unlock your leaderboard
                reward tier.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#a0a8b8]">
                80 Reward Spots
              </span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {rewards.map((reward, index) => (
              <article
                key={reward.name}
                className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(0,0,0,0.18)] sm:p-6 ${reward.border} ${reward.background}`}
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full blur-[75px] transition group-hover:scale-125 ${reward.glow}`}
                />

                <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.09] bg-black/20 text-2xl ${reward.accent}`}
                    >
                      {reward.icon}
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.13em] ${reward.border} ${reward.accent} bg-black/15`}
                    >
                      {reward.range}
                    </span>
                  </div>

                  <p
                    className={`mt-6 text-[10px] font-black uppercase tracking-[0.2em] ${reward.accent}`}
                  >
                    {reward.shortName}
                  </p>

                  <h3 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                    {reward.name}
                  </h3>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-[#a0a8b8]">
                    {reward.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
                    <span className="text-xs text-[#858c9c]">
                      Available spots
                    </span>
                    <span className={`text-lg font-black ${reward.accent}`}>
                      {reward.count}
                    </span>
                  </div>

                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-black/25">
                    <div
                      className={`h-full rounded-full ${index === 0 ? "w-[12.5%] bg-amber-300" : index === 1 ? "w-[25%] bg-violet-400" : "w-[62.5%] bg-[#3fa7ff]"}`}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
            <span className="mt-0.5 text-[#83c4ff]" aria-hidden="true">
              ⓘ
            </span>
            <p className="text-xs leading-6 text-[#929bad] sm:text-sm">
              Rewards are assigned according to leaderboard rank: #1–#10 for
              Free Mint, #11–#30 for OG Rebel, and #31–#80 for Pengu-List.
              Rankings are ordered by XP, then reputation. Discord progression
              requirements are separate from these website reward tiers.
            </p>
          </div>
        </section>

        {/* Your Rank */}
        {currentUser && currentUserRank && currentUserRank > 0 && (
          <div className="mx-auto mt-10 max-w-4xl">
            <div className="relative overflow-hidden rounded-2xl border border-[#63a8ff]/20 bg-[#101722]/85 p-5 shadow-[0_16px_50px_rgba(30,136,255,0.05)] backdrop-blur-xl sm:p-6">
              <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-[#63a8ff]/[0.08] blur-3xl" />

              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#63a8ff]/25 bg-[#63a8ff]/[0.07] text-sm font-black text-[#63a8ff]">
                    #{currentUserRank}
                  </div>

                  <PlayerAvatar user={currentUser} />

                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#63a8ff]">
                      Your Current Rank
                    </p>

                    <p className="mt-1 truncate text-lg font-bold text-white sm:text-xl">
                      <PlayerLink user={currentUser} />
                    </p>

                    <p className="mt-1 text-xs text-[#8e929e] sm:text-sm">
                      Level {currentUser.level}
                      <span className="mx-1.5 text-white/20">•</span>
                      Reputation {currentUser.reputation}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end sm:gap-5">
                  <div>
                    <p className="text-2xl font-black tracking-tight text-[#63a8ff] sm:text-3xl">
                      {currentUser.xp.toLocaleString()}
                    </p>
                    <p className={eyebrow}>Total XP</p>
                  </div>

                  <div className="sm:text-right">
                    <p className="mb-2 text-[9px] font-black uppercase tracking-[0.15em] text-[#858c9c]">
                      Rank Reward
                    </p>
                    <RewardBadge rank={currentUserRank} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard toolbar */}
        <div
          id="global-rankings"
          className="mt-12 flex scroll-mt-24 items-center justify-between gap-4"
        >
          <div>
            <p className={eyebrow}>Global Rankings</p>
            <p className="mt-1.5 text-sm text-[#8e929e]">
              {users.length} {users.length === 1 ? "player" : "players"}
            </p>
          </div>

          <button
            onClick={() => void loadLeaderboard(true)}
            disabled={refreshing}
            className="group flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-2.5 text-sm font-bold text-[#c2c6d0] transition hover:border-[#63a8ff]/30 hover:bg-[#63a8ff]/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              className={
                refreshing
                  ? "animate-spin"
                  : "transition-transform duration-300 group-hover:rotate-180"
              }
            >
              ↻
            </span>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Empty state */}
        {users.length === 0 ? (
          <div className={`${panel} mt-7 rounded-3xl p-12 text-center`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#63a8ff]/15 bg-[#63a8ff]/[0.06] text-3xl">
              🏆
            </div>

            <h2 className="mt-6 text-xl font-black">
              The leaderboard is waiting
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#8e929e]">
              Complete quests and earn XP to become the first player on the
              rankings.
            </p>
          </div>
        ) : (
          <>
            {/* Top Three */}
            {topThree.length > 0 && (
              <div className="mt-10">
                <div className="grid items-end gap-4 md:grid-cols-3">
                  {topThree.map((user, index) => {
                    const rank = index + 1;
                    const isCurrentUser = currentUser?.id === user.id;
                    const style = podiumStyles[index];

                    return (
                      <div
                        key={user.id}
                        className={`group relative overflow-hidden rounded-2xl border ${style.border} bg-[#10131c]/90 p-5 text-center backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-[#141925] sm:p-6 ${
                          rank === 1
                            ? "md:order-2 md:-translate-y-5 md:p-7"
                            : rank === 2
                              ? "md:order-1"
                              : "md:order-3"
                        } ${isCurrentUser ? "ring-1 ring-[#63a8ff]/40" : ""}`}
                      >
                        <div
                          className={`absolute left-0 right-0 top-0 h-[2px] ${style.accent}`}
                        />

                        {isCurrentUser && (
                          <div className="absolute right-3 top-3 rounded-full border border-[#63a8ff]/25 bg-[#63a8ff]/10 px-2 py-1 text-[9px] font-black uppercase tracking-[0.15em] text-[#63a8ff]">
                            You
                          </div>
                        )}

                        <div className="pointer-events-none absolute left-1/2 top-[-70px] h-36 w-36 -translate-x-1/2 rounded-full bg-white/[0.025] blur-3xl transition group-hover:bg-[#63a8ff]/[0.06]" />

                        <div className="relative">
                          <div className="flex justify-center">
                            <PlayerAvatar
                              user={user}
                              size={rank === 1 ? "lg" : "md"}
                            />
                          </div>

                          <div
                            className={`mx-auto mt-4 inline-flex rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] ${style.badge}`}
                          >
                            Rank #{rank}
                          </div>

                          <h2
                            className={`mt-4 truncate font-black tracking-tight ${rank === 1 ? "text-2xl" : "text-xl"}`}
                          >
                            <PlayerLink user={user} />
                          </h2>

                          <p className="mx-auto mt-2 max-w-full truncate font-mono text-xs text-[#8e929e]">
                            {formatWallet(user.wallet_address)}
                          </p>

                          <div className={rank === 1 ? "mt-6" : "mt-5"}>
                            <p
                              className={`font-black tracking-[-0.04em] ${rank === 1 ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"} ${style.xp}`}
                            >
                              {user.xp.toLocaleString()}
                            </p>
                            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#8e929e]">
                              XP Earned
                            </p>
                          </div>

                          <div className="mt-5 grid grid-cols-2 gap-2">
                            <div className="rounded-xl border border-white/[0.07] bg-black/15 px-3 py-3">
                              <p className={eyebrow}>Level</p>
                              <p className="mt-1 text-base font-bold text-[#d5d8e0]">
                                {user.level}
                              </p>
                            </div>

                            <div className="rounded-xl border border-white/[0.07] bg-black/15 px-3 py-3">
                              <p className={eyebrow}>Reputation</p>
                              <p className="mt-1 text-base font-bold text-[#d5d8e0]">
                                {user.reputation}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 border-t border-white/[0.07] pt-4">
                            <p className="mb-2 text-[9px] font-black uppercase tracking-[0.15em] text-[#858c9c]">
                              Leaderboard Reward
                            </p>
                            <RewardBadge rank={rank} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Remaining Rankings */}
            {remainingUsers.length > 0 && (
              <div className={`${panel} mt-8 overflow-hidden rounded-2xl`}>
                <div className="hidden grid-cols-[64px_minmax(0,1fr)_75px_100px_105px_145px] gap-3 border-b border-white/[0.08] bg-white/[0.025] px-5 py-4 text-[9px] font-black uppercase tracking-[0.16em] text-[#8e929e] lg:grid lg:px-6">
                  <span>Rank</span>
                  <span>Player</span>
                  <span>Level</span>
                  <span>Reputation</span>
                  <span className="text-right">XP</span>
                  <span className="text-right">Reward Tier</span>
                </div>

                {remainingUsers.map((user, index) => {
                  const rank = index + 4;
                  const isCurrentUser = currentUser?.id === user.id;

                  return (
                    <div
                      key={user.id}
                      className={`group relative grid gap-3 border-b border-white/[0.06] px-4 py-4 transition-colors last:border-b-0 sm:px-5 lg:grid-cols-[64px_minmax(0,1fr)_75px_100px_105px_145px] lg:items-center lg:gap-3 lg:px-6 ${
                        isCurrentUser
                          ? "bg-[#63a8ff]/[0.06]"
                          : "hover:bg-white/[0.025]"
                      }`}
                    >
                      {isCurrentUser && (
                        <div className="absolute bottom-0 left-0 top-0 w-[2px] bg-[#63a8ff]" />
                      )}

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-base font-black sm:text-lg ${isCurrentUser ? "text-[#63a8ff]" : "text-[#8e929e]"}`}
                        >
                          #{rank}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-3">
                          <PlayerAvatar user={user} size="sm" />

                          <div className="min-w-0">
                            <div className="flex min-w-0 items-center gap-2">
                              <p className="truncate text-sm font-bold sm:text-base">
                                <PlayerLink
                                  user={user}
                                  className={
                                    isCurrentUser
                                      ? "text-[#63a8ff]"
                                      : "text-[#d5d8e0]"
                                  }
                                />
                              </p>

                              {isCurrentUser && (
                                <span className="shrink-0 rounded-full border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.15em] text-[#63a8ff]">
                                  You
                                </span>
                              )}
                            </div>

                            <p className="mt-1 truncate font-mono text-[11px] text-[#8e929e] sm:text-xs">
                              {formatWallet(user.wallet_address)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 lg:block">
                        <span className={`${eyebrow} lg:hidden`}>Level</span>
                        <span className="text-sm font-bold text-[#d5d8e0] sm:text-base">
                          {user.level}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 lg:block">
                        <span className={`${eyebrow} lg:hidden`}>
                          Reputation
                        </span>
                        <span className="text-sm font-bold text-[#d5d8e0] sm:text-base">
                          {user.reputation}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 lg:block lg:text-right">
                        <span className={`${eyebrow} lg:hidden`}>XP</span>
                        <span
                          className={`text-sm font-black sm:text-base ${isCurrentUser ? "text-[#63a8ff]" : "text-white"}`}
                        >
                          {user.xp.toLocaleString()}
                        </span>
                        <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#8e929e]">
                          XP
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                        <span className={`${eyebrow} lg:hidden`}>Reward</span>
                        <RewardBadge rank={rank} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer hint */}
            <div
              className={`${panel} mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl px-5 py-5 sm:flex-row sm:items-center sm:px-6`}
            >
              <div>
                <p className="text-sm font-semibold text-[#d5d8e0]">
                  Keep completing quests to climb higher.
                </p>
                <p className="mt-1 text-xs leading-5 text-[#8e929e]">
                  Rankings are ordered by XP, then reputation. Reward tiers
                  correspond to your current position.
                </p>
              </div>

              <Link
                href="/quests"
                className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#63a8ff] px-4 py-2.5 text-sm font-bold text-[#090b10] transition hover:bg-[#8bbcff]"
              >
                Explore Quests <span aria-hidden="true">→</span>
              </Link>
            </div>
          </>
        )}
      </section>

      <div className="relative z-10">
        <Footer />
      </div>
    </main>
  );
}