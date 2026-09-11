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
        className={`shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] ${sizeClass}`}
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
        className={`transition hover:text-white ${className}`}
      >
        {getPlayerName(user)}
      </Link>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050816] text-white">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-blue-600/10 blur-[120px]" />
          <div className="absolute right-[-120px] top-[35%] h-[360px] w-[360px] rounded-full bg-purple-600/10 blur-[120px]" />
        </div>

        <section className="relative mx-auto max-w-6xl px-5 py-20 sm:px-6">
          <div className="rounded-[28px] border border-white/10 bg-white/[0.035] p-10 text-center shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="mx-auto h-11 w-11 animate-spin rounded-full border-2 border-white/10 border-t-blue-400" />

            <p className="mt-5 text-sm text-slate-400">
              Loading rankings...
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#050816] text-white">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-blue-600/10 blur-[120px]" />
          <div className="absolute right-[-120px] top-[35%] h-[360px] w-[360px] rounded-full bg-purple-600/10 blur-[120px]" />
        </div>

        <section className="relative mx-auto max-w-6xl px-5 py-20 sm:px-6">
          <div className="mx-auto max-w-xl rounded-[28px] border border-red-500/20 bg-red-500/[0.06] p-10 text-center shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10 text-2xl">
              !
            </div>

            <h1 className="mt-6 text-2xl font-bold">
              Leaderboard Error
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              {error}
            </p>

            <button
              onClick={() => loadLeaderboard()}
              className="mt-7 rounded-xl bg-blue-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-400"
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
    <main className="min-h-screen overflow-hidden bg-[#050816] text-white">
      {/* Background Glow */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-220px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-600/[0.09] blur-[140px]" />

        <div className="absolute left-[-180px] top-[35%] h-[420px] w-[420px] rounded-full bg-cyan-500/[0.05] blur-[130px]" />

        <div className="absolute right-[-180px] top-[45%] h-[460px] w-[460px] rounded-full bg-purple-600/[0.07] blur-[140px]" />
      </div>

      <section className="relative mx-auto max-w-6xl px-5 pb-20 pt-12 sm:px-6 sm:pt-16">
        {/* Header */}

        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-500/[0.07] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-300">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-lg shadow-blue-400/70" />
            Hedera Quest Rankings
          </div>

          <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl">
            Rise to{" "}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
              the Top
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
            Complete quests, earn XP, build reputation,
            and prove yourself across the Hedera Quest
            community.
          </p>
        </div>

        {/* Your Rank */}

        {currentUser && currentUserRank && (
          <div className="mx-auto mt-10 max-w-3xl">
            <div className="relative overflow-hidden rounded-2xl border border-blue-400/20 bg-gradient-to-r from-blue-500/[0.10] via-white/[0.035] to-purple-500/[0.08] p-[1px] shadow-xl shadow-blue-950/20">
              <div className="relative rounded-[15px] bg-[#080d20]/90 px-5 py-5 backdrop-blur-xl sm:px-6">
                <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-blue-500/10 blur-3xl" />

                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10">
                      <span className="text-lg font-black text-blue-300">
                        #{currentUserRank}
                      </span>
                    </div>

                    <PlayerAvatar
                      user={currentUser}
                      size="md"
                    />

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300/70">
                        Your Current Rank
                      </p>

                      <p className="mt-1 truncate text-lg font-bold">
                        <PlayerLink user={currentUser} />
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Level {currentUser.level}{" "}
                        <span className="mx-1 text-slate-700">
                          •
                        </span>
                        Reputation{" "}
                        {currentUser.reputation}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-2xl font-black text-blue-300">
                      {currentUser.xp.toLocaleString()}
                    </p>

                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                      Total XP
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toolbar */}

        <div className="mt-10 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
              Global Rankings
            </p>

            <p className="mt-1 text-sm text-slate-600">
              {users.length}{" "}
              {users.length === 1 ? "player" : "players"}
            </p>
          </div>

          <button
            onClick={() => loadLeaderboard(true)}
            disabled={refreshing}
            className="group flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:border-blue-400/20 hover:bg-blue-500/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              className={
                refreshing
                  ? "animate-spin"
                  : "transition-transform group-hover:rotate-180"
              }
            >
              ↻
            </span>

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Empty */}

        {users.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-12 text-center backdrop-blur-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-400/15 bg-blue-500/[0.07] text-3xl">
              🏆
            </div>

            <h2 className="mt-6 text-xl font-bold">
              The leaderboard is waiting
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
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
                              "border-yellow-400/30",
                            glow:
                              "shadow-[0_0_60px_rgba(234,179,8,0.10)]",
                            badge:
                              "bg-yellow-400/10 text-yellow-300 border-yellow-400/20",
                            xp: "text-yellow-300",
                          }
                        : rank === 2
                        ? {
                            border:
                              "border-slate-300/20",
                            glow:
                              "shadow-[0_0_45px_rgba(148,163,184,0.06)]",
                            badge:
                              "bg-slate-300/10 text-slate-200 border-slate-300/15",
                            xp: "text-slate-200",
                          }
                        : {
                            border:
                              "border-orange-400/20",
                            glow:
                              "shadow-[0_0_45px_rgba(249,115,22,0.06)]",
                            badge:
                              "bg-orange-400/10 text-orange-300 border-orange-400/15",
                            xp: "text-orange-300",
                          };

                    return (
                      <div
                        key={user.id}
                        className={`
                          group relative overflow-hidden rounded-3xl border
                          bg-white/[0.035] p-6 text-center backdrop-blur-xl
                          transition duration-300
                          hover:-translate-y-1 hover:bg-white/[0.055]
                          ${rankStyles.border}
                          ${rankStyles.glow}
                          ${
                            rank === 1
                              ? "md:order-2 md:-translate-y-8 md:scale-[1.04] md:p-7"
                              : rank === 2
                              ? "md:order-1"
                              : "md:order-3"
                          }
                          ${
                            isCurrentUser
                              ? "ring-1 ring-blue-400/30"
                              : ""
                          }
                        `}
                      >
                        {isCurrentUser && (
                          <div className="absolute right-4 top-4 rounded-full border border-blue-400/20 bg-blue-500/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.15em] text-blue-300">
                            You
                          </div>
                        )}

                        <div className="pointer-events-none absolute left-1/2 top-[-60px] h-32 w-32 -translate-x-1/2 rounded-full bg-white/[0.025] blur-3xl transition group-hover:bg-blue-500/[0.07]" />

                        <div className="relative">
                          {/* Profile Avatar */}

                          <div className="flex justify-center">
                            <div
                              className={`
                                overflow-hidden rounded-2xl border border-white/10
                                bg-white/[0.045] shadow-inner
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
                            className={`mx-auto mt-4 inline-flex rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] ${rankStyles.badge}`}
                          >
                            Rank #{rank}
                          </div>

                          <h2
                            className={`mt-4 truncate font-bold ${
                              rank === 1
                                ? "text-xl"
                                : "text-lg"
                            }`}
                          >
                            <PlayerLink user={user} />
                          </h2>

                          <p className="mx-auto mt-1 max-w-full truncate font-mono text-[10px] text-slate-600">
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
                              className={`font-black tracking-tight ${
                                rank === 1
                                  ? "text-4xl"
                                  : "text-3xl"
                              } ${rankStyles.xp}`}
                            >
                              {user.xp.toLocaleString()}
                            </p>

                            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
                              XP Earned
                            </p>
                          </div>

                          <div className="mt-5 grid grid-cols-2 gap-2">
                            <div className="rounded-xl border border-white/[0.06] bg-black/10 px-3 py-3">
                              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                                Level
                              </p>

                              <p className="mt-1 text-sm font-bold text-slate-200">
                                {user.level}
                              </p>
                            </div>

                            <div className="rounded-xl border border-white/[0.06] bg-black/10 px-3 py-3">
                              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                                Reputation
                              </p>

                              <p className="mt-1 text-sm font-bold text-slate-200">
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
              <div className="mt-5 overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] shadow-2xl shadow-black/10 backdrop-blur-xl">
                <div className="hidden grid-cols-[80px_1fr_110px_130px_120px] gap-4 border-b border-white/[0.07] bg-white/[0.025] px-6 py-4 text-[9px] font-black uppercase tracking-[0.18em] text-slate-600 sm:grid">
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
                        className={`group relative grid gap-3 border-b border-white/[0.06] px-5 py-4 transition last:border-b-0 sm:grid-cols-[80px_1fr_110px_130px_120px] sm:items-center sm:gap-4 sm:px-6 ${
                          isCurrentUser
                            ? "bg-blue-500/[0.07]"
                            : "hover:bg-white/[0.035]"
                        }`}
                      >
                        {isCurrentUser && (
                          <div className="absolute bottom-0 left-0 top-0 w-[2px] bg-blue-400 shadow-lg shadow-blue-400/50" />
                        )}

                        {/* Rank */}

                        <div className="flex items-center">
                          <span
                            className={`text-sm font-black ${
                              isCurrentUser
                                ? "text-blue-300"
                                : "text-slate-500"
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
                                <p className="truncate text-sm font-bold">
                                  <PlayerLink
                                    user={user}
                                    className={
                                      isCurrentUser
                                        ? "text-blue-300"
                                        : "text-slate-200"
                                    }
                                  />
                                </p>

                                {isCurrentUser && (
                                  <span className="shrink-0 rounded-full border border-blue-400/15 bg-blue-500/10 px-2 py-0.5 text-[8px] font-black uppercase tracking-wider text-blue-300">
                                    You
                                  </span>
                                )}
                              </div>

                              <p className="mt-1 truncate font-mono text-[10px] text-slate-600">
                                {formatWallet(
                                  user.wallet_address
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Level */}

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 sm:hidden">
                            Level
                          </span>

                          <span className="text-sm font-bold text-slate-300">
                            {user.level}
                          </span>
                        </div>

                        {/* Reputation */}

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 sm:hidden">
                            Reputation
                          </span>

                          <span className="text-sm font-bold text-slate-300">
                            {user.reputation}
                          </span>
                        </div>

                        {/* XP */}

                        <div className="flex items-center gap-2 sm:block sm:text-right">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 sm:hidden">
                            XP
                          </span>

                          <span
                            className={`text-sm font-black ${
                              isCurrentUser
                                ? "text-blue-300"
                                : "text-slate-200"
                            }`}
                          >
                            {user.xp.toLocaleString()}
                          </span>

                          <span className="ml-1 text-[9px] font-bold uppercase tracking-wider text-slate-600">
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

            <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-4 text-center sm:flex-row sm:text-left">
              <div>
                <p className="text-xs font-semibold text-slate-400">
                  Keep completing quests to climb higher.
                </p>

                <p className="mt-1 text-[10px] text-slate-600">
                  Rankings are ordered by XP, then
                  reputation.
                </p>
              </div>

              <Link
                href="/"
                className="shrink-0 rounded-xl border border-blue-400/15 bg-blue-500/[0.06] px-4 py-2.5 text-xs font-bold text-blue-300 transition hover:border-blue-400/30 hover:bg-blue-500/10 hover:text-blue-200"
              >
                Explore Quests →
              </Link>
            </div>
          </>
        )}
      </section>

      {/* GLOBAL FOOTER */}

      <Footer />
    </main>
  );
}