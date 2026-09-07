"use client";

import { useState } from "react";
import { appKit } from "@/lib/reown";
import { getLevelTitle } from "@/lib/levelTitles";
import {
  TransferTransaction,
  Hbar,
  AccountId,
  TransactionId,
} from "@hiero-ledger/sdk";

import {
  transactionToBase64String,
} from "@hashgraph/hedera-wallet-connect";

type TransactionQuestProps = {
  questId: string;
};

export default function TransactionQuest({
  questId,
}: TransactionQuestProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [levelUp, setLevelUp] = useState(false);
  const [newLevel, setNewLevel] =
    useState<number | null>(null);
  const [previousLevel, setPreviousLevel] =
    useState<number | null>(null);
  const [xpEarned, setXpEarned] =
    useState<number | null>(null);

  async function completeTransaction() {
    setLoading(true);
    setMessage("");
    setLevelUp(false);
    setNewLevel(null);
    setPreviousLevel(null);
    setXpEarned(null);

    try {
      /*
       * 1. Get connected wallet provider
       */

      const provider =
        appKit.getWalletProvider() as any;

      console.log(
        "========== HEDERA WALLET DEBUG =========="
      );
      console.log("Provider:", provider);
      console.log(
        "Session:",
        provider?.session
      );
      console.log(
        "Native transaction method:",
        typeof provider?.hedera_signAndExecuteTransaction
      );
      console.log(
        "=========================================="
      );

      if (!provider) {
        setMessage(
          "Wallet provider not available. Please reconnect HashPack."
        );
        return;
      }

      if (!provider.session) {
        setMessage(
          "Native Hedera session not found. Please reconnect using WalletConnect."
        );
        return;
      }

      if (
        typeof provider.hedera_signAndExecuteTransaction !==
        "function"
      ) {
        setMessage(
          "Native Hedera transaction provider is not available."
        );
        return;
      }

      /*
       * 2. Get wallet address
       */

      const walletAddress =
        localStorage.getItem(
          "hedera_wallet_address"
        );

      if (!walletAddress) {
        setMessage(
          "Wallet address not found. Please reconnect HashPack."
        );
        return;
      }

      /*
       * 3. Convert wallet address to Hedera AccountId
       */

      const senderAccountId =
        AccountId.fromString(walletAddress);

      /*
       * Quest receiver
       */

      const receiverAccountId =
        "0.0.10297065";

      console.log(
        "Quest receiver:",
        receiverAccountId
      );

      /*
       * 4. Create transaction
       *
       * Exactly 0.01 HBAR
       */

      const transaction =
        new TransferTransaction()
          .addHbarTransfer(
            senderAccountId,
            new Hbar(-0.01)
          )
          .addHbarTransfer(
            receiverAccountId,
            new Hbar(0.01)
          )
          .setTransactionMemo(
            `Hedera Quest: ${questId}`
          )
          .setTransactionId(
            TransactionId.generate(
              senderAccountId
            )
          );

      setMessage(
        "Please confirm the 0.01 HBAR transaction in HashPack..."
      );

      /*
       * 5. Ask HashPack to sign and execute
       */

      const result =
        await provider.hedera_signAndExecuteTransaction(
          {
            signerAccountId: `hedera:testnet:${senderAccountId.toString()}`,

            transactionList:
              transactionToBase64String(
                transaction
              ),
          }
        );

      console.log(
        "Hedera transaction result:",
        result
      );

      /*
       * 6. Get transaction ID
       */

      const transactionId =
        result?.transactionId;

      if (!transactionId) {
        setMessage(
          "Transaction was submitted but no transaction ID was returned."
        );
        return;
      }

      console.log(
        "========== QUEST DEBUG =========="
      );
      console.log(
        "questId:",
        questId
      );
      console.log(
        "walletAddress:",
        senderAccountId.toString()
      );
      console.log(
        "transactionId:",
        transactionId
      );
      console.log(
        "================================="
      );

      /*
       * 7. VERIFY TRANSACTION
       *
       * We do NOT give XP yet.
       */

      setMessage(
        "Transaction submitted. Verifying it on Hedera Testnet..."
      );

      const verifyResponse =
        await fetch(
          "/api/verify-transaction",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              walletAddress:
                senderAccountId.toString(),

              transactionId:
                transactionId.toString(),
            }),
          }
        );

      const verifyData =
        await verifyResponse.json();

      console.log(
        "Transaction verification:",
        verifyData
      );

      /*
       * Verification failed
       */

      if (
        !verifyResponse.ok ||
        !verifyData.success
      ) {
        setMessage(
          verifyData.message ||
            "Transaction verification failed."
        );

        return;
      }

      /*
       * Transaction is now verified.
       */

      setMessage(
        "Transaction verified successfully! Completing quest..."
      );

      /*
       * 8. ONLY NOW complete quest
       */

      const response =
        await fetch(
          "/api/complete-quest",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              walletAddress:
                senderAccountId.toString(),

              questId,

              transactionId:
                transactionId.toString(),
            }),
          }
        );

      const data =
        await response.json();

      console.log(
        "Quest completion response:",
        data
      );

      /*
       * Quest completion failed
       */

      if (
        !response.ok ||
        !data.success
      ) {
        setMessage(
          data.message ||
            "Transaction was verified, but quest completion failed."
        );

        return;
      }

      /*
       * 9. XP / Level data
       */

      setXpEarned(
        data.xp_earned
      );

      if (data.level_up) {
        setLevelUp(true);

        setPreviousLevel(
          data.previous_level
        );

        setNewLevel(
          data.new_level
        );
      }

      setMessage(
        `Quest completed successfully! +${data.xp_earned} XP 🎉`
      );

    } catch (error: any) {
      console.error(
        "HBAR transaction error:",
        error
      );

      if (
        error?.code === 4001 ||
        error?.message
          ?.toLowerCase()
          .includes("reject")
      ) {
        setMessage(
          "Transaction was cancelled in HashPack."
        );
      } else {
        setMessage(
          error?.message ||
            "Could not complete the HBAR transaction."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">

      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl">
        ⚡
      </div>

      <h2 className="mt-5 text-2xl font-bold">
        Complete Your First HBAR Transaction
      </h2>

      <p className="mt-3 leading-7 text-slate-400">
        Send a small 0.01 HBAR transaction using your
        connected HashPack wallet. Your transaction will
        then be verified on the Hedera Testnet.
      </p>

      <div className="mt-6 space-y-3">

        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-slate-500">
            STEP 1
          </p>

          <p className="mt-1 font-medium">
            Connect your HashPack wallet
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-slate-500">
            STEP 2
          </p>

          <p className="mt-1 font-medium">
            Send 0.01 HBAR on Testnet
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-slate-500">
            STEP 3
          </p>

          <p className="mt-1 font-medium">
            Verify transaction and earn XP
          </p>
        </div>

      </div>

      <button
        onClick={completeTransaction}
        disabled={loading}
        className="mt-6 w-full rounded-xl bg-white px-6 py-4 font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? "Processing..."
          : "Start HBAR Transaction"}
      </button>

      {levelUp && newLevel && (
        <div className="mt-6 animate-[fadeIn_0.5s_ease-out] overflow-hidden rounded-3xl border border-yellow-400/30 bg-gradient-to-br from-yellow-400/10 via-white/5 to-transparent p-8 text-center shadow-2xl">

          <div className="animate-[bounce_1s_ease-in-out_2] text-6xl">
            🏆
          </div>

          <p className="mt-5 text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">
            Level Up!
          </p>

          {previousLevel && (
            <p className="mt-3 text-lg font-semibold text-slate-400">
              Level {previousLevel} → Level {newLevel}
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
            Keep completing quests and rise through the Pengu ranks!
          </p>

        </div>
      )}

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