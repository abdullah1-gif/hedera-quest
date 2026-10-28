
"use client";

import { useEffect, useState } from "react";
import { getLevelTitle } from "@/lib/levelTitles";

type TaskQuestProps = {
  questId: string;
  verificationType: string;
  requiredTokenId?: string | null;
  allowAnyCollection?: boolean;
  projectName?: string;
  projectLogoUrl?: string | null;
  projectAccentColor?: string;
};

const taskData = {
  nft: {
    icon: "🖼️",
    title: "Hold a Hedera NFT",
    description:
      "Hold at least one NFT from the required Hedera collection in your connected wallet to complete this quest.",
    button: "Open Hedera NFTs",
    url: "https://hashscan.io/mainnet/tokens/nfts",
  },
  explorer: {
    icon: "🔎",
    title: "Hedera Explorer",
    description:
      "Explore the Hedera Mainnet using HashScan and discover accounts, transactions, tokens, and network activity.",
    button: "Open Hedera Explorer",
    url: "https://hashscan.io/mainnet/tokens",
  },
  defi: {
    icon: "💱",
    title: "Hedera DeFi Beginner",
    description:
      "Explore decentralized finance on Hedera and learn how token swaps and liquidity work.",
    button: "Explore Hedera DeFi",
    url: "https://www.saucerswap.finance/",
  },
};

type TaskType = keyof typeof taskData;

