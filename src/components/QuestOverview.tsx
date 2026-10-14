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

export default function QuestOverview({ quests }: QuestOverviewProps) {
  const stats = useMemo(() => {
    const getCount = (category: string) =>
      quests.filter(
        (quest) => quest.category.toLowerCase() === category.toLowerCase(),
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
    { label: "Total Quests", value: stats.total, icon: "⚔️", accent: "text-[#63a8ff]", glow: "bg-[#63a8ff]/10" },
    { label: "Exploration", value: stats.exploration, icon: "🌐", accent: "text-sky-300", glow: "bg-sky-400/10" },
    { label: "DeFi", value: stats.defi, icon: "💰", accent: "text-emerald-300", glow: "bg-emerald-400/10" },
    { label: "NFT", value: stats.nft, icon: "🎨", accent: "text-violet-300", glow: "bg-violet-400/10" },
    { label: "Transaction", value: stats.transaction, icon: "⚡", accent: "text-amber-300", glow: "bg-amber-400/10" },
  ];

  return (
    <section aria-label="Quest overview" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.label}
          className="group relative overflow-hidden rounded-md border border-white/[0.08] bg-[#10131c] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#63a8ff]/30 hover:bg-[#131824] sm:p-5"
        >
          <div className={`pointer-events-none absolute -right-7 -top-7 h-20 w-20 rounded-full blur-2xl ${item.glow}`} />
          <div className="relative flex items-center justify-between gap-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-md border border-white/[0.06] bg-white/[0.03] text-xl ${item.accent}`} aria-hidden="true">
              {item.icon}
            </span>
            <span className="text-2xl font-bold tabular-nums tracking-tight text-white sm:text-3xl">
              {item.value}
            </span>
          </div>
          <p className="relative mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#8e929e] sm:text-sm sm:tracking-[0.08em]">
            {item.label}
          </p>
          <div className="relative mt-4 h-px w-full bg-white/[0.06]">
            <div className={`h-px w-1/3 ${item.accent.replace("text-", "bg-")} opacity-70 transition-all duration-300 group-hover:w-2/3`} />
          </div>
        </div>
      ))}
    </section>
  );
}