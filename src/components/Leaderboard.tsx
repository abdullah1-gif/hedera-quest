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

const pageShell =
  "relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]";
const panel =
  "border border-white/[0.08] bg-[#10131c]/90 backdrop-blur-xl";
const eyebrow =
  "text-[10px] font-black uppercase tracking-[0.2em] text-[#8e929e]";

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
        .select("id, wallet_address, username, xp, level, reputation, avatar_url")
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
          leaderboardUsers.find((user) => user.wallet_address === walletAddress) ??
          null;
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
    return user.username ? `@${user.username}` : formatWallet(user.wallet_address);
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
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-white/[0.09] bg-white/[0.035] ${sizeClass}`}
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
          <div className={`${panel} rounded-[4px] p-10 text-center`}>
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#63a8ff]" />
            <p className="mt-5 text-sm text-[#8e929e]">Loading rankings...</p>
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
          <div className={`${panel} mx-auto max-w-xl rounded-[4px] border-red-400/20 p-10 text-center`}>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[4px] border border-red-400/20 bg-red-400/[0.06] text-2xl font-black text-red-300">
              !
            </div>
            <h1 className="mt-6 text-2xl font-black tracking-tight">Leaderboard Error</h1>
            <p className="mt-3 text-sm leading-7 text-[#8e929e]">{error}</p>
            <button
              onClick={() => void loadLeaderboard()}
              className="mt-7 rounded-[4px] border border-[#63a8ff]/30 bg-[#63a8ff]/10 px-6 py-3 text-sm font-bold text-[#63a8ff] transition hover:bg-[#63a8ff]/15"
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
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-250px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-500/[0.075] blur-[150px]" />
        <div className="absolute left-[-190px] top-[38%] h-[400px] w-[400px] rounded-full bg-cyan-400/[0.035] blur-[140px]" />
        <div className="absolute right-[-180px] top-[40%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.04] blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:72px_72px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,11,16,0.35)_58%,rgba(9,11,16,0.88)_100%)]" />
      </div>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] px-3 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#63a8ff]">
            <span className="h-1.5 w-1.5 bg-[#63a8ff] shadow-[0_0_10px_rgba(99,168,255,0.7)]" />
            Hedera Quest Rankings
          </div>
          <h1 className="mt-6 text-4xl font-black uppercase leading-[1.02] tracking-[-0.055em] text-white sm:text-6xl">
            Rise to{" "}
            <span className="text-[#63a8ff]">the Top</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#8e929e] sm:text-base sm:leading-8">
            Complete quests, earn XP, build reputation, and prove yourself across the Hedera Quest community.
          </p>
        </div>

        {/* Your Rank */}
        {currentUser && currentUserRank && currentUserRank > 0 && (
          <div className="mx-auto mt-10 max-w-3xl">
            <div className={`${panel} relative overflow-hidden rounded-[4px] border-[#63a8ff]/20 p-px`}>
              <div className="relative rounded-[3px] bg-[#0d1119] px-5 py-5 sm:px-6">
                <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-[#63a8ff]/[0.07] blur-3xl" />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#63a8ff]/25 bg-[#63a8ff]/[0.07] text-sm font-black text-[#63a8ff]">
                      #{currentUserRank}
                    </div>
                    <PlayerAvatar user={currentUser} />
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#63a8ff]">Your Current Rank</p>
                      <p className="mt-1 truncate text-xl font-bold text-white sm:text-2xl">
                        <PlayerLink user={currentUser} />
                      </p>
                      <p className="mt-1 text-sm text-[#8e929e]">
                        Level {currentUser.level}
                        <span className="mx-1.5 text-white/20">•</span>
                        Reputation {currentUser.reputation}
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-3xl font-black tracking-tight text-[#63a8ff] sm:text-4xl">
                      {currentUser.xp.toLocaleString()}
                    </p>
                    <p className={eyebrow}>Total XP</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="mt-12 flex items-center justify-between gap-4">
          <div>
            <p className={eyebrow}>Global Rankings</p>
            <p className="mt-1.5 text-sm text-[#8e929e]">
              {users.length} {users.length === 1 ? "player" : "players"}
            </p>
          </div>
          <button
            onClick={() => void loadLeaderboard(true)}
            disabled={refreshing}
            className="group flex items-center gap-2 rounded-[4px] border border-white/10 bg-white/[0.025] px-4 py-2.5 text-sm font-bold text-[#c2c6d0] transition hover:border-[#63a8ff]/30 hover:bg-[#63a8ff]/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className={refreshing ? "animate-spin" : "transition-transform duration-300 group-hover:rotate-180"}>↻</span>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Empty */}
        {users.length === 0 ? (
          <div className={`${panel} mt-7 rounded-[4px] p-12 text-center`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#63a8ff]/15 bg-[#63a8ff]/[0.06] text-3xl">🏆</div>
            <h2 className="mt-6 text-xl font-black uppercase">The leaderboard is waiting</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#8e929e]">
              Complete quests and earn XP to become the first player on the rankings.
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
                        className={`group relative overflow-hidden rounded-[4px] border ${style.border} bg-[#10131c]/90 p-6 text-center backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-[#141925] ${
                          rank === 1 ? "md:order-2 md:-translate-y-6 md:p-7" : rank === 2 ? "md:order-1" : "md:order-3"
                        } ${isCurrentUser ? "ring-1 ring-[#63a8ff]/40" : ""}`}
                      >
                        <div className={`absolute left-0 right-0 top-0 h-[2px] ${style.accent}`} />
                        {isCurrentUser && (
                          <div className="absolute right-3 top-3 border border-[#63a8ff]/25 bg-[#63a8ff]/10 px-2 py-1 text-[9px] font-black uppercase tracking-[0.15em] text-[#63a8ff]">
                            You
                          </div>
                        )}
                        <div className="pointer-events-none absolute left-1/2 top-[-70px] h-36 w-36 -translate-x-1/2 rounded-full bg-white/[0.025] blur-3xl transition group-hover:bg-[#63a8ff]/[0.06]" />
                        <div className="relative">
                          <div className="flex justify-center">
                            <div className={`flex items-center justify-center overflow-hidden border border-white/10 bg-white/[0.035] ${rank === 1 ? "h-20 w-20" : "h-16 w-16"}`}>
                              {user.avatar_url ? (
                                <img src={user.avatar_url} alt={getPlayerName(user)} className="h-full w-full object-cover" />
                              ) : (
                                <span className={rank === 1 ? "text-4xl" : "text-3xl"}>🐧</span>
                              )}
                            </div>
                          </div>
                          <div className={`mx-auto mt-4 inline-flex border px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] ${style.badge}`}>
                            Rank #{rank}
                          </div>
                          <h2 className={`mt-4 truncate font-black tracking-tight ${rank === 1 ? "text-2xl" : "text-xl"}`}>
                            <PlayerLink user={user} />
                          </h2>
                          <p className="mx-auto mt-2 max-w-full truncate font-mono text-xs text-[#8e929e]">
                            {formatWallet(user.wallet_address)}
                          </p>
                          <div className={rank === 1 ? "mt-7" : "mt-6"}>
                            <p className={`font-black tracking-[-0.04em] ${rank === 1 ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"} ${style.xp}`}>
                              {user.xp.toLocaleString()}
                            </p>
                            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#8e929e]">XP Earned</p>
                          </div>
                          <div className="mt-5 grid grid-cols-2 gap-2">
                            <div className="border border-white/[0.07] bg-black/15 px-3 py-3">
                              <p className={eyebrow}>Level</p>
                              <p className="mt-1 text-base font-bold text-[#d5d8e0]">{user.level}</p>
                            </div>
                            <div className="border border-white/[0.07] bg-black/15 px-3 py-3">
                              <p className={eyebrow}>Reputation</p>
                              <p className="mt-1 text-base font-bold text-[#d5d8e0]">{user.reputation}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Season Rewards */}
            <div className="mt-16">
              <div className={`${panel} relative overflow-hidden rounded-[4px] border-[#e8c86a]/15 p-5 sm:p-8`}>
                <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#e8c86a]/[0.045] blur-[90px]" />
                <div className="relative">
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 border border-[#e8c86a]/20 bg-[#e8c86a]/[0.06] px-3 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#e8c86a]">
                      <span>🏆</span> Season Rewards
                    </div>
                    <h2 className="mt-5 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">Climb Higher. Earn More.</h2>
                    <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-[#8e929e]">
                      Your final leaderboard position determines the reward you earn.
                    </p>
                  </div>

                  <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="border border-[#e8c86a]/20 bg-[#e8c86a]/[0.045] p-5">
                      <div className="flex items-center justify-between"><span className="text-2xl">🥇</span><span className="border border-[#e8c86a]/20 bg-[#e8c86a]/[0.06] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-[#e8c86a]">#1</span></div>
                      <p className="mt-4 text-lg font-black text-white">500 HBAR</p>
                      <p className="mt-1 text-sm font-semibold text-[#e8c86a]">+ 2 Free Mints</p>
                    </div>
                    <div className="border border-white/10 bg-white/[0.025] p-5">
                      <div className="flex items-center justify-between"><span className="text-2xl">🥈</span><span className="border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-[#d6d9e1]">#2</span></div>
                      <p className="mt-4 text-lg font-black text-white">250 HBAR</p>
                      <p className="mt-1 text-sm font-semibold text-[#d6d9e1]">+ 1 Free Mint</p>
                    </div>
                    <div className="border border-[#c98a61]/20 bg-[#c98a61]/[0.035] p-5">
                      <div className="flex items-center justify-between"><span className="text-2xl">🥉</span><span className="border border-[#c98a61]/20 bg-[#c98a61]/[0.05] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-[#d9a07b]">#3</span></div>
                      <p className="mt-4 text-lg font-black text-white">125 HBAR</p>
                      <p className="mt-1 text-sm font-semibold text-[#d9a07b]">+ 1 Free Mint</p>
                    </div>
                    <div className="border border-[#63a8ff]/20 bg-[#63a8ff]/[0.04] p-5">
                      <div className="flex items-center justify-between"><span className="text-2xl">🎖️</span><span className="border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-[#63a8ff]">#4–5</span></div>
                      <p className="mt-4 text-lg font-black text-white">75 / 50 HBAR</p>
                      <p className="mt-1 text-sm font-semibold text-[#63a8ff]">+ OG</p>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-between gap-3 border border-white/[0.07] bg-white/[0.02] px-5 py-4">
                      <div className="flex items-center gap-3"><span className="text-xl">⭐</span><div><p className="text-sm font-black text-white">Ranks #6–15</p><p className="mt-0.5 text-xs text-[#8e929e]">Secure your OG status</p></div></div>
                      <span className="border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] px-3 py-1.5 text-xs font-black text-[#63a8ff]">OG</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 border border-white/[0.07] bg-white/[0.02] px-5 py-4">
                      <div className="flex items-center gap-3"><span className="text-xl">🎟️</span><div><p className="text-sm font-black text-white">Ranks #16–50</p><p className="mt-0.5 text-xs text-[#8e929e]">Secure your whitelist spot</p></div></div>
                      <span className="border border-purple-400/20 bg-purple-400/[0.06] px-3 py-1.5 text-xs font-black text-purple-300">WL</span>
                    </div>
                  </div>

                  <div className="mt-6 text-center">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#8e929e]">Rewards are based on final leaderboard position</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Remaining Rankings */}
            {remainingUsers.length > 0 && (
              <div className={`${panel} mt-8 overflow-hidden rounded-[4px]`}>
                <div className="hidden grid-cols-[80px_1fr_110px_130px_120px] gap-4 border-b border-white/[0.08] bg-white/[0.025] px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-[#8e929e] sm:grid">
                  <span>Rank</span><span>Player</span><span>Level</span><span>Reputation</span><span className="text-right">XP</span>
                </div>
                {remainingUsers.map((user, index) => {
                  const rank = index + 4;
                  const isCurrentUser = currentUser?.id === user.id;
                  return (
                    <div
                      key={user.id}
                      className={`group relative grid gap-3 border-b border-white/[0.06] px-4 py-4 transition-colors last:border-b-0 sm:grid-cols-[80px_1fr_110px_130px_120px] sm:items-center sm:gap-4 sm:px-6 ${
                        isCurrentUser ? "bg-[#63a8ff]/[0.06]" : "hover:bg-white/[0.025]"
                      }`}
                    >
                      {isCurrentUser && <div className="absolute bottom-0 left-0 top-0 w-[2px] bg-[#63a8ff]" />}
                      <div className="flex items-center"><span className={`text-base font-black sm:text-lg ${isCurrentUser ? "text-[#63a8ff]" : "text-[#8e929e]"}`}>#{rank}</span></div>
                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-3">
                          <PlayerAvatar user={user} size="sm" />
                          <div className="min-w-0">
                            <div className="flex min-w-0 items-center gap-2">
                              <p className="truncate text-base font-bold sm:text-lg">
                                <PlayerLink user={user} className={isCurrentUser ? "text-[#63a8ff]" : "text-[#d5d8e0]"} />
                              </p>
                              {isCurrentUser && <span className="shrink-0 border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.15em] text-[#63a8ff]">You</span>}
                            </div>
                            <p className="mt-1.5 truncate font-mono text-xs text-[#8e929e] sm:text-[13px]">{formatWallet(user.wallet_address)}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2"><span className={`${eyebrow} sm:hidden`}>Level</span><span className="text-base font-bold text-[#d5d8e0] sm:text-lg">{user.level}</span></div>
                      <div className="flex items-center gap-2"><span className={`${eyebrow} sm:hidden`}>Reputation</span><span className="text-base font-bold text-[#d5d8e0] sm:text-lg">{user.reputation}</span></div>
                      <div className="flex items-center gap-2 sm:block sm:text-right"><span className={`${eyebrow} sm:hidden`}>XP</span><span className={`text-base font-black sm:text-lg ${isCurrentUser ? "text-[#63a8ff]" : "text-white"}`}>{user.xp.toLocaleString()}</span><span className="ml-1 text-[9px] font-black uppercase tracking-[0.15em] text-[#8e929e]">XP</span></div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer Hint */}
            <div className={`${panel} mt-6 flex flex-col items-center justify-between gap-4 rounded-[4px] px-5 py-4 text-center sm:flex-row sm:text-left`}>
              <div>
                <p className="text-sm font-semibold text-[#d5d8e0]">Keep completing quests to climb higher.</p>
                <p className="mt-1 text-xs text-[#8e929e]">Rankings are ordered by XP, then reputation.</p>
              </div>
              <Link
                href="/"
                className="shrink-0 rounded-[4px] bg-[#63a8ff] px-4 py-2.5 text-sm font-bold text-[#090b10] transition hover:bg-[#8bbcff]"
              >
                Explore Quests →
              </Link>
            </div>
          </>
        )}
      </section>
      <Footer />
    </main>
  );
}