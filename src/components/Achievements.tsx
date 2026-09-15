"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string;
};

type Props = {
  userId: string;
};

export default function Achievements({
  userId,
}: Props) {
  const [achievements, setAchievements] = useState<
    Achievement[]
  >([]);

  const [unlockedIds, setUnlockedIds] = useState<
    Set<string>
  >(new Set());

  const [loading, setLoading] = useState(true);

  const [newAchievements, setNewAchievements] =
    useState<Achievement[]>([]);

  useEffect(() => {
    async function loadAchievements() {
      try {
        const {
          data: achievementData,
          error: achievementError,
        } = await supabase
          .from("achievements")
          .select("id, name, description, icon")
          .order("created_at", {
            ascending: true,
          });

        if (achievementError) {
          console.error(
            "Achievements loading error:",
            achievementError
          );
          return;
        }

        const {
          data: userAchievementData,
          error: userAchievementError,
        } = await supabase
          .from("user_achievements")
          .select("achievement_id")
          .eq("user_id", userId);

        if (userAchievementError) {
          console.error(
            "User achievements loading error:",
            userAchievementError
          );
          return;
        }

        const allAchievements =
          achievementData ?? [];

        const unlockedAchievementIds =
          new Set(
            (userAchievementData ?? []).map(
              (item) => item.achievement_id
            )
          );

        setAchievements(allAchievements);
        setUnlockedIds(unlockedAchievementIds);

        /*
         * Check which achievements are newly unlocked.
         *
         * We use localStorage so the same achievement
         * does not show again on every dashboard refresh.
         */

        const seenKey =
          `seen_achievements_${userId}`;

        const storedSeen =
          localStorage.getItem(seenKey);

        const seenIds: string[] =
          storedSeen
            ? JSON.parse(storedSeen)
            : [];

        const newUnlocked =
          allAchievements.filter(
            (achievement) =>
              unlockedAchievementIds.has(
                achievement.id
              ) &&
              !seenIds.includes(
                achievement.id
              )
          );

        if (newUnlocked.length > 0) {
          setNewAchievements(newUnlocked);

          const updatedSeenIds = [
            ...seenIds,
            ...newUnlocked.map(
              (achievement) =>
                achievement.id
            ),
          ];

          localStorage.setItem(
            seenKey,
            JSON.stringify(updatedSeenIds)
          );
        }
      } catch (error) {
        console.error(
          "Achievement loading error:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadAchievements();
  }, [userId]);

  function closeNotification() {
    setNewAchievements([]);
  }

  if (loading) {
    return (
      <section className="relative mt-8 overflow-hidden rounded-[2rem] border border-white/[0.07] bg-[#0a0c11]/70 p-6 shadow-xl backdrop-blur-2xl sm:p-7">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-purple-500/[0.06] blur-[100px]" />

        <div className="relative">
          <div className="animate-pulse">
            <div className="flex items-center justify-between">
              <div>
                <div className="h-2.5 w-24 rounded-full bg-white/[0.08]" />
                <div className="mt-3 h-7 w-40 rounded-lg bg-white/[0.07]" />
                <div className="mt-3 h-3 w-64 max-w-full rounded-full bg-white/[0.05]" />
              </div>

              <div className="h-10 w-16 rounded-xl bg-white/[0.06]" />
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="h-32 rounded-2xl bg-white/[0.035]" />
              <div className="h-32 rounded-2xl bg-white/[0.035]" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const unlockedCount =
    achievements.filter(
      (achievement) =>
        unlockedIds.has(achievement.id)
    ).length;

  const progressPercent =
    achievements.length > 0
      ? Math.round(
          (unlockedCount / achievements.length) * 100
        )
      : 0;

  return (
    <>
      {/* ================================= */}
      {/* ACHIEVEMENT UNLOCKED NOTIFICATION */}
      {/* ================================= */}

      {newAchievements.length > 0 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#02040a]/80 px-5 backdrop-blur-xl">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.08] blur-[130px]" />

          <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-cyan-400/15 bg-[#0a0c11]/95 p-7 text-center shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-9">
            <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-purple-500/[0.08] blur-[90px]" />

            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.055] px-3.5 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />

                <span className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-300">
                  Achievement Unlocked
                </span>
              </div>

              <div className="relative mx-auto mt-7 flex h-28 w-28 items-center justify-center rounded-[2rem] border border-purple-400/20 bg-gradient-to-br from-purple-400/[0.10] via-blue-400/[0.06] to-cyan-400/[0.08] text-6xl shadow-2xl">
                <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-gradient-to-br from-cyan-400/[0.08] to-purple-500/[0.08] blur-xl" />

                <span className="relative">
                  {newAchievements[0].icon}
                </span>
              </div>

              <h2 className="mt-6 text-2xl font-black tracking-tight text-white sm:text-3xl">
                {newAchievements[0].name}
              </h2>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-500">
                {newAchievements[0].description}
              </p>

              {newAchievements.length > 1 && (
                <div className="mt-4 inline-flex rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5">
                  <p className="text-[10px] font-bold text-slate-500">
                    +{newAchievements.length - 1} more achievement
                    {newAchievements.length - 1 > 1
                      ? "s"
                      : ""}
                  </p>
                </div>
              )}

              <button
                onClick={closeNotification}
                className="mt-7 w-full rounded-xl bg-white px-6 py-3.5 text-sm font-black text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-50 hover:shadow-lg hover:shadow-cyan-500/10"
              >
                Awesome!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* ACHIEVEMENTS SECTION */}
      {/* ================================= */}

      <section className="relative mt-8 overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#0a0c11]/70 p-6 shadow-2xl shadow-black/15 backdrop-blur-2xl sm:p-7">
        {/* Background glow */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-purple-500/[0.06] blur-[110px]" />

        <div className="pointer-events-none absolute -right-24 bottom-[-120px] h-72 w-72 rounded-full bg-cyan-400/[0.045] blur-[110px]" />

        {/* Top accent */}
        <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-400/25 to-transparent" />

        <div className="relative">
          {/* HEADER */}

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/15 bg-purple-400/[0.07] text-xl shadow-lg shadow-purple-500/[0.05]">
                🏆
              </div>

              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-700">
                  Milestones
                </p>

                <h2 className="mt-1 text-xl font-black tracking-tight text-white sm:text-2xl">
                  Achievements
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Unlock badges by completing quests and reaching milestones.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:justify-end">
              {/* Progress */}

              <div className="hidden w-28 sm:block">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[8px] font-black uppercase tracking-[0.18em] text-slate-700">
                    Progress
                  </span>

                  <span className="text-[9px] font-bold text-purple-300">
                    {progressPercent}%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 via-blue-400 to-cyan-400 transition-all duration-700"
                    style={{
                      width: `${progressPercent}%`,
                    }}
                  />
                </div>
              </div>

              {/* Count */}

              <div className="rounded-xl border border-purple-400/15 bg-purple-400/[0.055] px-4 py-2.5 text-center">
                <p className="text-lg font-black leading-none text-white">
                  {unlockedCount}
                  <span className="mx-0.5 text-purple-300/50">
                    /
                  </span>
                  <span className="text-slate-500">
                    {achievements.length}
                  </span>
                </p>

                <p className="mt-1 text-[8px] font-black uppercase tracking-[0.18em] text-slate-700">
                  Unlocked
                </p>
              </div>
            </div>
          </div>

          {/* MOBILE PROGRESS */}

          <div className="mt-5 sm:hidden">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[8px] font-black uppercase tracking-[0.18em] text-slate-700">
                Achievement Progress
              </span>

              <span className="text-[9px] font-bold text-purple-300">
                {progressPercent}%
              </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 via-blue-400 to-cyan-400 transition-all duration-700"
                style={{
                  width: `${progressPercent}%`,
                }}
              />
            </div>
          </div>

          {/* ACHIEVEMENT GRID */}

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {achievements.map(
              (achievement) => {
                const unlocked =
                  unlockedIds.has(
                    achievement.id
                  );

                return (
                  <div
                    key={achievement.id}
                    className={`group relative overflow-hidden rounded-[1.5rem] border p-5 transition-all duration-300 ${
                      unlocked
                        ? "border-cyan-400/[0.12] bg-gradient-to-br from-white/[0.045] to-cyan-400/[0.025] hover:-translate-y-0.5 hover:border-cyan-400/20 hover:bg-white/[0.055]"
                        : "border-white/[0.055] bg-white/[0.018] opacity-55 hover:opacity-70"
                    }`}
                  >
                    {/* Card glow */}

                    {unlocked && (
                      <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-cyan-400/[0.055] blur-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    )}

                    <div className="relative flex items-start gap-4">
                      {/* ICON */}

                      <div
                        className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-2xl transition-all duration-300 ${
                          unlocked
                            ? "border-cyan-400/15 bg-gradient-to-br from-cyan-400/[0.08] to-purple-400/[0.06] shadow-lg shadow-cyan-500/[0.04] group-hover:scale-105"
                            : "border-white/[0.06] bg-white/[0.025] grayscale"
                        }`}
                      >
                        {unlocked ? (
                          achievement.icon
                        ) : (
                          <span className="text-lg text-slate-600">
                            🔒
                          </span>
                        )}

                        {unlocked && (
                          <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0a0c11] bg-emerald-400 text-[9px] font-black text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.3)]">
                            ✓
                          </span>
                        )}
                      </div>

                      {/* CONTENT */}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className={`font-black tracking-tight ${
                              unlocked
                                ? "text-white"
                                : "text-slate-500"
                            }`}
                          >
                            {achievement.name}
                          </h3>

                          {unlocked && (
                            <span className="rounded-full border border-emerald-400/10 bg-emerald-400/[0.05] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.12em] text-emerald-400">
                              Unlocked
                            </span>
                          )}
                        </div>

                        <p
                          className={`mt-1.5 text-xs leading-6 ${
                            unlocked
                              ? "text-slate-500"
                              : "text-slate-700"
                          }`}
                        >
                          {achievement.description}
                        </p>
                      </div>
                    </div>

                    {/* Locked footer */}

                    {!unlocked && (
                      <div className="relative mt-4 flex items-center gap-2 border-t border-white/[0.045] pt-3">
                        <span className="h-1 w-1 rounded-full bg-slate-700" />

                        <span className="text-[8px] font-black uppercase tracking-[0.18em] text-slate-700">
                          Keep completing quests
                        </span>
                      </div>
                    )}

                    {/* Unlocked footer */}

                    {unlocked && (
                      <div className="relative mt-4 flex items-center gap-2 border-t border-white/[0.05] pt-3">
                        <span className="h-1 w-1 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />

                        <span className="text-[8px] font-black uppercase tracking-[0.18em] text-cyan-300/60">
                          Milestone achieved
                        </span>
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>

          {/* EMPTY STATE */}

          {achievements.length === 0 && (
            <div className="mt-7 rounded-2xl border border-white/[0.06] bg-white/[0.018] p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-xl">
                🏆
              </div>

              <p className="mt-4 text-sm font-semibold text-slate-500">
                No achievements available yet.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}