"use client";

import { useState } from "react";
import {
  hederaDAppConnector,
} from "@/lib/reown";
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
    if (loading) return;

    setLoading(true);
    setMessage("");
    setLevelUp(false);
    setNewLevel(null);
    setPreviousLevel(null);
    setXpEarned(null);

    try {
      /*
       * 1. Get connected wallet
       */

      const walletAddress =
        localStorage.getItem(
          "hedera_wallet_address",
        );

      if (!walletAddress) {
        setMessage(
          "Wallet address not found. Please reconnect HashPack.",
        );
        return;
      }

      /*
       * 2. Get Hedera AccountId
       */

      const senderAccountId =
        AccountId.fromString(walletAddress);

      /*
       * 3. Detect device
       */

      const isMobileDevice =
        typeof navigator !== "undefined" &&
        (
          /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
            navigator.userAgent,
          ) ||
          (
            navigator.maxTouchPoints > 1 &&
            /Macintosh/i.test(
              navigator.userAgent,
            )
          )
        );

      console.log(
        "========== HEDERA WALLET DEBUG ==========",
      );

      console.log(
        "Connected wallet:",
        senderAccountId.toString(),
      );

      console.log(
        "Device:",
        isMobileDevice
          ? "Mobile"
          : "Desktop",
      );

      console.log(
        "Native Hedera signers:",
        hederaDAppConnector.signers,
      );

      console.log(
        "Network:",
        "Hedera Mainnet",
      );

      console.log(
        "==========================================",
      );

      /*
       * 4. Receiver
       */

      const receiverAccountId =
        AccountId.fromString("0.0.4331270");

      /*
       * 5. Memo
       */

      const questMemo =
        `Hedera Quest: ${questId}`;

      /*
       * 6. Create transaction
       *
       * IMPORTANT:
       * The transaction is frozen before it is
       * serialized and sent to HashPack.
       */

      const transaction =
        new TransferTransaction()
          .addHbarTransfer(
            senderAccountId,
            new Hbar(-0.01),
          )
          .addHbarTransfer(
            receiverAccountId,
            new Hbar(0.01),
          )
          .setTransactionMemo(
            questMemo,
          )
          .setTransactionId(
            TransactionId.generate(
              senderAccountId,
            ),
          );

      /*
       * IMPORTANT FIX:
       *
       * Freeze the transaction before sending it
       * to the wallet.
       */

      const localTransactionId =
        transaction.transactionId?.toString();

      console.log(
        "========== TRANSACTION BUILD DEBUG ==========",
      );

      console.log(
        "Sender:",
        senderAccountId.toString(),
      );

      console.log(
        "Receiver:",
        receiverAccountId.toString(),
      );

      console.log(
        "Amount:",
        "0.01 HBAR",
      );

      console.log(
        "Amount in tinybars:",
        "1000000",
      );

      console.log(
        "Memo:",
        questMemo,
      );

      console.log(
        "Local transaction ID:",
        localTransactionId,
      );

      console.log(
        "Network:",
        "mainnet",
      );

      console.log(
        "==============================================",
      );

      setMessage(
        "Please confirm the 0.01 HBAR transaction in HashPack...",
      );

      /*
       * 7. Serialize frozen transaction
       */

      const transactionList =
        transactionToBase64String(
          transaction,
        );

      console.log(
        "Frozen transaction serialized successfully.",
      );

      /*
       * 8. Select wallet flow
       *
       * Desktop:
       * DAppConnector
       *
       * Mobile:
       * Reown UniversalProvider
       */

      let result: any = null;

      const nativeSigner =
        !isMobileDevice
          ? hederaDAppConnector.signers.find(
              (item) =>
                item
                  .getAccountId()
                  .toString() ===
                senderAccountId.toString(),
            )
          : undefined;

      console.log(
        "Native signer selected:",
        nativeSigner
          ? nativeSigner
              .getAccountId()
              .toString()
          : "None",
      );

      /*
       * ==========================================
       * DESKTOP / PC FLOW
       * ==========================================
       *
       * DO NOT CHANGE.
       */

      if (nativeSigner) {
        console.log(
          "PC native Hedera signer found:",
          nativeSigner
            .getAccountId()
            .toString(),
        );

        console.log(
          "Using PC native DAppConnector transaction flow.",
        );

        result =
          await hederaDAppConnector.signAndExecuteTransaction(
            {
              signerAccountId:
                `hedera:mainnet:${senderAccountId.toString()}`,

              transactionList,
            },
          );

        console.log(
          "PC transaction response received.",
        );
      } else {
        /*
         * ==========================================
         * MOBILE / REOWN FLOW
         * ==========================================
         */

        console.log(
          isMobileDevice
            ? "Mobile device detected. Ignoring DAppConnector signer."
            : "No native DAppConnector signer found.",
        );

        console.log(
          "Using MOBILE Reown/AppKit transaction flow.",
        );

       const mobileSigner =
  hederaDAppConnector.signers.find(
    (item) =>
      item
        .getAccountId()
        .toString() ===
      senderAccountId.toString(),
  );

if (!mobileSigner) {
  throw new Error(
    "Native HashPack signer not found. Please reconnect HashPack.",
  );
}

console.log(
  "Mobile native HashPack signer found:",
  mobileSigner
    .getAccountId()
    .toString(),
);

console.log(
  "Using native Hedera DAppConnector transaction flow on mobile.",
);

result =
  await hederaDAppConnector.signAndExecuteTransaction(
    {
      signerAccountId:
        `hedera:mainnet:${senderAccountId.toString()}`,

      transactionList,
    },
  );

console.log(
  "Mobile native transaction response received:",
  result,
);
      }

      /*
       * 9. Transaction result
       */

      console.log(
        "========== HEDERA TRANSACTION RESULT ==========",
      );

      console.log(
        "Raw result:",
        result,
      );

      console.log(
        "Result keys:",
        result &&
          typeof result === "object"
          ? Object.keys(
              result as Record<
                string,
                unknown
              >,
            )
          : [],
      );

      console.log(
        "===============================================",
      );

      /*
       * 10. Extract transaction ID
       */

      const rawResult =
        result as any;

      const returnedTransactionId =
        rawResult?.transactionId ??
        rawResult?.transaction_id ??
        rawResult?.result?.transactionId ??
        rawResult?.result?.transaction_id ??
        rawResult?.response?.transactionId ??
        rawResult?.response?.transaction_id ??
        null;

      let transactionId =
        typeof returnedTransactionId ===
        "string"
          ? returnedTransactionId
          : "";

      /*
       * WalletConnect can return JSON string.
       */

      if (
        !transactionId &&
        typeof rawResult?.result ===
          "string"
      ) {
        try {
          const parsedResult =
            JSON.parse(
              rawResult.result,
            );

          transactionId =
            parsedResult?.transactionId ??
            parsedResult?.transaction_id ??
            "";
        } catch {
          // Ignore invalid JSON.
        }
      }

      /*
       * Fallback to locally generated ID.
       */

      if (!transactionId) {
        transactionId =
          localTransactionId || "";
      }

      if (!transactionId) {
        setMessage(
          "Transaction was submitted but no transaction ID could be determined.",
        );
        return;
      }

      /*
       * 11. Debug
       */

      console.log(
        "========== QUEST DEBUG ==========",
      );

      console.log(
        "questId:",
        questId,
      );

      console.log(
        "walletAddress:",
        senderAccountId.toString(),
      );

      console.log(
        "Network:",
        "mainnet",
      );

      console.log(
        "Quest receiver:",
        receiverAccountId.toString(),
      );

      console.log(
        "Expected payment:",
        "0.01 HBAR",
      );

      console.log(
        "Expected tinybars:",
        1_000_000,
      );

      console.log(
        "Transaction memo:",
        questMemo,
      );

      console.log(
        "Local transaction ID:",
        localTransactionId,
      );

      console.log(
        "Returned transaction ID:",
        returnedTransactionId,
      );

      console.log(
        "Transaction ID used for verification:",
        transactionId,
      );

      console.log(
        "=================================",
      );

      /*
       * 12. Verify transaction
       */

      const maxVerificationAttempts = 6;
      const verificationDelay = 2000;

      let verifyData: any = null;
      let verifyResponse: Response | null =
        null;

      for (
        let attempt = 1;
        attempt <= maxVerificationAttempts;
        attempt++
      ) {
        setMessage(
          attempt === 1
            ? "Transaction submitted. Waiting for Hedera verification..."
            : `Transaction submitted. Checking Hedera verification... (${attempt}/${maxVerificationAttempts})`,
        );

        console.log(
          `========== TRANSACTION VERIFICATION ATTEMPT ${attempt}/${maxVerificationAttempts} ==========`,
        );

        await new Promise((resolve) =>
          setTimeout(
            resolve,
            verificationDelay,
          ),
        );

        verifyResponse =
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

                questId,
              }),
            },
          );

        verifyData =
          await verifyResponse.json();

        console.log(
          "Transaction verification attempt:",
          attempt,
          verifyData,
        );

        if (
          verifyResponse.ok &&
          verifyData.success
        ) {
          break;
        }

        if (
          attempt ===
          maxVerificationAttempts
        ) {
          break;
        }

        setMessage(
          "Transaction submitted. Waiting for Hedera Mirror Node...",
        );

        await new Promise((resolve) =>
          setTimeout(
            resolve,
            verificationDelay,
          ),
        );
      }

      /*
       * 13. Verification failed
       */

      if (
        !verifyResponse?.ok ||
        !verifyData?.success
      ) {
        setMessage(
          verifyData?.message ||
            "Transaction verification failed. Please try again in a few seconds.",
        );

        return;
      }

      /*
       * 14. Transaction verified
       */

      setMessage(
        "Transaction verified successfully! Completing quest...",
      );

      /*
       * 15. Complete quest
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
          },
        );

      const data =
        await response.json();

      console.log(
        "Quest completion response:",
        data,
      );

      if (
        !response.ok ||
        !data.success
      ) {
        setMessage(
          data.message ||
            "Transaction was verified, but quest completion failed.",
        );

        return;
      }

      /*
       * 16. XP / Level
       */

      setXpEarned(
        data.xp_earned,
      );

      if (data.level_up) {
        setLevelUp(true);

        setPreviousLevel(
          data.previous_level,
        );

        setNewLevel(
          data.new_level,
        );
      }

      setMessage(
        `Quest completed successfully! +${data.xp_earned} XP 🎉`,
      );
    } catch (error: any) {
      console.error(
        "HBAR transaction error:",
        error,
      );

      if (
        error?.code === 4001 ||
        error?.message
          ?.toLowerCase()
          .includes("reject")
      ) {
        setMessage(
          "Transaction was cancelled in HashPack.",
        );
      } else {
        setMessage(
          error?.message ||
            "Could not complete the HBAR transaction.",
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
        then be verified on the Hedera Mainnet.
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
            Send 0.01 HBAR on Mainnet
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