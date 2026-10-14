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

function ProfileBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute left-1/2 top-[-260px] h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-[#63a8ff]/[0.07] blur-[150px]" />
      <div className="absolute left-[-180px] top-[30%] h-[440px] w-[440px] rounded-full bg-[#63a8ff]/[0.035] blur-[140px]" />
      <div className="absolute right-[-180px] top-[40%] h-[480px] w-[480px] rounded-full bg-violet-500/[0.035] blur-[150px]" />
      <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(9,11,16,0.35)_55%,rgba(9,11,16,0.88)_100%)]" />
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#63a8ff]">
      {children}
    </p>
  );
}

function StatCard({
  label,
  value,
  symbol,
}: {
  label: string;
  value: number;
  symbol: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-[1.25rem] border border-white/[0.09] bg-[#10131c]/80 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#63a8ff]/30 hover:bg-[#121722]">
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#63a8ff]/[0.08] blur-2xl opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#8e929e]">
            {label}
          </p>
          <p className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#f4f4f5]">
            {value.toLocaleString()}
          </p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] text-lg text-[#63a8ff]">
          {symbol}
        </span>
      </div>
    </div>
  );
}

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
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const walletAddress = localStorage.getItem("hedera_wallet_address");
        let targetUserId = profileUserId;

        if (!targetUserId) {
          if (!walletAddress) {
            setLoading(false);
            return;
          }

          const { data: ownUser, error: ownUserError } = await supabase
            .from("users")
            .select("id")
            .eq("wallet_address", walletAddress)
            .single();

          if (ownUserError || !ownUser) {
            console.error("Own profile lookup error:", ownUserError);
            setLoading(false);
            return;
          }

          targetUserId = ownUser.id;
        }

        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("id, wallet_address, username, avatar_url, xp, level, reputation, created_at")
          .eq("id", targetUserId)
          .single();

        if (userError || !userData) {
          console.error("Profile loading error:", userError);
          setLoading(false);
          return;
        }

        setUser(userData);
        const ownProfile = !!walletAddress && walletAddress === userData.wallet_address;
        setIsOwnProfile(ownProfile);
        setUsername(ownProfile ? (userData.username ?? "") : "");

        const { count: questsCompleted } = await supabase
          .from("quest_completions")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userData.id);
        setQuestCount(questsCompleted ?? 0);

        const { count: achievementsUnlocked } = await supabase
          .from("user_achievements")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userData.id);
        setAchievementCount(achievementsUnlocked ?? 0);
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
      const { data, error } = await supabase.rpc("update_profile_username", {
        p_wallet_address: user.wallet_address,
        p_username: username,
      });

      if (error) {
        console.error("Username update error:", error);
        setSaveError("Unable to update username.");
        return;
      }

      const result = data?.[0];
      if (!result?.success) {
        setSaveError(result?.message || "Username update failed.");
        return;
      }

      setUsername(result.username);
      setUser((previous) => previous ? { ...previous, username: result.username } : previous);
      setSaveMessage(result.message || "Username updated successfully.");
    } catch (error) {
      console.error("Username save error:", error);
      setSaveError("Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !user || !isOwnProfile) return;

    setAvatarError(null);
    setSaveMessage(null);
    setAvatarUploading(true);

    try {
      if (!file.type.startsWith("image/")) {
        setAvatarError("Please select an image file.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setAvatarError("Image must be smaller than 5MB.");
        return;
      }

      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `${user.id}/avatar-${Date.now()}.${fileExtension}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) {
        console.error("Avatar upload error:", uploadError);
        setAvatarError("Unable to upload profile photo.");
        return;
      }

      const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(filePath);
      const avatarUrl = publicUrlData.publicUrl;

      const { error: updateError } = await supabase
        .from("users")
        .update({ avatar_url: avatarUrl })
        .eq("id", user.id);

      if (updateError) {
        console.error("Avatar database update error:", updateError);
        setAvatarError("Photo uploaded, but profile could not be updated.");
        return;
      }

      setUser((previous) => previous ? { ...previous, avatar_url: avatarUrl } : previous);
      setSaveMessage("Profile photo updated successfully.");
    } catch (error) {
      console.error("Avatar change error:", error);
      setAvatarError("Something went wrong while changing your photo.");
    } finally {
      setAvatarUploading(false);
      event.target.value = "";
    }
  }

  if (loading) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
        <ProfileBackground />
        <div className="relative z-10 mx-auto max-w-5xl px-5 py-16 sm:px-6 sm:py-24">
          <div className="animate-pulse">
            <div className="mx-auto h-28 w-28 rounded-full border border-white/[0.08] bg-white/[0.04]" />
            <div className="mx-auto mt-7 h-8 w-48 rounded bg-white/[0.07]" />
            <div className="mx-auto mt-4 h-4 w-64 rounded bg-white/[0.04]" />
            <div className="mt-12 grid gap-4 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-28 rounded-2xl border border-white/[0.07] bg-[#10131c]" />
              ))}
            </div>
            <div className="mt-5 h-56 rounded-[1.5rem] border border-white/[0.07] bg-[#10131c]" />
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
        <ProfileBackground />
        <section className="relative z-10 mx-auto flex min-h-screen max-w-3xl items-center justify-center px-5 py-20 sm:px-6">
          <div className="relative w-full max-w-xl overflow-hidden rounded-[1.5rem] border border-white/[0.1] bg-[#10131c]/90 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-10">
            <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#63a8ff]/60 to-transparent" />
            <div className="pointer-events-none absolute left-1/2 top-[-100px] h-64 w-64 -translate-x-1/2 rounded-full bg-[#63a8ff]/[0.08] blur-[100px]" />
            <div className="relative">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] text-3xl">🐧</div>
              <Eyebrow>Profile unavailable</Eyebrow>
              <h1 className="mt-3 text-3xl font-black tracking-[-0.04em]">Profile Not Found</h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#8e929e]">
                Connect your Hedera wallet or check the profile link.
              </p>
              <Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-[4px] bg-[#63a8ff] px-6 py-3 text-sm font-black text-[#090b10] transition hover:-translate-y-0.5 hover:bg-[#83b9ff]">
                Explore Quests <span>→</span>
              </Link>
            </div>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  const { currentLevel, nextLevel, progress, xpIntoLevel, xpNeededForLevel, xpRemaining } = getLevelProgress(user.xp);
  const joinedDate = new Date(user.created_at).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
      <ProfileBackground />

      <section className="relative z-10 mx-auto max-w-[1180px] px-5 py-10 sm:px-6 sm:py-14">
        {!isOwnProfile && (
          <div className="mb-5">
            <span className="inline-flex items-center gap-2 border border-[#63a8ff]/25 bg-[#63a8ff]/[0.07] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-[#63a8ff]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#63a8ff] shadow-[0_0_9px_rgba(99,168,255,0.7)]" />
              Public Profile
            </span>
          </div>
        )}

        <div className="group relative overflow-hidden rounded-[1.5rem] border border-white/[0.1] bg-[#10131c]/85 p-6 shadow-2xl shadow-black/25 backdrop-blur-xl sm:p-9">
          <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#63a8ff]/55 to-transparent" />
          <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#63a8ff]/[0.07] blur-[110px] transition group-hover:bg-[#63a8ff]/[0.11]" />
          <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-violet-500/[0.035] blur-[110px]" />

          <div className="relative flex flex-col items-center gap-7 sm:flex-row">
            <div className="relative shrink-0">
              <div className="absolute -inset-3 rounded-full bg-[#63a8ff]/20 blur-2xl" />
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.username || "Pengu Rebel profile"} className="relative h-28 w-28 rounded-full border border-white/[0.15] object-cover shadow-2xl" />
              ) : (
                <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/[0.12] bg-[#090b10] text-5xl">🐧</div>
              )}
              <div className="absolute bottom-0.5 right-0.5 flex h-7 w-7 items-center justify-center rounded-full border-4 border-[#10131c] bg-[#63a8ff] text-xs font-black text-[#090b10]">✓</div>
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <Eyebrow>{isOwnProfile ? "Your Pengu Rebels profile" : "Hedera Quest member"}</Eyebrow>
              <h1 className="mt-3 break-words text-3xl font-black leading-[1.05] tracking-[-0.045em] sm:text-5xl">
                {user.username || "Anonymous Pengu"}
              </h1>
              <div className="mt-4 inline-flex max-w-full items-center gap-2 border border-white/[0.1] bg-[#090b10]/70 px-3 py-2.5">
                <span className="text-xs text-[#63a8ff]">◆</span>
                <p className="max-w-[260px] truncate font-mono text-[10px] text-[#8e929e] sm:max-w-md sm:text-xs">{user.wallet_address}</p>
              </div>
              <p className="mt-3 text-[11px] text-[#8e929e]">Member since {joinedDate}</p>
            </div>

            <div className="relative w-full shrink-0 overflow-hidden border border-[#63a8ff]/25 bg-[#63a8ff]/[0.07] px-8 py-5 text-center sm:w-auto">
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#63a8ff]/70">Current level</p>
              <p className="mt-1 text-4xl font-black tracking-[-0.04em]">{currentLevel.level}</p>
              <p className="mt-1 text-[10px] font-black uppercase tracking-[0.15em] text-[#63a8ff]">
                {nextLevel ? "Keep progressing" : "Maximum level"}
              </p>
            </div>
          </div>
        </div>

        {isOwnProfile && (
          <div className="relative mt-5 overflow-hidden rounded-[1.5rem] border border-white/[0.1] bg-[#10131c]/80 p-6 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-7">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#63a8ff]/[0.06] blur-[80px]" />
            <div className="relative">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] text-lg text-[#63a8ff]">✎</div>
                <div>
                  <Eyebrow>Personalize</Eyebrow>
                  <h2 className="mt-1 text-xl font-black tracking-[-0.03em]">Profile Settings</h2>
                  <p className="mt-1 text-sm leading-6 text-[#8e929e]">Customize your username and profile photo.</p>
                </div>
              </div>

              <div className="mt-7 border border-white/[0.08] bg-[#090b10]/65 p-5">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="shrink-0">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt="Profile" className="h-20 w-20 rounded-full border border-white/[0.14] object-cover" />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.035] text-3xl">🐧</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-black">Profile Photo</p>
                    <p className="mt-1 text-xs leading-5 text-[#8e929e]">Upload an image to personalize your profile. Maximum size is 5MB.</p>
                    <label className={`mt-4 inline-flex cursor-pointer items-center gap-2 border border-[#63a8ff]/25 bg-[#63a8ff]/[0.07] px-5 py-3 text-sm font-black text-[#63a8ff] transition hover:border-[#63a8ff]/45 hover:bg-[#63a8ff]/[0.12] ${avatarUploading ? "cursor-not-allowed opacity-50" : ""}`}>
                      <span>{avatarUploading ? "Uploading..." : "Change Photo"} →</span>
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleAvatarChange} disabled={avatarUploading} className="hidden" />
                    </label>
                  </div>
                </div>
                {avatarError && <div className="mt-4 border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">{avatarError}</div>}
              </div>

              <div className="mt-5">
                <label htmlFor="profile-username" className="mb-2 block text-[9px] font-black uppercase tracking-[0.2em] text-[#8e929e]">Username</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8e929e]">@</span>
                    <input id="profile-username" type="text" value={username} onChange={(event) => setUsername(event.target.value)} maxLength={20} placeholder="Enter username" className="w-full border border-white/[0.1] bg-[#090b10]/70 py-3.5 pl-9 pr-4 text-sm text-white outline-none transition placeholder:text-[#626775] focus:border-[#63a8ff]/50 focus:ring-4 focus:ring-[#63a8ff]/[0.07]" />
                  </div>
                  <button onClick={saveUsername} disabled={saving} className="bg-[#63a8ff] px-7 py-3.5 text-sm font-black text-[#090b10] transition hover:-translate-y-0.5 hover:bg-[#83b9ff] disabled:cursor-not-allowed disabled:opacity-50">
                    {saving ? "Saving..." : "Save Username"}
                  </button>
                </div>
              </div>

              {saveMessage && <div className="mt-4 border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-sm text-emerald-300">✓ {saveMessage}</div>}
              {saveError && <div className="mt-4 border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">{saveError}</div>}
              <p className="mt-3 text-[11px] leading-5 text-[#8e929e]">3–20 characters. Letters, numbers, spaces, hyphens and underscores are allowed.</p>
            </div>
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Level" value={currentLevel.level} symbol="◆" />
          <StatCard label="Total XP" value={user.xp} symbol="✦" />
          <StatCard label="Quests Completed" value={questCount} symbol="↗" />
          <StatCard label="Reputation" value={user.reputation} symbol="◇" />
        </div>

        <div className="relative mt-5 overflow-hidden rounded-[1.5rem] border border-white/[0.1] bg-[#10131c]/85 p-6 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-7">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#63a8ff]/[0.07] blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-violet-500/[0.035] blur-[100px]" />
          <div className="relative">
            <Eyebrow>Progression</Eyebrow>
            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-black tracking-[-0.04em]">Level Progress</h2>
                <p className="mt-1 text-sm text-[#8e929e]">Keep completing quests to climb the ranks.</p>
              </div>
              <p className="text-2xl font-black text-[#63a8ff]">{Math.max(0, Math.min(100, Math.round(progress)))}%</p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 text-xs sm:text-sm">
              <span className="font-semibold text-[#f4f4f5]">{nextLevel ? `Level ${currentLevel.level} → Level ${nextLevel.level}` : "Maximum Level"}</span>
              <span className="font-bold text-[#63a8ff]">{nextLevel ? `${xpIntoLevel} / ${xpNeededForLevel} XP` : `${user.xp.toLocaleString()} XP total`}</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden border border-white/[0.06] bg-white/[0.06]" role="progressbar" aria-label="Level progress" aria-valuenow={Math.max(0, Math.min(100, progress))} aria-valuemin={0} aria-valuemax={100}>
              <div className="relative h-full bg-gradient-to-r from-[#438cff] via-[#63a8ff] to-[#9bc8ff] transition-all duration-700 ease-out" style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}>
                <div className="absolute right-0 top-0 h-full w-16 bg-white/25 blur-md" />
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
              <span className="text-[#8e929e]">{nextLevel ? `${xpIntoLevel} XP earned in this level` : "You have reached the maximum level"}</span>
              <span className="font-semibold text-[#8e929e]">{nextLevel ? `${xpRemaining} XP to go` : "Maximum rank achieved"}</span>
            </div>
            {nextLevel && (
              <div className="mt-6 flex items-center justify-between gap-4 border border-white/[0.08] bg-[#090b10]/65 px-4 py-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#8e929e]">Next rank</p>
                  <p className="mt-1 text-sm font-black">Level {nextLevel.level}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#8e929e]">Required XP</p>
                  <p className="mt-1 text-sm font-black text-[#63a8ff]">{nextLevel.xp.toLocaleString()} XP</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="relative mt-5 overflow-hidden rounded-[1.5rem] border border-white/[0.1] bg-[#10131c]/85 p-6 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-7">
          <div className="pointer-events-none absolute -left-20 -top-20 h-48 w-48 rounded-full bg-[#63a8ff]/[0.055] blur-[80px]" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#63a8ff]/20 bg-[#63a8ff]/[0.07] text-xl text-[#63a8ff]">✦</div>
              <div>
                <Eyebrow>Milestones</Eyebrow>
                <h2 className="mt-1 text-xl font-black tracking-[-0.03em]">Achievements</h2>
                <p className="mt-1 text-sm text-[#8e929e]">Badges unlocked through your journey.</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-5 sm:justify-end">
              <div>
                <p className="text-3xl font-black">{achievementCount}</p>
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#8e929e]">Unlocked</p>
              </div>
              {isOwnProfile && (
                <Link href="/dashboard" className="inline-flex items-center gap-2 border border-white/[0.1] bg-white/[0.035] px-4 py-2.5 text-sm font-black text-[#8e929e] transition hover:border-[#63a8ff]/30 hover:bg-[#63a8ff]/[0.07] hover:text-[#f4f4f5]">
                  View All <span>→</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Link href="/" className="group inline-flex items-center gap-2 text-sm font-bold text-[#8e929e] transition hover:text-[#63a8ff]">
            <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span>
            Back to Quest Hub
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-[#f4f4f5]">
          <ProfileBackground />
          <div className="relative z-10 mx-auto max-w-4xl px-5 py-24 text-center sm:px-6">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/[0.08] border-t-[#63a8ff]" />
            <p className="mt-5 text-sm text-[#8e929e]">Loading profile...</p>
          </div>
        </main>
      }
    >
      <ProfilePageContent />
    </Suspense>
  );
}