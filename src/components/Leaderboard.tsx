"use client";

import { useEffect, useState } from "react";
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

export default function Leaderboard() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [currentUser, setCurrentUser] =
    useState<LeaderboardUser | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadLeaderboard(isRefresh = false) {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      const walletAddress = localStorage.getItem(
        "hedera_wallet_address"
      );

      const { data, error: leaderboardError } =
        await supabase
          .from("users")
          .select(
            "id, wallet_address, username, xp, level, reputation, avatar_url"
          )
          .order("xp", {
            ascending: false,
          })
          .order("reputation", {
            ascending: false,
          });

      if (leaderboardError) {
        console.error(
          "Leaderboard error:",
          leaderboardError
        );

        setError("Could not load the leaderboard.");
        return;
      }

      const leaderboardUsers =
        (data as LeaderboardUser[]) ?? [];

      setUsers(leaderboardUsers);

      if (walletAddress) {
        const me =
          leaderboardUsers.find(
            (user) =>
              user.wallet_address === walletAddress
          ) ?? null;

        setCurrentUser(me);
      } else {
        setCurrentUser(null);
      }
    } catch (err) {
      console.error(
        "Leaderboard loading error:",
        err
      );

      setError(
        "Something went wrong while loading the leaderboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const currentUserRank = currentUser
    ? users.findIndex(
        (user) => user.id === currentUser.id
      ) + 1
    : null;

  function formatWallet(wallet: string) {
    if (wallet.length <= 12) {
      return wallet;
    }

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
        className={`shrink-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] shadow-inner ${sizeClass}`}
      >
        {user.avatar_url ? (
          <img
            src={user.avatar_url}
            alt={getPlayerName(user)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            🐧
          </div>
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
        href={`/profile?user=${encodeURIComponent(
          user.id
        )}`}
        className={`transition-colors hover:text-white ${className}`}
      >
        {getPlayerName(user)}
      </Link>
    );
  }

  if (loading) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-220px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-500/[0.08] blur-[140px]" />
          <div className="absolute right-[-160px] top-[28%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.055] blur-[140px]" />
          <div className="absolute bottom-[-180px] left-[20%] h-[380px] w-[380px] rounded-full bg-cyan-400/[0.04] blur-[130px]" />

          <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.35)_60%,rgba(8,9,12,0.8)_100%)]" />
        </div>

        <section className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
          <div className="rounded-[2rem] border border-white/[0.08] bg-white/[0.025] p-10 text-center shadow-2xl shadow-black/20 backdrop-blur-2xl">
            <div className="mx-auto h-11 w-11 animate-spin rounded-full border-2 border-white/[0.08] border-t-cyan-400" />

            <p className="mt-5 text-sm font-medium text-slate-500">
              Loading rankings...
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-220px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-500/[0.07] blur-[140px]" />
          <div className="absolute right-[-160px] top-[30%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.05] blur-[140px]" />
        </div>

        <section className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-xl rounded-[2rem] border border-red-400/15 bg-red-500/[0.045] p-10 text-center shadow-2xl shadow-black/20 backdrop-blur-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/15 bg-red-500/[0.07] text-2xl font-black text-red-300">
              !
            </div>

            <h1 className="mt-6 text-2xl font-black tracking-tight">
              Leaderboard Error
            </h1>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              {error}
            </p>

            <button
              onClick={() => loadLeaderboard()}
              className="mt-7 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.08] px-6 py-3 text-sm font-bold text-cyan-300 transition-all duration-200 hover:border-cyan-400/30 hover:bg-cyan-400/[0.13] hover:text-cyan-200"
            >
              Try Again
            </button>
          </div>
        </section>
      </main>
    );
  }

  const topThree = users.slice(0, 3);
  const remainingUsers = users.slice(3);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
      {/* Background */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-260px] h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-blue-500/[0.075] blur-[150px]" />

        <div className="absolute left-[-180px] top-[35%] h-[440px] w-[440px] rounded-full bg-cyan-400/[0.045] blur-[140px]" />

        <div className="absolute right-[-180px] top-[40%] h-[480px] w-[480px] rounded-full bg-purple-500/[0.055] blur-[150px]" />

        <div className="absolute bottom-[-220px] left-[35%] h-[420px] w-[420px] rounded-full bg-blue-500/[0.025] blur-[140px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.3)_55%,rgba(8,9,12,0.8)_100%)]" />
      </div>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        {/* Header */}

        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.045] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.7)]" />
            Hedera Quest Rankings
          </div>

          <h1 className="mt-6 text-4xl font-black leading-[1.05] tracking-[-0.04em] text-white sm:text-6xl">
            Rise to{" "}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
              the Top
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base sm:leading-8">
            Complete quests, earn XP, build reputation,
            and prove yourself across the Hedera Quest
            community.
          </p>
        </div>

        {/* Your Rank */}

        {currentUser && currentUserRank && (
          <div className="mx-auto mt-10 max-w-3xl">
            <div className="relative overflow-hidden rounded-[1.5rem] border border-cyan-400/15 bg-gradient-to-r from-cyan-400/[0.08] via-blue-500/[0.04] to-purple-500/[0.07] p-px shadow-2xl shadow-black/20">
              <div className="relative overflow-hidden rounded-[1.45rem] bg-[#0a0c11]/90 px-5 py-5 backdrop-blur-2xl sm:px-6">
                <div className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-cyan-400/[0.06] blur-3xl" />

                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06]">
                      <span className="text-lg font-black text-cyan-300">
                        #{currentUserRank}
                      </span>
                    </div>

                    <PlayerAvatar
                      user={currentUser}
                      size="md"
                    />

                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-300/65">
                        Your Current Rank
                      </p>

                      <p className="mt-1 truncate text-xl font-bold text-white sm:text-2xl">
                        <PlayerLink user={currentUser} />
                      </p>

                      <p className="mt-1 text-sm text-slate-600">
                        Level {currentUser.level}
                        <span className="mx-1.5 text-slate-800">
                          •
                        </span>
                        Reputation {currentUser.reputation}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-3xl font-black tracking-tight text-cyan-300 sm:text-4xl">
                      {currentUser.xp.toLocaleString()}
                    </p>

                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
                      Total XP
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toolbar */}

        <div className="mt-12 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-600">
              Global Rankings
            </p>

            <p className="mt-1.5 text-sm text-slate-500">
              {users.length}{" "}
              {users.length === 1 ? "player" : "players"}
            </p>
          </div>

          <button
            onClick={() => loadLeaderboard(true)}
            disabled={refreshing}
            className="group flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-2.5 text-sm font-bold text-slate-500 backdrop-blur-xl transition-all duration-200 hover:border-cyan-400/20 hover:bg-cyan-400/[0.045] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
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

        {/* Empty */}

        {users.length === 0 ? (
          <div className="mt-7 rounded-[2rem] border border-white/[0.07] bg-white/[0.025] p-12 text-center backdrop-blur-2xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/10 bg-cyan-400/[0.045] text-3xl">
              🏆
            </div>

            <h2 className="mt-6 text-xl font-black">
              The leaderboard is waiting
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-600">
              Complete quests and earn XP to become
              the first player on the rankings.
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

                    const isCurrentUser =
                      currentUser?.id === user.id;

                    const rankStyles =
                      rank === 1
                        ? {
                            border:
                              "border-yellow-400/25",
                            glow:
                              "shadow-[0_0_70px_rgba(234,179,8,0.08)]",
                            badge:
                              "bg-yellow-400/[0.07] text-yellow-300 border-yellow-400/15",
                            xp: "text-yellow-300",
                            accent:
                              "from-yellow-300/30 via-yellow-400/10 to-transparent",
                          }
                        : rank === 2
                        ? {
                            border:
                              "border-slate-300/15",
                            glow:
                              "shadow-[0_0_55px_rgba(148,163,184,0.045)]",
                            badge:
                              "bg-slate-300/[0.06] text-slate-200 border-slate-300/10",
                            xp: "text-slate-200",
                            accent:
                              "from-slate-200/20 via-slate-300/5 to-transparent",
                          }
                        : {
                            border:
                              "border-orange-400/15",
                            glow:
                              "shadow-[0_0_55px_rgba(249,115,22,0.045)]",
                            badge:
                              "bg-orange-400/[0.06] text-orange-300 border-orange-400/10",
                            xp: "text-orange-300",
                            accent:
                              "from-orange-300/20 via-orange-400/5 to-transparent",
                          };

                    return (
                      <div
                        key={user.id}
                        className={`
                          group relative overflow-hidden rounded-[1.75rem] border
                          bg-white/[0.025] p-6 text-center backdrop-blur-2xl
                          transition-all duration-300
                          hover:-translate-y-1 hover:bg-white/[0.045]
                          ${rankStyles.border}
                          ${rankStyles.glow}
                          ${
                            rank === 1
                              ? "md:order-2 md:-translate-y-8 md:scale-[1.035] md:p-7"
                              : rank === 2
                              ? "md:order-1"
                              : "md:order-3"
                          }
                          ${
                            isCurrentUser
                              ? "ring-1 ring-cyan-400/25"
                              : ""
                          }
                        `}
                      >
                        <div
                          className={`absolute left-0 right-0 top-0 h-px bg-gradient-to-r ${rankStyles.accent}`}
                        />

                        {isCurrentUser && (
                          <div className="absolute right-4 top-4 rounded-full border border-cyan-400/15 bg-cyan-400/[0.07] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.15em] text-cyan-300">
                            You
                          </div>
                        )}

                        <div className="pointer-events-none absolute left-1/2 top-[-70px] h-36 w-36 -translate-x-1/2 rounded-full bg-white/[0.02] blur-3xl transition group-hover:bg-cyan-400/[0.055]" />

                        <div className="relative">
                          <div className="flex justify-center">
                            <div
                              className={`
                                overflow-hidden rounded-[1.25rem] border border-white/[0.08]
                                bg-white/[0.035] shadow-inner
                                ${
                                  rank === 1
                                    ? "h-20 w-20"
                                    : "h-16 w-16"
                                }
                              `}
                            >
                              {user.avatar_url ? (
                                <img
                                  src={user.avatar_url}
                                  alt={getPlayerName(user)}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`flex h-full w-full items-center justify-center ${
                                    rank === 1
                                      ? "text-4xl"
                                      : "text-3xl"
                                  }`}
                                >
                                  🐧
                                </div>
                              )}
                            </div>
                          </div>

                          <div
                            className={`mx-auto mt-4 inline-flex rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] ${rankStyles.badge}`}
                          >
                            Rank #{rank}
                          </div>

                          <h2
                            className={`mt-4 truncate font-black tracking-tight ${
                              rank === 1
                                ? "text-2xl"
                                : "text-xl"
                            }`}
                          >
                            <PlayerLink user={user} />
                          </h2>

                          <p className="mx-auto mt-2 max-w-full truncate font-mono text-xs text-slate-600">
                            {formatWallet(
                              user.wallet_address
                            )}
                          </p>

                          <div
                            className={
                              rank === 1
                                ? "mt-7"
                                : "mt-6"
                            }
                          >
                            <p
                              className={`font-black tracking-[-0.04em] ${
                                rank === 1
                                  ? "text-4xl sm:text-5xl"
                                  : "text-3xl sm:text-4xl"
                              } ${rankStyles.xp}`}
                            >
                              {user.xp.toLocaleString()}
                            </p>

                            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
                              XP Earned
                            </p>
                          </div>

                          <div className="mt-5 grid grid-cols-2 gap-2">
                            <div className="rounded-xl border border-white/[0.055] bg-black/10 px-3 py-3">
                              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-600">
                                Level
                              </p>

                              <p className="mt-1 text-base font-bold text-slate-300">
                                {user.level}
                              </p>
                            </div>

                            <div className="rounded-xl border border-white/[0.055] bg-black/10 px-3 py-3">
                              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-600">
                                Reputation
                              </p>

                              <p className="mt-1 text-base font-bold text-slate-300">
                                {user.reputation}
                              </p>
                            </div>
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
              <div className="mt-5 overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-white/[0.02] shadow-2xl shadow-black/10 backdrop-blur-2xl">
                <div className="hidden grid-cols-[80px_1fr_110px_130px_120px] gap-4 border-b border-white/[0.06] bg-white/[0.02] px-6 py-4 text-[9px] font-black uppercase tracking-[0.2em] text-slate-600 sm:grid">
                  <span>Rank</span>
                  <span>Player</span>
                  <span>Level</span>
                  <span>Reputation</span>
                  <span className="text-right">
                    XP
                  </span>
                </div>

                {remainingUsers.map(
                  (user, index) => {
                    const rank = index + 4;

                    const isCurrentUser =
                      currentUser?.id === user.id;

                    return (
                      <div
                        key={user.id}
                        className={`group relative grid gap-3 border-b border-white/[0.055] px-5 py-4 transition-colors last:border-b-0 sm:grid-cols-[80px_1fr_110px_130px_120px] sm:items-center sm:gap-4 sm:px-6 ${
                          isCurrentUser
                            ? "bg-cyan-400/[0.045]"
                            : "hover:bg-white/[0.025]"
                        }`}
                      >
                        {isCurrentUser && (
                          <div className="absolute bottom-0 left-0 top-0 w-[2px] bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
                        )}

                        {/* Rank */}

                        <div className="flex items-center">
                          <span
                            className={`text-base font-black sm:text-lg ${
                              isCurrentUser
                                ? "text-cyan-300"
                                : "text-slate-600"
                            }`}
                          >
                            #{rank}
                          </span>
                        </div>

                        {/* Player */}

                        <div className="min-w-0">
                          <div className="flex min-w-0 items-center gap-3">
                            <PlayerAvatar
                              user={user}
                              size="sm"
                            />

                            <div className="min-w-0">
                              <div className="flex min-w-0 items-center gap-2">
                                <p className="truncate text-base font-bold sm:text-lg">
                                  <PlayerLink
                                    user={user}
                                    className={
                                      isCurrentUser
                                        ? "text-cyan-300"
                                        : "text-slate-300"
                                    }
                                  />
                                </p>

                                {isCurrentUser && (
                                  <span className="shrink-0 rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.15em] text-cyan-300">
                                    You
                                  </span>
                                )}
                              </div>

                              <p className="mt-1.5 truncate font-mono text-xs text-slate-600 sm:text-[13px]">
                                {formatWallet(
                                  user.wallet_address
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Level */}

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-600 sm:hidden">
                            Level
                          </span>

                          <span className="text-base font-bold text-slate-400 sm:text-lg">
                            {user.level}
                          </span>
                        </div>

                        {/* Reputation */}

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-600 sm:hidden">
                            Reputation
                          </span>

                          <span className="text-base font-bold text-slate-400 sm:text-lg">
                            {user.reputation}
                          </span>
                        </div>

                        {/* XP */}

                        <div className="flex items-center gap-2 sm:block sm:text-right">
                          <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-600 sm:hidden">
                            XP
                          </span>

                          <span
                            className={`text-base font-black sm:text-lg ${
                              isCurrentUser
                                ? "text-cyan-300"
                                : "text-slate-300"
                            }`}
                          >
                            {user.xp.toLocaleString()}
                          </span>

                          <span className="ml-1 text-[9px] font-black uppercase tracking-[0.15em] text-slate-600">
                            XP
                          </span>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}

            {/* Footer Hint */}

            <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.018] px-5 py-4 text-center backdrop-blur-xl sm:flex-row sm:text-left">
              <div>
                <p className="text-sm font-semibold text-slate-400">
                  Keep completing quests to climb higher.
                </p>

                <p className="mt-1 text-xs text-slate-700">
                  Rankings are ordered by XP, then reputation.
                </p>
              </div>

              <Link
                href="/"
                className="shrink-0 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.045] px-4 py-2.5 text-sm font-bold text-cyan-300 transition-all duration-200 hover:border-cyan-400/25 hover:bg-cyan-400/[0.08] hover:text-cyan-200"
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