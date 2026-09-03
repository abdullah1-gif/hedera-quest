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
          .select(
            "id, name, description, icon"
          )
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
          .select(
            "achievement_id"
          )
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
              (item) =>
                item.achievement_id
            )
          );

        setAchievements(
          allAchievements
        );

        setUnlockedIds(
          unlockedAchievementIds
        );

        /*
         * Check which achievements are newly unlocked.
         *
         * We use localStorage so the same achievement
         * does not show again on every dashboard refresh.
         */

        const seenKey =
          `seen_achievements_${userId}`;

        const storedSeen =
          localStorage.getItem(
            seenKey
          );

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
          setNewAchievements(
            newUnlocked
          );

          const updatedSeenIds = [
            ...seenIds,
            ...newUnlocked.map(
              (achievement) =>
                achievement.id
            ),
          ];

          localStorage.setItem(
            seenKey,
            JSON.stringify(
              updatedSeenIds
            )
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
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
        <p className="text-slate-400">
          Loading achievements...
        </p>
      </div>
    );
  }

  const unlockedCount =
    achievements.filter(
      (achievement) =>
        unlockedIds.has(
          achievement.id
        )
    ).length;

  return (
    <>
      {/* ================================= */}
      {/* ACHIEVEMENT UNLOCKED NOTIFICATION */}
      {/* ================================= */}

      {newAchievements.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-white/20 bg-slate-900 p-8 text-center shadow-2xl">

            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
              Achievement Unlocked
            </div>

            <div className="mt-6 text-7xl">
              {newAchievements[0].icon}
            </div>

            <h2 className="mt-5 text-3xl font-bold">
              {newAchievements[0].name}
            </h2>

            <p className="mt-3 leading-7 text-slate-400">
              {newAchievements[0].description}
            </p>

            {newAchievements.length > 1 && (
              <p className="mt-4 text-sm text-slate-500">
                +{newAchievements.length - 1} more achievement
                {newAchievements.length - 1 > 1
                  ? "s"
                  : ""}
              </p>
            )}

            <button
              onClick={closeNotification}
              className="mt-7 w-full rounded-xl bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-200"
            >
              Awesome!
            </button>
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* ACHIEVEMENTS SECTION */}
      {/* ================================= */}

      <section className="mt-8">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              Achievements
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Unlock badges by completing quests
              and reaching milestones.
            </p>
          </div>

          <span className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-300">
            {unlockedCount} /{" "}
            {achievements.length}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {achievements.map(
            (achievement) => {
              const unlocked =
                unlockedIds.has(
                  achievement.id
                );

              return (
                <div
                  key={achievement.id}
                  className={`rounded-2xl border p-5 transition ${
                    unlocked
                      ? "border-white/20 bg-white/10"
                      : "border-white/5 bg-white/[0.03] opacity-50"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl ${
                        unlocked
                          ? "bg-white/10"
                          : "bg-white/5 grayscale"
                      }`}
                    >
                      {unlocked
                        ? achievement.icon
                        : "🔒"}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {achievement.name}
                        </h3>

                        {unlocked && (
                          <span className="text-xs text-slate-400">
                            Unlocked
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm leading-6 text-slate-400">
                        {
                          achievement.description
                        }
                      </p>
                    </div>
                  </div>
                </div>
              );
            }
          )}
        </div>
      </section>
    </>
  );
}