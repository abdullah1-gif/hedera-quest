"use client";

import { useMemo } from "react";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  xp_reward: number;
};

type QuestOverviewProps = {
  quests: Quest[];
};

export default function QuestOverview({
  quests,
}: QuestOverviewProps) {
  const stats = useMemo(() => {
    const getCount = (category: string) =>
      quests.filter(
        (quest) =>
          quest.category.toLowerCase() ===
          category.toLowerCase()
      ).length;

    return {
      total: quests.length,
      exploration: getCount("exploration"),
      defi: getCount("defi"),
      nft: getCount("nft"),
      transaction: getCount("transaction"),
    };
  }, [quests]);

  const items = [
    {
      label: "Total Quests",
      value: stats.total,
      icon: "⚔️",
    },
    {
      label: "Exploration",
      value: stats.exploration,
      icon: "🌐",
    },
    {
      label: "DeFi",
      value: stats.defi,
      icon: "💰",
    },
    {
      label: "NFT",
      value: stats.nft,
      icon: "🎨",
    },
    {
      label: "Transaction",
      value: stats.transaction,
      icon: "⚡",
    },
  ];

  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:bg-white/10"
        >
          <div className="flex items-center justify-between">
            <span className="text-2xl">
              {item.icon}
            </span>

            <span className="text-2xl font-bold">
              {item.value}
            </span>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
}