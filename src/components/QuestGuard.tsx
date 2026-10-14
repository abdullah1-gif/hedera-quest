"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type QuestGuardProps = {
  questId: string;
  children: React.ReactNode;
};

export default function QuestGuard({
  questId,
  children,
}: QuestGuardProps) {
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function checkCompletion() {
      if (cancelled) return;

      setLoading(true);

      try {
        const walletAddress = localStorage.getItem(
          "hedera_wallet_address"
        );

        // A wallet is required to check quest completion.
        if (!walletAddress) {
          if (!cancelled) {
            setCompleted(false);
            setLoading(false);
          }
          return;
        }

        console.log("QuestGuard checking:", {
          questId,
          walletAddress,
        });

        // The server checks completion using supabaseAdmin.
        const response = await fetch("/api/quest-status", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ walletAddress, questId }),
          cache: "no-store",
        });

        const data = await response.json();
        console.log("QuestGuard status:", data);

        if (!response.ok) {
          console.error("QuestGuard API error:", data);
          if (!cancelled) setCompleted(false);
          return;
        }

        if (!cancelled) {
          setCompleted(Boolean(data.completed));
        }
      } catch (error) {
        console.error("QuestGuard error:", error);
        if (!cancelled) setCompleted(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    checkCompletion();

    // Re-check when the user returns to this browser tab.
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        checkCompletion();
      }
    }

    // Re-check when the browser window gets focus.
    window.addEventListener("focus", checkCompletion);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
      window.removeEventListener("focus", checkCompletion);
    };
  }, [questId]);

  if (loading) {
    return (
      <section
        aria-live="polite"
        className="mx-auto mt-8 w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#10131c] p-8 text-center shadow-[0_0_40px_rgba(99,168,255,0.04)] sm:p-10"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#63a8ff]/20 bg-[#63a8ff]/10">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#63a8ff]/25 border-t-[#63a8ff]" />
        </div>
        <h2 className="mt-5 text-lg font-bold text-white">
          Checking quest status
        </h2>
        <p className="mt-2 text-sm text-[#8e929e]">
          Please wait while we check your progress.
        </p>
      </section>
    );
  }

  if (completed) {
    return (
      <section className="mx-auto mt-8 w-full max-w-3xl overflow-hidden rounded-2xl border border-emerald-400/20 bg-[#10131c] p-8 text-center shadow-[0_0_40px_rgba(16,185,129,0.05)] sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-3xl">
          <span aria-hidden="true">✓</span>
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">
          Quest complete
        </p>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Quest Already Completed
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#8e929e] sm:text-base">
          You have already completed this quest for the current period.
        </p>

        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg border border-[#63a8ff]/30 bg-[#63a8ff] px-6 py-3 text-sm font-bold text-[#080b12] transition hover:bg-[#8abfff] focus:outline-none focus:ring-2 focus:ring-[#63a8ff] focus:ring-offset-2 focus:ring-offset-[#10131c]"
        >
          <span>Back to Quests</span>
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    );
  }

  return <>{children}</>;
}