"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getLevelProgress } from "@/lib/levelUtils";
import Footer from "@/components/Footer";

type UserProfile = {
  id: string;
  wallet_address: string;
  username: string | null;
  avatar_url: string | null;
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

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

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

        const { data: userData, error: userError } =
          await supabase
            .from("users")
            .select(
              "id, wallet_address, username, avatar_url, xp, level, reputation, created_at"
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

        const ownProfile =
          !!walletAddress &&
          walletAddress === userData.wallet_address;

        setIsOwnProfile(ownProfile);

        if (ownProfile) {
          setUsername(userData.username ?? "");
        } else {
          setUsername("");
        }

        const { count: questsCompleted } =
          await supabase
            .from("quest_completions")
            .select("id", {
              count: "exact",
              head: true,
            })
            .eq("user_id", userData.id);

        setQuestCount(questsCompleted ?? 0);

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

  async function handleAvatarChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file || !user || !isOwnProfile) return;

    setAvatarError(null);
    setSaveMessage(null);
    setAvatarUploading(true);

    try {
      if (!file.type.startsWith("image/")) {
        setAvatarError(
          "Please select an image file."
        );

        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setAvatarError(
          "Image must be smaller than 5MB."
        );

        return;
      }

      const fileExtension =
        file.name.split(".").pop()?.toLowerCase() ||
        "png";

      const filePath = `${user.id}/avatar-${Date.now()}.${fileExtension}`;

      const { error: uploadError } =
        await supabase.storage
          .from("avatars")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: true,
            contentType: file.type,
          });

      if (uploadError) {
        console.error(
          "Avatar upload error:",
          uploadError
        );

        setAvatarError(
          "Unable to upload profile photo."
        );

        return;
      }

      const {
        data: publicUrlData,
      } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const avatarUrl =
        publicUrlData.publicUrl;

      const { error: updateError } =
        await supabase
          .from("users")
          .update({
            avatar_url: avatarUrl,
          })
          .eq("id", user.id);

      if (updateError) {
        console.error(
          "Avatar database update error:",
          updateError
        );

        setAvatarError(
          "Photo uploaded, but profile could not be updated."
        );

        return;
      }

      setUser((previous) =>
        previous
          ? {
              ...previous,
              avatar_url: avatarUrl,
            }
          : previous
      );

      setSaveMessage(
        "Profile photo updated successfully."
      );
    } catch (error) {
      console.error(
        "Avatar change error:",
        error
      );

      setAvatarError(
        "Something went wrong while changing your photo."
      );
    } finally {
      setAvatarUploading(false);

      event.target.value = "";
    }
  }

  /* =========================
     LOADING
  ========================= */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050816] text-white">
        <div className="relative min-h-screen overflow-hidden">
          <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />
          <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px]" />

          <div className="mx-auto max-w-4xl px-6 py-24">
            <div className="animate-pulse">
              <div className="mx-auto h-28 w-28 rounded-full bg-white/10" />
              <div className="mx-auto mt-7 h-8 w-48 rounded-lg bg-white/10" />
              <div className="mx-auto mt-4 h-4 w-64 rounded bg-white/5" />

              <div className="mt-12 grid gap-4 sm:grid-cols-4">
                {Array.from({ length: 4 }).map(
                  (_, index) => (
                    <div
                      key={index}
                      className="h-28 rounded-2xl border border-white/10 bg-white/[0.035]"
                    />
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* =========================
     PROFILE NOT FOUND
  ========================= */

  if (!user) {
    return (
      <main className="min-h-screen bg-[#050816] text-white">
        <section className="relative mx-auto max-w-2xl overflow-hidden px-6 py-24 text-center">
          <div className="pointer-events-none absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-blue-500/10 blur-[100px]" />

          <div className="relative rounded-[2rem] border border-white/10 bg-white/[0.035] p-10 shadow-2xl backdrop-blur-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-400/20 bg-blue-400/10 text-4xl">
              👤
            </div>

            <h1 className="mt-7 text-3xl font-black tracking-tight">
              Profile Not Found
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
              Connect your Hedera wallet or check the
              profile link.
            </p>

            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Explore Quests
              <span>→</span>
            </Link>
          </div>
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
    <main className="min-h-screen bg-[#050816] text-white">
      {/* Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 top-0 h-[500px] w-[500px] rounded-full bg-blue-600/[0.07] blur-[140px]" />
        <div className="absolute -right-48 top-[20%] h-[500px] w-[500px] rounded-full bg-purple-600/[0.07] blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full bg-cyan-500/[0.035] blur-[140px]" />
      </div>

      <section className="relative z-10 mx-auto max-w-4xl px-6 py-12 sm:py-16">

        {/* PUBLIC PROFILE */}
        {!isOwnProfile && (
          <div className="mb-6 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-300">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              Public Profile
            </span>
          </div>
        )}

        {/* PROFILE HERO */}
        <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.035] p-7 shadow-2xl backdrop-blur-xl sm:p-9">

          {/* Card Glow */}
          <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-blue-500/[0.08] blur-[90px] transition-opacity duration-500 group-hover:bg-blue-500/[0.12]" />

          <div className="pointer-events-none absolute -bottom-28 -left-28 h-72 w-72 rounded-full bg-purple-500/[0.06] blur-[90px]" />

          <div className="relative flex flex-col items-center gap-7 sm:flex-row">

            {/* AVATAR */}
            <div className="relative shrink-0">

              <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-blue-500/30 via-cyan-400/10 to-purple-500/30 blur-xl" />

              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={
                    user.username ||
                    "Pengu Rebel profile"
                  }
                  className="relative h-28 w-28 rounded-full border border-white/15 object-cover shadow-2xl"
                />
              ) : (
                <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-white/10 to-white/[0.03] text-5xl shadow-2xl">
                  🐧
                </div>
              )}

              <div className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full border-4 border-[#0b1020] bg-emerald-400 text-xs font-black text-slate-950">
                ✓
              </div>
            </div>

            {/* USER INFO */}
            <div className="min-w-0 flex-1 text-center sm:text-left">

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Hedera Quest Member
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                {user.username ||
                  "Anonymous Pengu"}
              </h1>

              <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2">

                <span className="text-xs text-slate-500">
                  ◆
                </span>

                <p className="max-w-[260px] truncate font-mono text-xs text-slate-400 sm:max-w-md">
                  {user.wallet_address}
                </p>

              </div>

              <p className="mt-3 text-xs text-slate-500">
                Member since {joinedDate}
              </p>

            </div>

            {/* LEVEL */}
            <div className="shrink-0 rounded-2xl border border-blue-400/15 bg-blue-400/[0.06] px-7 py-5 text-center">

              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-300/70">
                Level
              </p>

              <p className="mt-1 text-4xl font-black text-white">
                {currentLevel.level}
              </p>

              <p className="mt-1 text-xs font-bold text-blue-300">
                {currentLevel.level >= 10
                  ? "MAX LEVEL"
                  : "CURRENT RANK"}
              </p>

            </div>

          </div>
        </div>

        {/* OWN PROFILE SETTINGS */}
        {isOwnProfile && (
          <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-6 shadow-xl backdrop-blur-xl sm:p-7">

            <div className="flex items-start gap-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-400/15 bg-purple-400/10 text-lg">
                ✎
              </div>

              <div>
                <h2 className="text-lg font-black">
                  Profile Settings
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Customize your username and profile photo.
                </p>
              </div>

            </div>

            {/* PROFILE PHOTO */}
            <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-5">

              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                <div className="shrink-0">

                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt="Profile"
                      className="h-20 w-20 rounded-full border border-white/15 object-cover shadow-xl"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-3xl">
                      🐧
                    </div>
                  )}

                </div>

                <div className="flex-1">

                  <p className="text-sm font-black text-white">
                    Profile Photo
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Upload an image to personalize your profile.
                    Maximum size is 5MB.
                  </p>

                  <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-400/20 bg-blue-400/[0.06] px-5 py-3 text-sm font-bold text-blue-300 transition hover:border-blue-400/35 hover:bg-blue-400/[0.10] hover:text-blue-200">

                    <span>
                      {avatarUploading
                        ? "Uploading..."
                        : "Change Photo"}
                    </span>

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleAvatarChange}
                      disabled={avatarUploading}
                      className="hidden"
                    />

                  </label>

                </div>

              </div>

              {avatarError && (
                <div className="mt-4 rounded-xl border border-red-400/15 bg-red-400/[0.06] px-4 py-3">
                  <p className="text-sm font-medium text-red-400">
                    {avatarError}
                  </p>
                </div>
              )}

            </div>

            {/* USERNAME */}
            <div className="mt-5">

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-slate-600">
                Username
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">

                <div className="relative flex-1">

                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-600">
                    @
                  </span>

                  <input
                    type="text"
                    value={username}
                    onChange={(event) =>
                      setUsername(event.target.value)
                    }
                    maxLength={20}
                    placeholder="Enter username"
                    className="w-full rounded-xl border border-white/10 bg-black/20 py-3.5 pl-9 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/40 focus:bg-white/[0.04] focus:ring-4 focus:ring-blue-500/[0.06]"
                  />

                </div>

                <button
                  onClick={saveUsername}
                  disabled={saving}
                  className="rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-lg hover:shadow-blue-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : "Save Username"}
                </button>

              </div>

            </div>

            {saveMessage && (
              <div className="mt-4 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-4 py-3">
                <p className="text-sm font-medium text-emerald-400">
                  ✓ {saveMessage}
                </p>
              </div>
            )}

            {saveError && (
              <div className="mt-4 rounded-xl border border-red-400/15 bg-red-400/[0.06] px-4 py-3">
                <p className="text-sm font-medium text-red-400">
                  {saveError}
                </p>
              </div>
            )}

            <p className="mt-3 text-[11px] leading-5 text-slate-600">
              3–20 characters. Letters, numbers,
              spaces, hyphens and underscores are allowed.
            </p>

          </div>
        )}

        {/* STATS */}
        <div className="mt-5 grid gap-4 sm:grid-cols-4">

          {/* LEVEL */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/20 hover:bg-white/[0.05]">

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-500/10 blur-2xl" />

            <div className="relative">

              <div className="flex items-center justify-between">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Level
                </p>

                <span className="text-sm text-blue-300">
                  ◆
                </span>

              </div>

              <p className="mt-3 text-3xl font-black">
                {currentLevel.level}
              </p>

              <p className="mt-1 text-xs font-medium text-slate-500">
                Current rank
              </p>

            </div>
          </div>

          {/* XP */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400/20 hover:bg-white/[0.05]">

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-cyan-500/10 blur-2xl" />

            <div className="relative">

              <div className="flex items-center justify-between">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Total XP
                </p>

                <span className="text-sm text-cyan-300">
                  ✦
                </span>

              </div>

              <p className="mt-3 text-3xl font-black">
                {user.xp}
              </p>

              <p className="mt-1 text-xs font-medium text-slate-500">
                Experience earned
              </p>

            </div>
          </div>

          {/* QUESTS */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-400/20 hover:bg-white/[0.05]">

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-purple-500/10 blur-2xl" />

            <div className="relative">

              <div className="flex items-center justify-between">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Quests
                </p>

                <span className="text-sm text-purple-300">
                  ⚔
                </span>

              </div>

              <p className="mt-3 text-3xl font-black">
                {questCount}
              </p>

              <p className="mt-1 text-xs font-medium text-slate-500">
                Challenges completed
              </p>

            </div>
          </div>

          {/* REPUTATION */}
          <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400/20 hover:bg-white/[0.05]">

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl" />

            <div className="relative">

              <div className="relative">

                <div className="flex items-center justify-between">

                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Reputation
                  </p>

                  <span className="text-sm text-emerald-300">
                    ◆
                  </span>

                </div>

                <p className="mt-3 text-3xl font-black">
                  {user.reputation}
                </p>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  Community score
                </p>

              </div>

            </div>
          </div>

        </div>

        {/* LEVEL PROGRESS */}
        <div className="relative mt-5 overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.035] p-6 shadow-xl backdrop-blur-xl sm:p-7">

          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-500/[0.07] blur-[90px]" />

          <div className="relative">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                  Progression
                </p>

                <h2 className="mt-2 text-xl font-black">
                  Level Progress
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Keep completing quests to climb the ranks.
                </p>

              </div>

              <div className="rounded-xl border border-blue-400/15 bg-blue-400/[0.06] px-4 py-2.5 text-center sm:text-right">

                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Current
                </p>

                <p className="mt-0.5 text-sm font-bold text-blue-300">
                  Level {currentLevel.level}
                </p>

              </div>

            </div>

            <div className="mt-7 flex items-end justify-between gap-4">

              <div>

                <p className="text-sm font-bold text-white">
                  {nextLevel
                    ? `Level ${currentLevel.level} → Level ${nextLevel.level}`
                    : "Maximum Level"}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {nextLevel
                    ? `${xpIntoLevel} / ${xpNeededForLevel} XP`
                    : `${user.xp} XP total`}
                </p>

              </div>

              <p className="text-lg font-black text-blue-300">
                {Math.round(progress)}%
              </p>

            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/[0.07]">

              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 shadow-[0_0_18px_rgba(59,130,246,0.35)] transition-all duration-700 ease-out"
                style={{
                  width: `${progress}%`,
                }}
              />

            </div>

            <div className="mt-4 flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">

              <span className="text-slate-500">
                {nextLevel
                  ? `${xpIntoLevel} XP earned in this level`
                  : "You have reached the maximum level"}
              </span>

              {nextLevel && (
                <span className="font-semibold text-slate-300">
                  {xpRemaining} XP to go
                </span>
              )}

            </div>

            {nextLevel && (
              <div className="mt-6 flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-4">

                <div>

                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
                    Next Rank
                  </p>

                  <p className="mt-1 text-sm font-bold text-white">
                    Level {nextLevel.level}
                  </p>

                </div>

                <div className="text-right">

                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
                    Required
                  </p>

                  <p className="mt-1 text-sm font-bold text-blue-300">
                    {nextLevel.xp} XP
                  </p>

                </div>

              </div>
            )}

          </div>
        </div>

        {/* ACHIEVEMENTS */}
        <div className="relative mt-5 overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.035] p-6 shadow-xl backdrop-blur-xl sm:p-7">

          <div className="pointer-events-none absolute -left-20 -top-20 h-48 w-48 rounded-full bg-purple-500/[0.07] blur-[70px]" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/15 bg-purple-400/10 text-xl">
                🏆
              </div>

              <div>

                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                  Milestones
                </p>

                <h2 className="mt-1 text-xl font-black">
                  Achievements
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Badges unlocked through your journey.
                </p>

              </div>

            </div>

            <div className="flex items-center justify-between gap-5 sm:justify-end">

              <div>

                <p className="text-3xl font-black">
                  {achievementCount}
                </p>

                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Unlocked
                </p>

              </div>

              {isOwnProfile && (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-4 py-2.5 text-sm font-bold text-slate-300 transition hover:border-purple-400/25 hover:bg-white/[0.08] hover:text-white"
                >
                  View All
                  <span>→</span>
                </Link>
              )}

            </div>

          </div>
        </div>

        {/* FOOTER NAV */}
        <div className="mt-8 flex justify-center">

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-white"
          >
            <span>←</span>
            Back to Quest Hub
          </Link>

        </div>

      </section>

      {/* GLOBAL FOOTER */}
      <Footer />

    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#050816] text-white">
          <div className="mx-auto max-w-4xl px-6 py-24 text-center">

            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-blue-400" />

            <p className="mt-5 text-sm text-slate-500">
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