export default function TaskQuest({
  questId,
  verificationType,
  requiredTokenId,
  allowAnyCollection = false,
  projectName = "Pengu Rebels",
  projectLogoUrl,
  projectAccentColor = "#63a8ff",
}: TaskQuestProps) {
  const accent = /^#[0-9a-fA-F]{6}$/.test(projectAccentColor)
    ? projectAccentColor
    : "#63a8ff";

  const accentSoft = `${accent}18`;
  const accentBorder = `${accent}55`;

  const [opened, setOpened] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [collectionName, setCollectionName] = useState("");
  const [nftBalance, setNftBalance] = useState<number | null>(null);
  const [levelUp, setLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [xpEarned, setXpEarned] = useState<number | null>(null);

  useEffect(() => {
    async function checkQuestStatus() {
      const walletAddress = localStorage.getItem("hedera_wallet_address");
      if (!walletAddress || !questId) return;

      try {
        const response = await fetch("/api/quest-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ walletAddress, questId }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          console.error("Quest status check failed:", data.message);
          return;
        }

        if (data.completed) {
          setCompleted(true);

          if (
            data.completion?.xp_earned !== undefined &&
            data.completion?.xp_earned !== null
          ) {
            setXpEarned(Number(data.completion.xp_earned));
          }

          setMessage("You have already completed this quest.");
        }
      } catch (error) {
        console.error("Quest status check error:", error);
      }
    }

    checkQuestStatus();
  }, [questId]);

  const task = taskData[verificationType as TaskType];

  async function verifyNFT() {
    const walletAddress = localStorage.getItem("hedera_wallet_address");

    if (!walletAddress) {
      setMessage("Please connect your HashPack wallet first.");
      return;
    }

    if (!requiredTokenId && !allowAnyCollection) {
      setMessage(
        "This NFT quest does not have a required collection configured."
      );
      return;
    }

    setVerifying(true);
    setMessage("");
    setVerified(false);
    setNftBalance(null);

    try {
      const response = await fetch("/api/verify-nft-quest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress, questId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "NFT ownership verification failed.");
        return;
      }

      setCollectionName(data.collectionName || "NFT Collection");
      setNftBalance(Number(data.nftBalance) || 0);

      if (!data.eligible) {
        setVerified(false);
        setMessage(
          data.message ||
            "You do not hold an NFT from the required collection."
        );
        return;
      }

      setVerified(true);
      setMessage(
        `NFT ownership verified! You hold ${data.nftBalance} NFT${
          Number(data.nftBalance) === 1 ? "" : "s"
        } from ${data.collectionName || "the required collection"}.`
      );
    } catch (error) {
      console.error("NFT holder verification error:", error);
      setMessage(
        "Unable to verify NFT ownership right now. Please try again."
      );
    } finally {
      setVerifying(false);
    }
  }

  async function completeQuest() {
    setCompleting(true);
    setMessage("");

    try {
      const walletAddress = localStorage.getItem("hedera_wallet_address");

      if (!walletAddress) {
        setMessage("Please connect your HashPack wallet first.");
        return;
      }

      if (verificationType === "nft" && !verified) {
        setMessage("Please verify that you hold the required NFT first.");
        return;
      }

      const response = await fetch("/api/complete-quest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress, questId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Quest completion failed.");
        return;
      }

      setCompleted(true);
      setXpEarned(Number(data.xp_earned) || 0);

      if (data.level_up) {
        setLevelUp(true);
        setPreviousLevel(Number(data.previous_level));
        setNewLevel(Number(data.new_level));
      }

      setMessage(
        data.message || `Quest completed successfully! +${data.xp_earned} XP 🎉`
      );
    } catch (error) {
      console.error("Quest completion error:", error);
      setMessage("Something went wrong while completing the quest.");
    } finally {
      setCompleting(false);
    }
  }

  function handleOpenTask() {
    setOpened(true);
    setMessage(
      verificationType === "nft"
        ? "HashScan Mainnet opened. Find the required collection there, then return here."
        : "Explore the page, then return here."
    );
  }

  const projectHeader = (
    <div className="mb-6 flex items-center gap-3">
      {projectLogoUrl ? (
        <img
          src={projectLogoUrl}
          alt={`${projectName} logo`}
          className="h-12 w-12 rounded-xl border bg-black/20 object-contain p-1"
          style={{ borderColor: accentBorder }}
        />
      ) : (
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl border text-xl"
          style={{
            borderColor: accentBorder,
            backgroundColor: accentSoft,
          }}
        >
          {task?.icon || "✦"}
        </div>
      )}

      <div className="min-w-0">
        <p
          className="text-[10px] font-black uppercase tracking-[0.22em]"
          style={{ color: accent }}
        >
          PROJECT QUEST
        </p>
        <p className="mt-1 truncate text-lg font-black text-white">
          {projectName}
        </p>
      </div>
    </div>
  );

  if (!task) {
    return (
      <div className="relative mt-8 overflow-hidden rounded border border-white/10 bg-[#10131c] p-6 sm:p-8">
        {projectHeader}
        <p className="text-sm text-[#8e929e]">
          This quest type is not configured yet.
        </p>
      </div>
    );
  }

  if (completed) {
    return (
      <div
        className="relative mt-8 overflow-hidden rounded border bg-[#10131c] p-6 text-center sm:p-9"
        style={{ borderColor: `${accent}35` }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-[100px]"
          style={{ backgroundColor: `${accent}14` }}
        />

        <div className="relative">
          {projectHeader}

          {levelUp && newLevel ? (
            <div className="border border-yellow-400/20 bg-yellow-400/[0.04] p-6 sm:p-8">
              <div className="text-5xl sm:text-6xl">🏆</div>
              <p className="mt-5 text-xs font-black uppercase tracking-[0.3em] text-yellow-400">
                Level Up!
              </p>

              {previousLevel !== null && (
                <p className="mt-3 text-sm font-semibold text-[#8e929e]">
                  Level {previousLevel} → Level {newLevel}
                </p>
              )}

              <h3 className="mt-2 text-3xl font-black text-white sm:text-4xl">
                {getLevelTitle(newLevel)}
              </h3>

              {xpEarned !== null && (
                <div
                  className="mt-6 inline-flex border px-5 py-2.5"
                  style={{
                    borderColor: accentBorder,
                    backgroundColor: accentSoft,
                  }}
                >
                  <span className="font-black" style={{ color: accent }}>
                    +{xpEarned} XP
                  </span>
                </div>
              )}

              <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-[#8e929e]">
                Keep completing quests and rise through the ranks!
              </p>
            </div>
          ) : (
            <>
              <div
                className="mx-auto flex h-20 w-20 items-center justify-center border text-5xl"
                style={{
                  borderColor: accentBorder,
                  backgroundColor: accentSoft,
                }}
              >
                🎉
              </div>

              <p
                className="mt-6 text-xs font-black uppercase tracking-[0.28em]"
                style={{ color: accent }}
              >
                Mission Complete
              </p>

              <h2 className="mt-3 text-3xl font-black text-white">
                Quest Complete!
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#8e929e]">
                {message}
              </p>

              {xpEarned !== null && (
                <div
                  className="mt-6 inline-flex border px-5 py-2.5"
                  style={{
                    borderColor: accentBorder,
                    backgroundColor: accentSoft,
                  }}
                >
                  <span className="font-black" style={{ color: accent }}>
                    +{xpEarned} XP earned
                  </span>
                </div>
              )}
            </>
          )}

          {levelUp && (
            <p className="mt-5 text-sm text-[#8e929e]">
              Quest completed successfully!
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative mt-8 overflow-hidden rounded border bg-[#10131c]/95 shadow-2xl shadow-black/20"
      style={{ borderColor: `${accent}35` }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -right-24 -top-24 h-64 w-64 rounded-full blur-[100px]"
          style={{ backgroundColor: `${accent}12` }}
        />
        <div
          className="absolute -bottom-28 -left-20 h-64 w-64 rounded-full blur-[100px]"
          style={{ backgroundColor: `${accent}09` }}
        />
      </div>

      <div className="relative p-5 sm:p-8">
        {projectHeader}

        <div
          className="flex h-14 w-14 items-center justify-center border text-3xl"
          style={{
            borderColor: accentBorder,
            backgroundColor: accentSoft,
          }}
        >
          {task.icon}
        </div>

        <p
          className="mt-6 text-[10px] font-black uppercase tracking-[0.25em]"
          style={{ color: accent }}
        >
          Special Mission
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
          {task.title}
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#8e929e]">
          {task.description}
        </p>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <div className="border border-white/[0.08] bg-white/[0.02] p-4">
            <p
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: accent }}
            >
              Step 01
            </p>
            <p className="mt-2 text-sm font-semibold text-white">
              Connect your HashPack wallet
            </p>
          </div>

          <div className="border border-white/[0.08] bg-white/[0.02] p-4">
            <p
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: accent }}
            >
              Step 02
            </p>
            <p className="mt-2 text-sm font-semibold text-white">
              {verificationType === "nft"
                ? "Find the required NFT collection on HashScan"
                : "Explore the Hedera ecosystem"}
            </p>
          </div>
        </div>

        {verificationType === "nft" && (
          <div className="mt-3 border border-white/[0.08] bg-white/[0.02] p-5">
            <p
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: accent }}
            >
              Step 03 · Verify ownership
            </p>

            <p className="mt-2 text-sm leading-6 text-[#8e929e]">
              This quest requires at least one NFT from the configured
              collection.
            </p>

            {requiredTokenId ? (
              <div
                className="mt-4 border p-4"
                style={{
                  borderColor: accentBorder,
                  backgroundColor: accentSoft,
                }}
              >
                <p
                  className="text-[10px] font-black uppercase tracking-[0.18em]"
                  style={{ color: accent }}
                >
                  Required collection
                </p>
                <p className="mt-2 break-all font-mono text-sm text-white">
                  {requiredTokenId}
                </p>
              </div>
            ) : allowAnyCollection ? (
              <div
                className="mt-4 border p-4 text-sm text-white"
                style={{
                  borderColor: accentBorder,
                  backgroundColor: accentSoft,
                }}
              >
                Any Hedera NFT collection is accepted for this quest.
              </div>
            ) : (
              <div className="mt-4 border border-red-400/20 bg-red-400/[0.04] p-4 text-sm text-red-300">
                This quest has no NFT collection configured yet.
              </div>
            )}

            <button
              type="button"
              onClick={verifyNFT}
              disabled={
                verifying || (!requiredTokenId && !allowAnyCollection)
              }
              className="mt-4 w-full px-5 py-3.5 text-sm font-black text-[#090b10] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              style={{ backgroundColor: accent }}
            >
              {verifying ? "Checking Ownership..." : "Verify NFT Ownership"}
            </button>

            {verified && (
              <div className="mt-4 border border-emerald-400/20 bg-emerald-400/[0.04] p-4">
                <p className="text-sm font-bold text-emerald-300">
                  ✓ NFT Holder Verified
                </p>
                <p className="mt-1 text-sm text-[#8e929e]">
                  {collectionName}
                </p>
                {nftBalance !== null && (
                  <p className="mt-1 text-xs text-[#8e929e]">
                    NFTs held: {nftBalance}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {verificationType !== "nft" && (
          <div className="mt-3 border border-white/[0.08] bg-white/[0.02] p-4">
            <p
              className="text-[10px] font-black uppercase tracking-[0.2em]"
              style={{ color: accent }}
            >
              Step 03
            </p>
            <p className="mt-2 text-sm font-semibold text-white">
              Complete the exploration task
            </p>
          </div>
        )}

        <a
          href={task.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOpenTask}
          className="mt-6 block w-full px-6 py-4 text-center text-sm font-black text-[#090b10] transition hover:brightness-110 active:scale-[0.99]"
          style={{ backgroundColor: accent }}
        >
          {task.button} <span aria-hidden="true">↗</span>
        </a>

        {verificationType === "nft" && verified && (
          <button
            type="button"
            onClick={completeQuest}
            disabled={completing}
            className="mt-3 w-full border border-emerald-400/25 bg-emerald-400/[0.06] px-6 py-4 text-sm font-black text-emerald-300 transition hover:bg-emerald-400/[0.12] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {completing
              ? "Completing Quest..."
              : "Complete Quest & Claim XP"}
          </button>
        )}

        {verificationType !== "nft" && opened && (
          <button
            type="button"
            onClick={completeQuest}
            disabled={completing}
            className="mt-3 w-full border border-white/15 bg-white/[0.04] px-6 py-4 text-sm font-black text-white transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {completing ? "Completing Quest..." : "Complete Quest"}
          </button>
        )}

        {message && (
          <div
            className={`mt-5 border p-4 ${
              message.toLowerCase().includes("failed") ||
              message.toLowerCase().includes("unable") ||
              message.toLowerCase().includes("don't hold") ||
              message.toLowerCase().includes("please connect") ||
              message.toLowerCase().includes("does not have")
                ? "border-red-400/20 bg-red-400/[0.04]"
                : "border-white/[0.08] bg-white/[0.025]"
            }`}
          >
            <p className="text-sm leading-6 text-[#c5c9d3]">{message}</p>
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#606674]">
          <span
            className="h-1.5 w-1.5"
            style={{ backgroundColor: accent }}
          />
          {projectName} · Built on Hedera
        </div>
      </div>
    </div>
  );
}