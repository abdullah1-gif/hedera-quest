"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getLevelProgress } from "@/lib/levelUtils";

type UserProfile = {
  id: string;
  wallet_address: string;
  username: string | null;
  xp: number;
  level: number;
  reputation: number;
  created_at: string;
};

function ProfilePageContent() {
  const searchParams = useSearchParams();
  const profileUserId = searchParams.get("user");

  const [user, setUser] = useState<UserProfile | null>(null);
  const [questCount, setQuestCount] = useState(0);
  const [achievementCount, setAchievementCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  const [username, setUsername] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] =
    useState<string | null>(null);
  const [saveError, setSaveError] =
    useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);

        const walletAddress = localStorage.getItem(
          "hedera_wallet_address"
        );

        let targetUserId = profileUserId;

        // If no user ID is provided, load the connected user's profile.
        if (!targetUserId) {
          if (!walletAddress) {
            setLoading(false);
            return;
          }

          const { data: ownUser, error: ownUserError } =
            await supabase
              .from("users")
              .select("id")
              .eq("wallet_address", walletAddress)
              .single();

          if (ownUserError || !ownUser) {
            console.error(
              "Own profile lookup error:",
              ownUserError
            );
            setLoading(false);
            return;
          }

          targetUserId = ownUser.id;
        }

        // Load selected profile.
        const { data: userData, error: userError } =
          await supabase
            .from("users")
            .select(
              "id, wallet_address, username, xp, level, reputation, created_at"
            )
            .eq("id", targetUserId)
            .single();

        if (userError || !userData) {
          console.error(
            "Profile loading error:",
            userError
          );
          setLoading(false);
          return;
        }

        setUser(userData);

        // Check whether this is the connected user's own profile.
        const ownProfile =
          !!walletAddress &&
          walletAddress === userData.wallet_address;

        setIsOwnProfile(ownProfile);

        if (ownProfile) {
          setUsername(userData.username ?? "");
        } else {
          setUsername("");
        }

        // Quest count.
        const { count: questsCompleted } =
          await supabase
            .from("quest_completions")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("user_id", userData.id);

        setQuestCount(questsCompleted ?? 0);

        // Achievement count.
        const { count: achievementsUnlocked } =
          await supabase
            .from("user_achievements")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("user_id", userData.id);

        setAchievementCount(
          achievementsUnlocked ?? 0
        );
      } catch (error) {
        console.error("Profile error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [profileUserId]);

  async function saveUsername() {
    if (!user || saving || !isOwnProfile) return;

    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const { data, error } = await supabase.rpc(
        "update_profile_username",
        {
          p_wallet_address: user.wallet_address,
          p_username: username,
        }
      );

      if (error) {
        console.error(
          "Username update error:",
          error
        );

        setSaveError(
          "Unable to update username."
        );

        return;
      }

      const result = data?.[0];

      if (!result?.success) {
        setSaveError(
          result?.message ||
            "Username update failed."
        );

        return;
      }

      setUsername(result.username);

      setUser((previous) =>
        previous
          ? {
              ...previous,
              username: result.username,
            }
          : previous
      );

      setSaveMessage(
        result.message ||
          "Username updated successfully."
      );
    } catch (error) {
      console.error(
        "Username save error:",
        error
      );

      setSaveError(
        "Something went wrong while saving."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <p className="text-slate-400">
            Loading profile...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <nav className="border-b border-white/10">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
            <Link
              href="/"
              className="text-xl font-bold"
            >
              Hedera Quest
            </Link>

            <Link
              href="/"
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
            >
              Back to Quests
            </Link>
          </div>
        </nav>

        <section className="mx-auto max-w-2xl px-6 py-24 text-center">
          <div className="text-5xl">👤</div>

          <h1 className="mt-6 text-3xl font-bold">
            Profile Not Found
          </h1>

          <p className="mt-3 text-slate-400">
            Connect your Hedera wallet or check the profile link.
          </p>

          <Link
            href="/"
            className="mt-8 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-200"
          >
            Go Home
          </Link>
        </section>
      </main>
    );
  }

  const {
    currentLevel,
    nextLevel,
    progress,
    xpIntoLevel,
    xpNeededForLevel,
    xpRemaining,
  } = getLevelProgress(user.xp);

  const joinedDate = new Date(
    user.created_at
  ).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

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
              href="/leaderboard"
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Leaderboard
            </Link>

            {isOwnProfile && (
              <Link
                href="/dashboard"
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
              >
                Dashboard
              </Link>
            )}
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-4xl px-6 py-16">

        {/* Public Profile Label */}

        {!isOwnProfile && (
          <div className="mb-6 text-center">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-400">
              Public Profile
            </span>
          </div>
        )}

        {/* Profile Header */}

        <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row">

            {/* Avatar */}

            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/10 text-5xl">
              👤
            </div>

            {/* User Info */}

            <div className="w-full text-center sm:text-left">
              <p className="text-sm text-slate-500">
                Hedera Quest Member
              </p>

              <h1 className="mt-1 text-3xl font-bold">
                {user.username ||
                  "Anonymous Pengu"}
              </h1>

              <p className="mt-2 break-all text-sm text-slate-400">
                {user.wallet_address}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Member since {joinedDate}
              </p>
            </div>
          </div>
        </div>

        {/* Edit Username — Own Profile Only */}

        {isOwnProfile && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold">
              Profile Settings
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Choose the username that will appear on your profile.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value)
                }
                maxLength={20}
                placeholder="Enter username"
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-white/30"
              />

              <button
                onClick={saveUsername}
                disabled={saving}
                className="rounded-xl bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : "Save"}
              </button>
            </div>

            {saveMessage && (
              <p className="mt-3 text-sm text-green-400">
                ✓ {saveMessage}
              </p>
            )}

            {saveError && (
              <p className="mt-3 text-sm text-red-400">
                {saveError}
              </p>
            )}

            <p className="mt-3 text-xs text-slate-600">
              3–20 characters. Letters, numbers, spaces, hyphens and underscores are allowed.
            </p>
          </div>
        )}

        {/* Stats */}

        <div className="mt-6 grid gap-4 sm:grid-cols-4">

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-500">
              Level
            </p>

            <p className="mt-2 text-3xl font-bold">
              {currentLevel.level}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-500">
              Total XP
            </p>

            <p className="mt-2 text-3xl font-bold">
              {user.xp}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-500">
              Quests
            </p>

            <p className="mt-2 text-3xl font-bold">
              {questCount}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-500">
              Reputation
            </p>

            <p className="mt-2 text-3xl font-bold">
              {user.reputation}
            </p>
          </div>

        </div>

        {/* Level Progress */}

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">

          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">
                Level Progress
              </p>

              <p className="mt-1 text-sm text-slate-400">
                {nextLevel
                  ? `${xpIntoLevel} / ${xpNeededForLevel} XP`
                  : `${user.xp} XP total`}
              </p>
            </div>

            <span className="text-sm font-semibold text-slate-300">
              {nextLevel
                ? `Level ${currentLevel.level} → ${nextLevel.level}`
                : "Max Level"}
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
            <span>
              {nextLevel
                ? `${xpIntoLevel} XP earned in this level`
                : "You have reached the maximum level"}
            </span>

            {nextLevel && (
              <span>
                {xpRemaining} XP to go
              </span>
            )}
          </div>

        </div>

        {/* Achievements Summary */}

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="font-semibold">
                Achievements
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Badges unlocked
              </p>
            </div>

            <span className="text-3xl font-bold">
              {achievementCount}
            </span>

          </div>

          {isOwnProfile && (
            <Link
              href="/dashboard"
              className="mt-5 inline-block text-sm font-semibold text-slate-300 transition hover:text-white"
            >
              View all achievements →
            </Link>
          )}

        </div>

      </section>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-white">
          <div className="mx-auto max-w-4xl px-6 py-20 text-center">
            <p className="text-slate-400">
              Loading profile...
            </p>
          </div>
        </main>
      }
    >
      <ProfilePageContent />
    </Suspense>
  );
}