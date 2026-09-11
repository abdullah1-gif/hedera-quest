"use client";

import { useState } from "react";
import { getLevelTitle } from "@/lib/levelTitles";

type TaskQuestProps = {
  questId: string;
  verificationType: string;
};

const taskData = {
  nft: {
    icon: "🖼️",
    title: "Explore Hedera NFTs",
    description:
      "Explore an NFT on the Hedera Mainnet, find its Token ID, and verify it here.",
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

export default function TaskQuest({
  questId,
  verificationType,
}: TaskQuestProps) {
  const [opened, setOpened] = useState(false);
  const [tokenId, setTokenId] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [levelUp, setLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);
  const [previousLevel, setPreviousLevel] =
    useState<number | null>(null);
  const [xpEarned, setXpEarned] =
    useState<number | null>(null);

  const task =
    taskData[
      verificationType as keyof typeof taskData
    ];

  if (!task) {
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">
        <p className="text-slate-400">
          This quest type is not configured yet.
        </p>
      </div>
    );
  }

  async function verifyNFT() {
    if (!tokenId.trim()) {
      setMessage("Please enter an NFT Token ID.");
      return;
    }

    setVerifying(true);
    setMessage("");

    try {
      const response = await fetch(
        "/api/verify-nft-quest",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tokenId: tokenId.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message || "NFT verification failed."
        );
        return;
      }

      setVerified(true);

      setMessage(
        `NFT verified successfully: ${
          data.name || data.tokenId
        }`
      );
    } catch (error) {
      console.error(
        "NFT verification error:",
        error
      );

      setMessage(
        "Unable to verify the NFT right now."
      );
    } finally {
      setVerifying(false);
    }
  }

  async function completeQuest() {
    setCompleting(true);
    setMessage("");

    try {
      const walletAddress =
        localStorage.getItem(
          "hedera_wallet_address"
        );

      if (!walletAddress) {
        setMessage(
          "Please connect your HashPack wallet first."
        );
        return;
      }

      /*
       * NFT quests must include the Token ID
       * that was verified.
       */

      if (
        verificationType === "nft" &&
        !tokenId.trim()
      ) {
        setMessage(
          "Please verify an NFT Token ID first."
        );
        return;
      }

      const response = await fetch(
        "/api/complete-quest",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            questId,

            /*
             * Send NFT Token ID to the server.
             * The server will verify it again.
             */

            tokenId:
              verificationType === "nft"
                ? tokenId.trim()
                : undefined,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message ||
            "Quest completion failed."
        );
        return;
      }

      setCompleted(true);

      setXpEarned(data.xp_earned);

      if (data.level_up) {
        setLevelUp(true);
        setPreviousLevel(
          data.previous_level
        );
        setNewLevel(data.new_level);
      }

      setMessage(
        data.message ||
          `Quest completed successfully! +${data.xp_earned} XP 🎉`
      );
    } catch (error) {
      console.error(
        "Quest completion error:",
        error
      );

      setMessage(
        "Something went wrong while completing the quest."
      );
    } finally {
      setCompleting(false);
    }
  }

  function handleOpenTask() {
    setOpened(true);

    setMessage(
      verificationType === "nft"
        ? "HashScan Mainnet opened. Find an NFT Token ID, then return here."
        : "Explore the page, then return here."
    );
  }

  if (completed) {
    return (
      <div className="mt-8 rounded-2xl border border-green-500/30 bg-green-500/10 p-8 text-center">
        {levelUp && newLevel && (
          <div className="mb-8 animate-[fadeIn_0.5s_ease-out] overflow-hidden rounded-3xl border border-yellow-400/30 bg-gradient-to-br from-yellow-400/10 via-white/5 to-transparent p-8 shadow-2xl">
            <div className="animate-[bounce_1s_ease-in-out_2] text-6xl">
              🏆
            </div>

            <p className="mt-5 text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">
              Level Up!
            </p>

            {previousLevel && (
              <p className="mt-3 text-lg font-semibold text-slate-400">
                Level {previousLevel} → Level{" "}
                {newLevel}
              </p>
            )}

            <h3 className="mt-2 text-4xl font-black">
              {getLevelTitle(newLevel)}
            </h3>

            {xpEarned !== null && (
              <div className="mt-6 inline-flex rounded-full border border-green-500/20 bg-green-500/10 px-5 py-2.5">
                <span className="font-bold text-green-400">
                  +{xpEarned} XP
                </span>
              </div>
            )}

            <p className="mx-auto mt-5 max-w-md text-sm text-slate-400">
              Keep completing quests and rise
              through the Pengu ranks!
            </p>
          </div>
        )}

        {!levelUp && (
          <>
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-400/20 bg-blue-500/10 text-5xl shadow-[0_0_40px_rgba(59,130,246,0.15)]">
                🎉
              </div>
            </div>

            <h2 className="mt-5 text-3xl font-bold">
              Quest Complete!
            </h2>

            <p className="mt-3 text-green-400">
              {message}
            </p>
          </>
        )}

        {levelUp && (
          <p className="text-green-400">
            Quest completed successfully!
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/10 text-3xl">
        {task.icon}
      </div>

      <h2 className="mt-5 text-2xl font-bold">
        {task.title}
      </h2>

      <p className="mt-3 leading-7 text-slate-400">
        {task.description}
      </p>

      <div className="mt-6 space-y-3">
        {/* STEP 1 */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-slate-500">
            STEP 1
          </p>

          <p className="mt-1 font-medium">
            Connect your HashPack wallet
          </p>
        </div>

        {/* STEP 2 */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-slate-500">
            STEP 2
          </p>

          <p className="mt-1 font-medium">
            {verificationType === "nft"
              ? "Explore Hedera NFTs on HashScan Mainnet"
              : "Explore the Hedera ecosystem"}
          </p>
        </div>

        {/* NFT VERIFICATION */}
        {verificationType === "nft" && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs text-slate-500">
              STEP 3
            </p>

            <p className="mt-1 font-medium">
              Find an NFT Token ID
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Open HashScan Mainnet, find any NFT
              on Hedera, copy its Token ID, and
              paste it below.
            </p>

            <input
              type="text"
              value={tokenId}
              onChange={(event) =>
                setTokenId(event.target.value)
              }
              placeholder="Example: 0.0.123456"
              className="mt-4 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-white/30"
            />

            <button
              type="button"
              onClick={verifyNFT}
              disabled={verifying}
              className="mt-3 w-full rounded-xl bg-white px-5 py-3 font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifying
                ? "Verifying..."
                : "Verify NFT"}
            </button>
          </div>
        )}

        {/* OTHER TASKS */}
        {verificationType !== "nft" && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-slate-500">
              STEP 3
            </p>

            <p className="mt-1 font-medium">
              Complete the exploration task
            </p>
          </div>
        )}
      </div>

      {/* OPEN TASK BUTTON */}
      <a
        href={task.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleOpenTask}
        className="mt-6 block w-full rounded-xl bg-white px-6 py-4 text-center font-semibold text-slate-950 transition hover:bg-slate-200 active:scale-[0.99]"
      >
        {task.button}
      </a>

      {/* NFT COMPLETE */}
      {verificationType === "nft" &&
        verified && (
          <button
            type="button"
            onClick={completeQuest}
            disabled={completing}
            className="mt-3 w-full rounded-xl border border-green-500/30 bg-green-500/10 px-6 py-4 font-semibold text-green-400 transition hover:bg-green-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {completing
              ? "Completing Quest..."
              : "Complete Quest & Claim XP"}
          </button>
        )}

      {/* EXPLORER / DEFI COMPLETE */}
      {verificationType !== "nft" &&
        opened && (
          <button
            type="button"
            onClick={completeQuest}
            disabled={completing}
            className="mt-3 w-full rounded-xl border border-white/20 bg-white/10 px-6 py-4 font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {completing
              ? "Completing Quest..."
              : "Complete Quest"}
          </button>
        )}

      {/* MESSAGE */}
      {message && (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm text-slate-300">
            {message}
          </p>
        </div>
      )}
    </div>
  );
}