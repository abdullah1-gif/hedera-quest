"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Achievement = {
  id: string;
  name: string;
  description: string;
  requirement_type: string;
  requirement_value: number;
  icon: string;
  rarity: string;
  color: string | null;
};

type UserAchievement = {
  achievement_id: string;
  unlocked_at: string;
};

type QuestCompletion = {
  id: string;
  quest_id: string;
  quests: { category: string | null } | null;
};

type Props = { userId: string };

const panel = "relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#10131c]";

export default function Achievements({ userId }: Props) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set());
  const [unlockDates, setUnlockDates] = useState<Map<string, string>>(new Map());
  const [userXp, setUserXp] = useState(0);
  const [completedQuestCount, setCompletedQuestCount] = useState(0);
  const [completedCategories, setCompletedCategories] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadAchievements() {
      try {
        const { data: achievementData, error: achievementError } = await supabase
          .from("achievements")
          .select("id, name, description, requirement_type, requirement_value, icon, rarity, color")
          .order("created_at", { ascending: true });

        if (achievementError) {
          console.error("Achievements loading error:", achievementError);
          return;
        }

        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("xp")
          .eq("id", userId)
          .single();

        if (userError) console.error("User XP loading error:", userError);
        else if (!cancelled) setUserXp(userData?.xp ?? 0);

        const { data: userAchievementData, error: userAchievementError } = await supabase
          .from("user_achievements")
          .select("achievement_id, unlocked_at")
          .eq("user_id", userId);

        if (userAchievementError) {
          console.error("User achievements loading error:", userAchievementError);
          return;
        }

        const allAchievements = (achievementData ?? []) as Achievement[];
        const userAchievements = (userAchievementData ?? []) as UserAchievement[];
        const unlockedAchievementIds = new Set(userAchievements.map((item) => item.achievement_id));
        const dates = new Map<string, string>();
        userAchievements.forEach((item) => dates.set(item.achievement_id, item.unlocked_at));

        if (!cancelled) {
          setAchievements(allAchievements);
          setUnlockedIds(unlockedAchievementIds);
          setUnlockDates(dates);
        }

        const { data: completionData, error: completionError } = await supabase
          .from("quest_completions")
          .select(`id, quest_id, quests ( category )`)
          .eq("user_id", userId);

        if (completionError) {
          console.error("Quest completion loading error:", completionError);
        } else {
          const completions = (completionData ?? []) as unknown as QuestCompletion[];
          const categories = new Set<string>();
          completions.forEach((completion) => {
            const category = completion.quests?.category?.toLowerCase().trim();
            if (category) categories.add(category);
          });
          if (!cancelled) {
            setCompletedQuestCount(completions.length);
            setCompletedCategories(categories);
          }
        }

        const seenKey = `seen_achievements_${userId}`;
        const storedSeen = localStorage.getItem(seenKey);
        const seenIds: string[] = storedSeen ? JSON.parse(storedSeen) : [];
        const newUnlocked = allAchievements.filter(
          (achievement) => unlockedAchievementIds.has(achievement.id) && !seenIds.includes(achievement.id),
        );

        if (newUnlocked.length > 0) {
          if (!cancelled) setNewAchievements(newUnlocked);
          localStorage.setItem(seenKey, JSON.stringify([...seenIds, ...newUnlocked.map((item) => item.id)]));
        }
      } catch (error) {
        console.error("Achievement loading error:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAchievements();
    return () => { cancelled = true; };
  }, [userId]);

  function closeNotification() {
    setNewAchievements((current) => current.length <= 1 ? [] : current.slice(1));
  }

  if (loading) {
    return (
      <section className={`${panel} mt-8 p-6 sm:p-7`}>
        <div className="animate-pulse">
          <div className="h-2.5 w-24 rounded-full bg-white/[0.08]" />
          <div className="mt-3 h-7 w-40 rounded-lg bg-white/[0.07]" />
          <div className="mt-3 h-3 w-64 max-w-full rounded-full bg-white/[0.05]" />
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="h-32 rounded-2xl bg-white/[0.035]" />
            <div className="h-32 rounded-2xl bg-white/[0.035]" />
          </div>
        </div>
      </section>
    );
  }

  const unlockedCount = achievements.filter((item) => unlockedIds.has(item.id)).length;
  const progressPercent = achievements.length ? Math.round((unlockedCount / achievements.length) * 100) : 0;

  function getAchievementProgress(achievement: Achievement) {
    let current = 0;
    switch (achievement.requirement_type) {
      case "xp": current = userXp; break;
      case "quests_completed": current = completedQuestCount; break;
      case "category_exploration": current = completedCategories.has("exploration") ? 1 : 0; break;
      case "category_defi": current = completedCategories.has("defi") ? 1 : 0; break;
      case "category_nft": current = completedCategories.has("nft") ? 1 : 0; break;
    }
    const required = achievement.requirement_value;
    const percentage = required > 0 ? Math.min(100, Math.round((current / required) * 100)) : 0;
    return { current, required, percentage };
  }

  function getRequirementLabel(achievement: Achievement) {
    switch (achievement.requirement_type) {
      case "quests_completed": return `Complete ${achievement.requirement_value} quests`;
      case "xp": return `Earn ${achievement.requirement_value} XP`;
      case "category_exploration": return "Complete an Explorer quest";
      case "category_defi": return "Complete a DeFi quest";
      case "category_nft": return "Complete an NFT quest";
      default: return achievement.description;
    }
  }

  function getProgressText(achievement: Achievement, current: number, required: number) {
    switch (achievement.requirement_type) {
      case "xp": return `${current.toLocaleString()} / ${required.toLocaleString()} XP`;
      case "quests_completed": return `${current} / ${required} quests`;
      case "category_exploration": return current >= required ? "Explorer quest completed" : "0 / 1 Explorer quest";
      case "category_defi": return current >= required ? "DeFi quest completed" : "0 / 1 DeFi quest";
      case "category_nft": return current >= required ? "NFT quest completed" : "0 / 1 NFT quest";
      default: return `${current} / ${required}`;
    }
  }

  return (
    <>
      {newAchievements.length > 0 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#02040a]/80 px-5 backdrop-blur-xl">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/[0.08] blur-[130px]" />
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-blue-400/20 bg-[#10131c]/95 p-7 text-center shadow-2xl shadow-black/50 sm:p-9">
            <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#63a8ff]/70 to-transparent" />
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.07] px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#63a8ff]" />
              <span className="text-[9px] font-black uppercase tracking-[0.22em] text-[#8ec2ff]">Achievement Unlocked</span>
            </div>
            <div className="mx-auto mt-7 flex h-24 w-24 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-400/[0.07] text-5xl sm:h-28 sm:w-28 sm:text-6xl">{newAchievements[0].icon}</div>
            <h2 className="mt-6 text-2xl font-black tracking-tight text-white sm:text-3xl">{newAchievements[0].name}</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-400">{newAchievements[0].description}</p>
            {newAchievements.length > 1 && <div className="mt-4 inline-flex rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-[10px] font-bold text-slate-400">{newAchievements.length - 1} more achievement{newAchievements.length - 1 > 1 ? "s" : ""} waiting</div>}
            <button onClick={closeNotification} className="mt-7 w-full rounded-xl bg-white px-6 py-3.5 text-sm font-black text-slate-950 transition hover:-translate-y-0.5 hover:bg-blue-50">{newAchievements.length > 1 ? "Next Achievement →" : "Awesome!"}</button>
          </div>
        </div>
      )}

      <section className={`${panel} mt-8 p-5 shadow-2xl shadow-black/15 sm:p-7`}>
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-500/[0.05] blur-[110px]" />
        <div className="pointer-events-none absolute -right-24 bottom-[-120px] h-72 w-72 rounded-full bg-cyan-400/[0.035] blur-[110px]" />
        <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#63a8ff]/30 to-transparent" />
        <div className="relative">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-400/[0.07] text-xl">🏆</div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-500">Milestones</p>
                <h2 className="mt-1 text-xl font-black tracking-tight text-white sm:text-2xl">Achievements</h2>
                <p className="mt-1 text-xs leading-5 text-slate-400 sm:text-sm">Unlock badges by completing quests and reaching milestones.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 sm:justify-end">
              <div className="hidden w-28 sm:block">
                <div className="mb-1.5 flex items-center justify-between"><span className="text-[8px] font-black uppercase tracking-[0.18em] text-slate-500">Progress</span><span className="text-[9px] font-bold text-[#8ec2ff]">{progressPercent}%</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-[#63a8ff] transition-all duration-700" style={{ width: `${progressPercent}%` }} /></div>
              </div>
              <div className="rounded-xl border border-blue-400/20 bg-blue-400/[0.06] px-4 py-2.5 text-center">
                <p className="text-lg font-black leading-none text-white">{unlockedCount}<span className="mx-0.5 text-blue-300/50">/</span><span className="text-slate-400">{achievements.length}</span></p>
                <p className="mt-1 text-[8px] font-black uppercase tracking-[0.18em] text-slate-500">Unlocked</p>
              </div>
            </div>
          </div>
          <div className="mt-5 sm:hidden">
            <div className="mb-2 flex items-center justify-between"><span className="text-[8px] font-black uppercase tracking-[0.18em] text-slate-500">Achievement Progress</span><span className="text-[9px] font-bold text-[#8ec2ff]">{progressPercent}%</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-[#63a8ff] transition-all duration-700" style={{ width: `${progressPercent}%` }} /></div>
          </div>

          {achievements.length === 0 ? (
            <div className="mt-7 rounded-xl border border-white/[0.06] bg-white/[0.018] p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-xl">🏆</div>
              <p className="mt-4 text-sm font-semibold text-slate-400">No achievements available yet.</p>
            </div>
          ) : (
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {achievements.map((achievement) => {
                const unlocked = unlockedIds.has(achievement.id);
                const unlockedAt = unlockDates.get(achievement.id);
                const { current, required, percentage } = getAchievementProgress(achievement);
                const rarityClass = achievement.rarity === "legendary" ? "border-amber-400/20 bg-amber-400/[0.06] text-amber-300" : achievement.rarity === "epic" ? "border-fuchsia-400/20 bg-fuchsia-400/[0.06] text-fuchsia-300" : achievement.rarity === "rare" ? "border-purple-400/20 bg-purple-400/[0.06] text-purple-300" : "border-white/10 bg-white/[0.03] text-slate-400";
                return (
                  <div key={achievement.id} className={`group relative overflow-hidden rounded-xl border p-5 transition-all duration-300 ${unlocked ? "border-blue-400/15 bg-gradient-to-br from-white/[0.04] to-blue-400/[0.025] hover:-translate-y-0.5 hover:border-blue-400/25" : "border-white/[0.055] bg-white/[0.018] opacity-75 hover:opacity-90"}`}>
                    {unlocked && <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-blue-400/[0.06] blur-3xl" />}
                    <div className="relative flex items-start gap-4">
                      <div className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border text-2xl transition-transform duration-300 ${unlocked ? "border-blue-400/20 bg-blue-400/[0.07] group-hover:scale-105" : "border-white/[0.06] bg-white/[0.025] grayscale"}`}>
                        {unlocked ? achievement.icon : <span className="text-lg text-slate-500">🔒</span>}
                        {unlocked && <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#10131c] bg-emerald-400 text-[9px] font-black text-slate-950">✓</span>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className={`font-black tracking-tight ${unlocked ? "text-white" : "text-slate-400"}`}>{achievement.name}</h3>
                          <span className={`rounded-full border px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.12em] ${rarityClass}`}>{achievement.rarity}</span>
                          {unlocked && <span className="rounded-full border border-emerald-400/10 bg-emerald-400/[0.05] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.12em] text-emerald-400">Unlocked</span>}
                        </div>
                        <p className={`mt-1.5 text-xs leading-6 ${unlocked ? "text-slate-400" : "text-slate-500"}`}>{achievement.description}</p>
                      </div>
                    </div>
                    {!unlocked && (
                      <div className="relative mt-5 border-t border-white/[0.045] pt-4">
                        <div className="flex items-center justify-between gap-3"><span className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">{getProgressText(achievement, current, required)}</span><span className="text-[9px] font-bold text-[#8ec2ff]">{percentage}%</span></div>
                        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-[#63a8ff] transition-all duration-700" style={{ width: `${percentage}%` }} /></div>
                        <div className="mt-3 flex items-center justify-between gap-3"><span className="text-[8px] font-black uppercase tracking-[0.12em] text-slate-500">{getRequirementLabel(achievement)}</span><span className="shrink-0 text-[8px] font-bold text-slate-500">🔒 Locked</span></div>
                      </div>
                    )}
                    {unlocked && (
                      <div className="relative mt-4 border-t border-white/[0.05] pt-3">
                        <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#63a8ff]" /><span className="text-[8px] font-black uppercase tracking-[0.16em] text-[#8ec2ff]/70">Milestone achieved</span></div>{unlockedAt && <span className="text-[8px] font-semibold text-slate-500">{new Date(unlockedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}