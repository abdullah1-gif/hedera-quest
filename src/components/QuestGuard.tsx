"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type QuestGuardProps = {
  questId: string;
  children: React.ReactNode;
};

function getCurrentCompletionPeriod(questType: string) {
  const now = new Date();

  if (questType === "daily") {
    return `daily:${now.toISOString().slice(0, 10)}`;
  }

  if (questType === "weekly") {
    const date = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
      )
    );

    const day = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - day);

    const yearStart = new Date(
      Date.UTC(date.getUTCFullYear(), 0, 1)
    );

    const weekNumber = Math.ceil(
      ((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
    );

    return `weekly:${date.getUTCFullYear()}-W${String(
      weekNumber
    ).padStart(2, "0")}`;
  }

  return "permanent";
}

export default function QuestGuard({
  questId,
  children,
}: QuestGuardProps) {
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    async function checkCompletion() {
      try {
        const walletAddress = localStorage.getItem(
          "hedera_wallet_address"
        );

        if (!walletAddress) {
          setLoading(false);
          return;
        }

        const { data: user, error: userError } = await supabase
          .from("users")
          .select("id")
          .eq("wallet_address", walletAddress)
          .single();

        if (userError || !user) {
          setLoading(false);
          return;
        }

        const { data: quest, error: questError } = await supabase
          .from("quests")
          .select("quest_type")
          .eq("id", questId)
          .single();

        if (questError || !quest) {
          setLoading(false);
          return;
        }

        const completionPeriod = getCurrentCompletionPeriod(
          quest.quest_type
        );

        const { data: completion, error: completionError } =
          await supabase
            .from("quest_completions")
            .select("id")
            .eq("user_id", user.id)
            .eq("quest_id", questId)
            .eq("completion_period", completionPeriod)
            .maybeSingle();

        if (completionError) {
          console.error(
            "Quest completion check error:",
            completionError
          );
        }

        setCompleted(!!completion);
      } catch (error) {
        console.error("Quest guard error:", error);
      } finally {
        setLoading(false);
      }
    }

    checkCompletion();
  }, [questId]);

  if (loading) {
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-8 text-center">
        <p className="text-slate-400">
          Checking quest status...
        </p>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="mt-8 rounded-2xl border border-green-500/20 bg-green-500/5 p-8 text-center">
        <div className="text-5xl">✅</div>

        <h2 className="mt-5 text-2xl font-bold">
          Quest Already Completed
        </h2>

        <p className="mt-3 text-slate-400">
          You have already completed this quest for the current period.
        </p>

        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-200"
        >
          Back to Quests
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}