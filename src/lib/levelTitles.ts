export const LEVEL_TITLES = {
  1: "Rookie Pengu",
  2: "Ice Walker",
  3: "Pengu Scout",
  4: "Frost Runner",
  5: "Pengu Rebel",
  6: "Rebel Raider",
  7: "Frost Guardian",
  8: "Rebel Captain",
  9: "Pengu Commander",
  10: "Pengu Legend",
} as const;

export function getLevelTitle(level: number) {
  return (
    LEVEL_TITLES[level as keyof typeof LEVEL_TITLES] ??
    "Rookie Pengu"
  );
}