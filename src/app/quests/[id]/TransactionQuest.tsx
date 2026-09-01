"use client";

import { useState } from "react";
import { appKit } from "@/lib/appkit";

import {
  TransferTransaction,
  Hbar,
  AccountId,
  TransactionId,
} from "@hiero-ledger/sdk";

import {
  transactionToBase64String,
} from "@hashgraph/hedera-wallet-connect";

export default function TransactionQuest({
  questId,
}: TransactionQuestProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function completeTransaction() {
    setLoading(true);
    setMessage("");

    try {
      const provider = appKit.getWalletProvider() as any;

if (!provider) {
  setMessage("Please connect your HashPack wallet first.");
  return;
}

if (!provider.session) {
  setMessage("Please connect your HashPack wallet first.");
  return;
}



      const walletAddress = localStorage.getItem(
        "hedera_wallet_address"
      );

      if (!walletAddress) {
        setMessage(
          "Wallet address not found. Please reconnect HashPack."
        );
        return;
      }

if (!provider.session) {
  throw new Error("HashPack wallet is not connected.");
}

      /*
       * User's Hedera account.
       * Example: 0.0.10297065
       */
      const senderAccountId = AccountId.fromString(
        walletAddress
      );

      /*
       * Receiver account.
       *
       * Put your TESTNET receiver account ID in .env.local:
       *
       * NEXT_PUBLIC_QUEST_RECEIVER_ID=0.0.xxxxx
       */
      const receiverAccountId = "0.0.10297065";

console.log("Quest receiver:", receiverAccountId);

if (!receiverAccountId) {
  setMessage("Quest receiver account is not configured.");
  setLoading(false);
  return;
}

      /*
       * Send only 0.01 HBAR.
       */
     const transaction = new TransferTransaction()
  .addHbarTransfer(
    senderAccountId,
    new Hbar(-0.01)
  )
  .addHbarTransfer(
    receiverAccountId,
    new Hbar(0.01)
  )
  .setTransactionMemo(`Hedera Quest: ${questId}`)
  .setTransactionId(
    TransactionId.generate(senderAccountId)
  );

      setMessage(
        "Please confirm the 0.01 HBAR transaction in HashPack..."
      );

      /*
       * Native Hedera WalletConnect transaction.
       */
      const result =
        await provider.hedera_signAndExecuteTransaction({
          signerAccountId: `hedera:testnet:${senderAccountId.toString()}`,
          transactionList:
            transactionToBase64String(transaction),
        });

      console.log(
        "Hedera transaction result:",
        result
      );

      const transactionId =
        result?.transactionId;

      if (!transactionId) {
        setMessage(
          "Transaction was submitted but no transaction ID was returned."
        );
        return;
      }

      setMessage(
        "Transaction successful! Verifying quest..."
      );

      /*
       * Tell our backend about the completed transaction.
       */
      const response = await fetch(
        "/api/complete-quest",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress: senderAccountId.toString(),
            questId,
            transactionId: transactionId.toString(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message ||
            "Transaction succeeded, but quest verification failed."
        );
        return;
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