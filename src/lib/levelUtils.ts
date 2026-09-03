export const LEVEL_THRESHOLDS = [
  { level: 1, xp: 0 },
  { level: 2, xp: 100 },
  { level: 3, xp: 250 },
  { level: 4, xp: 500 },
  { level: 5, xp: 850 },
  { level: 6, xp: 1300 },
  { level: 7, xp: 1850 },
  { level: 8, xp: 2500 },
  { level: 9, xp: 3250 },
  { level: 10, xp: 4100 },
];

export function getLevelFromXP(xp: number) {
  return (
    LEVEL_THRESHOLDS.findLast(
      (threshold) => xp >= threshold.xp
    ) ?? LEVEL_THRESHOLDS[0]
  );
}

export function getLevelProgress(xp: number) {
  const currentLevel = getLevelFromXP(xp);

  const nextLevel =
    LEVEL_THRESHOLDS.find(
      (threshold) =>
        threshold.level === currentLevel.level + 1
    );

  if (!nextLevel) {
    return {
      currentLevel,
      nextLevel: null,
      progress: 100,
      xpIntoLevel: 0,
      xpNeededForLevel: 0,
      xpRemaining: 0,
    };
  }

  const xpIntoLevel = xp - currentLevel.xp;
  const xpNeededForLevel =
    nextLevel.xp - currentLevel.xp;

  const progress = Math.min(
    (xpIntoLevel / xpNeededForLevel) * 100,
    100
  );

  const xpRemaining = Math.max(
    nextLevel.xp - xp,
    0
  );

  return {
    currentLevel,
    nextLevel,
    progress,
    xpIntoLevel,
    xpNeededForLevel,
    xpRemaining,
  };
}