"use client";

import { useState } from "react";
import { hederaDAppConnector } from "@/lib/reown";
import { getLevelTitle } from "@/lib/levelTitles";
import {
  TransferTransaction,
  Hbar,
  AccountId,
  TransactionId,
} from "@hiero-ledger/sdk";
import { transactionToBase64String } from "@hashgraph/hedera-wallet-connect";

type TransactionQuestProps = {
  questId: string;
};

export default function TransactionQuest({ questId }: TransactionQuestProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [levelUp, setLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [xpEarned, setXpEarned] = useState<number | null>(null);

  async function completeTransaction() {
    if (loading) return;

    setLoading(true);
    setMessage("");
    setLevelUp(false);
    setNewLevel(null);
    setPreviousLevel(null);
    setXpEarned(null);

    try {
      const walletAddress = localStorage.getItem("hedera_wallet_address");
      if (!walletAddress) {
        setMessage("Wallet address not found. Please reconnect HashPack.");
        return;
      }

      const senderAccountId = AccountId.fromString(walletAddress);
      const isMobileDevice =
        typeof navigator !== "undefined" &&
        (/Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent,
        ) ||
          (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)));

      console.log("========== HEDERA WALLET DEBUG ==========");
      console.log("Connected wallet:", senderAccountId.toString());
      console.log("Device:", isMobileDevice ? "Mobile" : "Desktop");
      console.log("Native Hedera signers:", hederaDAppConnector.signers);
      console.log("Network:", "Hedera Mainnet");
      console.log("==========================================");

      const receiverAccountId = AccountId.fromString("0.0.4331270");
      const questMemo = `Hedera Quest: ${questId}`;
      const transaction = new TransferTransaction()
        .addHbarTransfer(senderAccountId, new Hbar(-0.01))
        .addHbarTransfer(receiverAccountId, new Hbar(0.01))
        .setTransactionMemo(questMemo)
        .setTransactionId(TransactionId.generate(senderAccountId));

      const localTransactionId = transaction.transactionId?.toString();

      console.log("========== TRANSACTION BUILD DEBUG ==========");
      console.log("Sender:", senderAccountId.toString());
      console.log("Receiver:", receiverAccountId.toString());
      console.log("Amount:", "0.01 HBAR");
      console.log("Amount in tinybars:", "1000000");
      console.log("Memo:", questMemo);
      console.log("Local transaction ID:", localTransactionId);
      console.log("Network:", "mainnet");
      console.log("==============================================");

      setMessage("Please confirm the 0.01 HBAR transaction in HashPack...");
      const transactionList = transactionToBase64String(transaction);
      console.log("Frozen transaction serialized successfully.");

      let result: any = null;
      const nativeSigner = !isMobileDevice
        ? hederaDAppConnector.signers.find(
            (item) => item.getAccountId().toString() === senderAccountId.toString(),
          )
        : undefined;

      console.log(
        "Native signer selected:",
        nativeSigner ? nativeSigner.getAccountId().toString() : "None",
      );

      // Desktop / PC flow — intentionally preserved.
      if (nativeSigner) {
        console.log("PC native Hedera signer found:", nativeSigner.getAccountId().toString());
        console.log("Using PC native DAppConnector transaction flow.");
        result = await hederaDAppConnector.signAndExecuteTransaction({
          signerAccountId: `hedera:mainnet:${senderAccountId.toString()}`,
          transactionList,
        });
        console.log("PC transaction response received.");
      } else {
        // Mobile / Reown flow — kept as supplied.
        console.log(
          isMobileDevice
            ? "Mobile device detected. Ignoring DAppConnector signer."
            : "No native DAppConnector signer found.",
        );
        console.log("Using MOBILE Reown/AppKit transaction flow.");

        const mobileSigner = hederaDAppConnector.signers.find(
          (item) => item.getAccountId().toString() === senderAccountId.toString(),
        );
        if (!mobileSigner) {
          throw new Error("Native HashPack signer not found. Please reconnect HashPack.");
        }

        console.log("Mobile native HashPack signer found:", mobileSigner.getAccountId().toString());
        console.log("Using native Hedera DAppConnector transaction flow on mobile.");
        result = await hederaDAppConnector.signAndExecuteTransaction({
          signerAccountId: `hedera:mainnet:${senderAccountId.toString()}`,
          transactionList,
        });
        console.log("Mobile native transaction response received:", result);
      }

      console.log("========== HEDERA TRANSACTION RESULT ==========");
      console.log("Raw result:", result);
      console.log(
        "Result keys:",
        result && typeof result === "object"
          ? Object.keys(result as Record<string, unknown>)
          : [],
      );
      console.log("===============================================");

      const rawResult = result as any;
      const returnedTransactionId =
        rawResult?.transactionId ??
        rawResult?.transaction_id ??
        rawResult?.result?.transactionId ??
        rawResult?.result?.transaction_id ??
        rawResult?.response?.transactionId ??
        rawResult?.response?.transaction_id ??
        null;

      let transactionId = typeof returnedTransactionId === "string" ? returnedTransactionId : "";
      if (!transactionId && typeof rawResult?.result === "string") {
        try {
          const parsedResult = JSON.parse(rawResult.result);
          transactionId = parsedResult?.transactionId ?? parsedResult?.transaction_id ?? "";
        } catch {
          // Ignore invalid JSON.
        }
      }
      if (!transactionId) transactionId = localTransactionId || "";
      if (!transactionId) {
        setMessage("Transaction was submitted but no transaction ID could be determined.");
        return;
      }

      console.log("========== QUEST DEBUG ==========");
      console.log("questId:", questId);
      console.log("walletAddress:", senderAccountId.toString());
      console.log("Network:", "mainnet");
      console.log("Quest receiver:", receiverAccountId.toString());
      console.log("Expected payment:", "0.01 HBAR");
      console.log("Expected tinybars:", 1_000_000);
      console.log("Transaction memo:", questMemo);
      console.log("Local transaction ID:", localTransactionId);
      console.log("Returned transaction ID:", returnedTransactionId);
      console.log("Transaction ID used for verification:", transactionId);
      console.log("=================================");

      const maxVerificationAttempts = 6;
      const verificationDelay = 2000;
      let verifyData: any = null;
      let verifyResponse: Response | null = null;

      for (let attempt = 1; attempt <= maxVerificationAttempts; attempt++) {
        setMessage(
          attempt === 1
            ? "Transaction submitted. Waiting for Hedera verification..."
            : `Transaction submitted. Checking Hedera verification... (${attempt}/${maxVerificationAttempts})`,
        );
        console.log(
          `========== TRANSACTION VERIFICATION ATTEMPT ${attempt}/${maxVerificationAttempts} ==========`,
        );
        await new Promise((resolve) => setTimeout(resolve, verificationDelay));

        verifyResponse = await fetch("/api/verify-transaction", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletAddress: senderAccountId.toString(),
            transactionId: transactionId.toString(),
            questId,
          }),
        });
        verifyData = await verifyResponse.json();
        console.log("Transaction verification attempt:", attempt, verifyData);

        if (verifyResponse.ok && verifyData.success) break;
        if (attempt === maxVerificationAttempts) break;
        setMessage("Transaction submitted. Waiting for Hedera Mirror Node...");
        await new Promise((resolve) => setTimeout(resolve, verificationDelay));
      }

      if (!verifyResponse?.ok || !verifyData?.success) {
        setMessage(
          verifyData?.message ||
            "Transaction verification failed. Please try again in a few seconds.",
        );
        return;
      }

      setMessage("Transaction verified successfully! Completing quest...");
      const response = await fetch("/api/complete-quest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: senderAccountId.toString(),
          questId,
          transactionId: transactionId.toString(),
        }),
      });
      const data = await response.json();
      console.log("Quest completion response:", data);

      if (!response.ok || !data.success) {
        setMessage(data.message || "Transaction was verified, but quest completion failed.");
        return;
      }

      setXpEarned(data.xp_earned);
      if (data.level_up) {
        setLevelUp(true);
        setPreviousLevel(data.previous_level);
        setNewLevel(data.new_level);
      }
      setMessage(`Quest completed successfully! +${data.xp_earned} XP 🎉`);
    } catch (error: any) {
      console.error("HBAR transaction error:", error);
      if (error?.code === 4001 || error?.message?.toLowerCase().includes("reject")) {
        setMessage("Transaction was cancelled in HashPack.");
      } else {
        setMessage(error?.message || "Could not complete the HBAR transaction.");
      }
    } finally {
      setLoading(false);
    }
  }

  const messageIsSuccess = message.toLowerCase().includes("successfully");

  return (
    <div className="mt-8 overflow-hidden rounded-[4px] border border-white/10 bg-[#10131c] shadow-[0_18px_60px_rgba(0,0,0,0.18)]">
      <div className="border-b border-white/[0.07] bg-gradient-to-r from-[#63a8ff]/10 via-transparent to-transparent p-6 sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#63a8ff]/25 bg-[#63a8ff]/10 text-2xl text-[#63a8ff]">
          ⚡
        </div>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.28em] text-[#63a8ff]">
          Transaction Quest
        </p>
        <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
          Complete Your First HBAR Transaction
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#8e929e] sm:text-base">
          Send a small 0.01 HBAR transaction using your connected HashPack wallet. Your transaction will then be verified on the Hedera Mainnet.
        </p>
      </div>

      <div className="p-6 sm:p-8">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { number: "01", title: "Connect your wallet", detail: "Use your connected HashPack wallet." },
            { number: "02", title: "Send 0.01 HBAR", detail: "Confirm the transaction on Mainnet." },
            { number: "03", title: "Verify and earn XP", detail: "Hedera verification completes the quest." },
          ].map((step) => (
            <div key={step.number} className="border border-white/[0.08] bg-[#090b10]/70 p-4">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#63a8ff]">STEP {step.number}</p>
              <p className="mt-3 text-sm font-bold text-white">{step.title}</p>
              <p className="mt-2 text-xs leading-5 text-[#8e929e]">{step.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 border border-[#63a8ff]/15 bg-[#63a8ff]/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8e929e]">Transaction amount</p>
            <p className="mt-1 text-xl font-black text-white">0.01 <span className="text-[#63a8ff]">HBAR</span></p>
          </div>
          <p className="max-w-sm text-xs leading-5 text-[#8e929e]">
            Review the amount and recipient in HashPack before approving. Network fees may also apply.
          </p>
        </div>

        <button
          onClick={completeTransaction}
          disabled={loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#63a8ff]/40 bg-[#63a8ff] px-6 py-4 text-sm font-extrabold text-[#090b10] transition hover:bg-[#8bbdff] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#090b10]/30 border-t-[#090b10]" />
          )}
          {loading ? "PROCESSING TRANSACTION..." : "START HBAR TRANSACTION"}
        </button>

        {levelUp && newLevel !== null && (
          <div className="mt-6 overflow-hidden border border-amber-300/25 bg-gradient-to-br from-amber-300/[0.12] via-[#10131c] to-[#10131c] p-6 text-center sm:p-8">
            <div className="text-5xl">🏆</div>
            <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.3em] text-amber-300">Level Up!</p>
            {previousLevel !== null && (
              <p className="mt-3 text-sm font-semibold text-[#8e929e]">
                Level {previousLevel} <span className="px-2 text-amber-300">→</span> Level {newLevel}
              </p>
            )}
            <h3 className="mt-2 text-3xl font-black text-white sm:text-4xl">{getLevelTitle(newLevel)}</h3>
            {xpEarned !== null && (
              <div className="mt-5 inline-flex border border-emerald-400/20 bg-emerald-400/10 px-4 py-2">
                <span className="text-sm font-extrabold text-emerald-300">+{xpEarned} XP</span>
              </div>
            )}
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#8e929e]">
              Keep completing quests and rise through the Pengu ranks!
            </p>
          </div>
        )}

        {message && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 flex items-start gap-3 border p-4 ${
              messageIsSuccess
                ? "border-emerald-400/20 bg-emerald-400/[0.07]"
                : "border-white/10 bg-[#090b10]/70"
            }`}
          >
            <span className={`mt-0.5 text-sm ${messageIsSuccess ? "text-emerald-300" : "text-[#63a8ff]"}`}>
              {messageIsSuccess ? "✓" : "•"}
            </span>
            <p className="text-sm leading-6 text-[#c7cad2]">{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}