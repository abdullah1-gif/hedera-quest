"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type LeaderboardUser = {
  id: string;
  wallet_address: string;
  username: string | null;
  xp: number;
  level: number;
  reputation: number;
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
            "id, wallet_address, username, xp, level, reputation"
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
        className={`transition hover:text-white hover:underline ${className}`}
      >
        {getPlayerName(user)}
      </Link>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-white" />

            <p className="mt-5 text-slate-400">
              Loading leaderboard...
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-10 text-center">
            <div className="text-4xl">⚠️</div>

            <h1 className="mt-5 text-2xl font-bold">
              Leaderboard Error
            </h1>

            <p className="mt-3 text-slate-400">
              {error}
            </p>

            <button
              onClick={() => loadLeaderboard()}
              className="mt-6 rounded-xl bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-200"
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
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}

      <nav className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-xl font-bold"
          >
            Hedera Quest
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10"
            >
              Quests
            </Link>

            <Link
              href="/dashboard"
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-12">
        {/* Header */}

        <div className="text-center">
          <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-400">
            🏆 Hedera Quest Rankings
          </div>

          <h1 className="mt-5 text-4xl font-bold sm:text-5xl">
            Leaderboard
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            Complete quests, earn XP, build reputation,
            and climb the rankings.
          </p>
        </div>

        {/* Your Rank */}

        {currentUser && currentUserRank && (
          <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Your Current Rank
                </p>

                <p className="mt-1 text-4xl font-bold">
                  #{currentUserRank}
                </p>
              </div>

              <div className="sm:text-right">
                <p className="font-semibold">
                  <PlayerLink user={currentUser} />
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  {currentUser.xp} XP · Level{" "}
                  {currentUser.level}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Reputation: {currentUser.reputation}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Refresh */}

        <div className="mt-8 flex justify-end">
          <button
            onClick={() => loadLeaderboard(true)}
            disabled={refreshing}
            className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {refreshing
              ? "Refreshing..."
              : "↻ Refresh"}
          </button>
        </div>

        {/* Empty */}

        {users.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
            <div className="text-4xl">🏆</div>

            <p className="mt-4 text-slate-400">
              No users are on the leaderboard yet.
            </p>
          </div>
        ) : (
          <>
            {/* Top 3 */}

            {topThree.length > 0 && (
              <div className="mt-8">
                <div className="grid gap-5 md:grid-cols-3">
                  {topThree.map((user, index) => {
                    const rank = index + 1;

                    const isCurrentUser =
                      currentUser?.id === user.id;

                    return (
                      <div
                        key={user.id}
                        className={`relative rounded-3xl border p-7 text-center transition ${
                          isCurrentUser
                            ? "border-white/30 bg-white/10"
                            : "border-white/10 bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        {/* Rank */}

                        <div className="text-5xl">
                          {rank === 1 && "🥇"}
                          {rank === 2 && "🥈"}
                          {rank === 3 && "🥉"}
                        </div>

                        <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-slate-500">
                          Rank #{rank}
                        </p>

                        <h2 className="mt-3 truncate text-xl font-bold">
                          <PlayerLink user={user} />
                        </h2>

                        {isCurrentUser && (
                          <span className="mt-2 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-300">
                            YOU
                          </span>
                        )}

                        <div className="mt-6">
                          <p className="text-3xl font-bold">
                            {user.xp}
                          </p>

                          <p className="text-sm text-slate-500">
                            XP
                          </p>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-white/5 p-3">
                            <p className="text-xs text-slate-500">
                              Level
                            </p>

                            <p className="mt-1 font-semibold">
                              {user.level}
                            </p>
                          </div>

                          <div className="rounded-xl bg-white/5 p-3">
                            <p className="text-xs text-slate-500">
                              Reputation
                            </p>

                            <p className="mt-1 font-semibold">
                              {user.reputation}
                            </p>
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
              <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
                {/* Header */}

                <div className="hidden grid-cols-[80px_1fr_120px_120px_140px] gap-4 border-b border-white/10 bg-white/5 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:grid">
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
                        className={`grid gap-4 border-b border-white/10 px-6 py-5 last:border-b-0 sm:grid-cols-[80px_1fr_120px_120px_140px] sm:items-center ${
                          isCurrentUser
                            ? "bg-white/10"
                            : "hover:bg-white/5"
                        }`}
                      >
                        {/* Rank */}

                        <div className="font-bold text-slate-300">
                          #{rank}
                        </div>

                        {/* Player */}

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-semibold">
                              <PlayerLink
                                user={user}
                              />
                            </p>

                            {isCurrentUser && (
                              <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-semibold uppercase text-slate-300">
                                You
                              </span>
                            )}
                          </div>

                          <p className="mt-1 truncate font-mono text-xs text-slate-500">
                            {formatWallet(
                              user.wallet_address
                            )}
                          </p>
                        </div>

                        {/* Level */}

                        <div>
                          <span className="text-sm text-slate-500 sm:hidden">
                            Level{" "}
                          </span>

                          <span className="font-semibold">
                            {user.level}
                          </span>
                        </div>

                        {/* Reputation */}

                        <div>
                          <span className="text-sm text-slate-500 sm:hidden">
                            Reputation{" "}
                          </span>

                          <span className="font-semibold">
                            {user.reputation}
                          </span>
                        </div>

                        {/* XP */}

                        <div className="text-left sm:text-right">
                          <span className="text-sm text-slate-500 sm:hidden">
                            XP{" "}
                          </span>

                          <span className="font-bold">
                            {user.xp}
                          </span>

                          <span className="ml-1 text-xs text-slate-500">
                            XP
                          </span>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}