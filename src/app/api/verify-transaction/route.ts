import { NextResponse } from "next/server";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/*
 * WalletConnect / Hedera transaction ID:
 *
 * 0.0.10467536@1789119279.856792582
 *
 * Mirror Node transaction ID:
 *
 * 0.0.10467536-1789119279-856792582
 */
function toMirrorTransactionId(transactionId: string) {
  const match = transactionId.match(
    /^(0\.0\.\d+)@(\d+)\.(\d+)$/
  );

  if (!match) {
    return null;
  }

  const payerAccount = match[1];
  const seconds = match[2];
  const nanos = match[3];

  return `${payerAccount}-${seconds}-${nanos}`;
}

/*
 * Mainnet account that receives the quest payment.
 *
 * IMPORTANT:
 * This is the REAL MAINNET Hedera receiver account.
 */
const QUEST_RECEIVER_ACCOUNT = "0.0.4331270";

/*
 * 0.01 HBAR = 1,000,000 tinybars
 */
const QUEST_PAYMENT_TINYBARS = 1_000_000;

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const walletAddress =
      typeof body.walletAddress === "string"
        ? body.walletAddress.trim()
        : "";

    const transactionId =
      typeof body.transactionId === "string"
        ? body.transactionId.trim()
        : "";

    const questId =
      typeof body.questId === "string"
        ? body.questId.trim()
        : "";

    /*
     * Validate wallet address.
     */

    if (!walletAddress) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet address is required.",
        },
        { status: 400 }
      );
    }

    /*
     * Validate transaction ID.
     */

    if (!transactionId) {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction ID is required.",
        },
        { status: 400 }
      );
    }

    /*
     * Validate quest ID.
     */

    if (!questId) {
      return NextResponse.json(
        {
          success: false,
          message: "Quest ID is required.",
        },
        { status: 400 }
      );
    }

    /*
     * Validate WalletConnect / Hedera transaction ID.
     */

    const match = transactionId.match(
      /^(0\.0\.\d+)@(\d+)\.(\d+)$/
    );

    if (!match) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please enter a valid Hedera Transaction ID.",
        },
        { status: 400 }
      );
    }

    const transactionPayer = match[1];

    /*
     * The payer account embedded inside the transaction ID
     * must match the connected wallet.
     */

    if (transactionPayer !== walletAddress) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Transaction payer does not match the connected wallet.",
        },
        { status: 400 }
      );
    }

    /*
     * Safe test mode.
     *
     * Disabled automatically unless QUEST_TEST_MODE=true.
     */

    const TEST_WALLET = "0.0.99999999";

    const TEST_TRANSACTION_ID =
      "0.0.99999999@1788812328.898215293";

    if (
      process.env.QUEST_TEST_MODE === "true" &&
      walletAddress === TEST_WALLET &&
      transactionId === TEST_TRANSACTION_ID
    ) {
      return NextResponse.json({
        success: true,
        message:
          "TEST transaction verified successfully.",
        transactionId,
        transactionType: "CRYPTOTRANSFER",
        consensusTimestamp:
          new Date().toISOString(),
        result: "SUCCESS",
        payerAccount: TEST_WALLET,
        receiverAccount:
          QUEST_RECEIVER_ACCOUNT,
        amountTinybars:
          QUEST_PAYMENT_TINYBARS,
        amountHbar: 0.01,
        transactionHash:
          "TEST_TRANSACTION_HASH",
      });
    }

    /*
     * Convert WalletConnect transaction ID
     * into Mirror Node transaction ID.
     */

    const mirrorTransactionId =
      toMirrorTransactionId(transactionId);

    if (!mirrorTransactionId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to convert transaction ID for Mirror Node verification.",
        },
        { status: 400 }
      );
    }

    /*
     * MAINNET Mirror Node.
     */

    const mirrorNodeUrl =
      `https://mainnet.mirrornode.hedera.com/api/v1/transactions/${encodeURIComponent(
        mirrorTransactionId
      )}`;

    console.log(
      "========== MAINNET MIRROR NODE VERIFICATION =========="
    );

    console.log(
      "Connected wallet:",
      walletAddress
    );

    console.log(
      "Quest ID:",
      questId
    );

    console.log(
      "Expected memo:",
      `Hedera Quest: ${questId}`
    );

    console.log(
      "WalletConnect transaction ID:",
      transactionId
    );

    console.log(
      "Mirror Node transaction ID:",
      mirrorTransactionId
    );

    console.log(
      "Mirror Node URL:",
      mirrorNodeUrl
    );

    console.log(
      "Expected receiver:",
      QUEST_RECEIVER_ACCOUNT
    );

    console.log(
      "Expected amount:",
      `${QUEST_PAYMENT_TINYBARS} tinybars (0.01 HBAR)`
    );

    console.log(
      "========================================================"
    );

    /*
     * Mirror Node indexing can take a short time.
     */

    const MAX_ATTEMPTS = 10;

    const RETRY_DELAYS = [
      1000,
      1500,
      2000,
      2500,
      3000,
      3500,
      4000,
      4000,
      4000,
    ];

    let lastStatus = 0;
    let lastData: any = null;

    for (
      let attempt = 1;
      attempt <= MAX_ATTEMPTS;
      attempt++
    ) {
      console.log(
        `========== MIRROR NODE ATTEMPT ${attempt}/${MAX_ATTEMPTS} ==========`
      );

      try {
        const response = await fetch(
          mirrorNodeUrl,
          {
            method: "GET",

            headers: {
              Accept: "application/json",
            },

            cache: "no-store",
          }
        );

        lastStatus = response.status;

        let data: any = null;

        try {
          data = await response.json();
        } catch {
          data = null;
        }

        lastData = data;

        console.log(
          "Mirror Node HTTP status:",
          response.status
        );

        console.log(
          "Mirror Node response:",
          data
        );

        /*
         * Mirror Node returns:
         *
         * {
         *   transactions: [...]
         * }
         */

        const transactions =
          Array.isArray(data?.transactions)
            ? data.transactions
            : [];

        /*
         * Transaction has not been indexed yet.
         */

        if (
          !response.ok ||
          transactions.length === 0
        ) {
          console.log(
            "Transaction not available yet."
          );

          if (
            attempt < MAX_ATTEMPTS
          ) {
            const delay =
              RETRY_DELAYS[attempt - 1] ??
              4000;

            console.log(
              `Waiting ${delay}ms before next attempt...`
            );

            await sleep(delay);
          }

          continue;
        }

        /*
         * Find exact transaction ID.
         */

        const matchingTransaction =
          transactions.find(
            (transaction: any) => {
              if (!transaction) {
                return false;
              }

              const mirrorId =
                transaction.transaction_id;

              if (
                typeof mirrorId !== "string"
              ) {
                return false;
              }

              return (
                mirrorId ===
                mirrorTransactionId
              );
            }
          );

        if (!matchingTransaction) {
          console.log(
            "Mirror Node returned transactions, but exact transaction ID was not found."
          );

          console.log(
            "Returned transaction IDs:",
            transactions.map(
              (transaction: any) =>
                transaction?.transaction_id
            )
          );

          if (
            attempt < MAX_ATTEMPTS
          ) {
            const delay =
              RETRY_DELAYS[attempt - 1] ??
              4000;

            await sleep(delay);
          }

          continue;
        }

        console.log(
          "========== TRANSACTION FOUND =========="
        );

        console.log(
          "Matched transaction:",
          matchingTransaction
        );

        console.log(
          "======================================="
        );

        /*
         * Verify exact transaction ID.
         */

        if (
          matchingTransaction.transaction_id !==
          mirrorTransactionId
        ) {
          return NextResponse.json(
            {
              success: false,
              message:
                "Mirror Node returned a different transaction ID.",
              transactionId,
            },
            { status: 400 }
          );
        }

        /*
         * Verify Hedera transaction result.
         */

        if (
          matchingTransaction.result !==
          "SUCCESS"
        ) {
          return NextResponse.json(
            {
              success: false,

              message:
                `Transaction was found, but Hedera returned ${matchingTransaction.result}.`,

              transactionId,

              result:
                matchingTransaction.result ||
                null,
            },
            { status: 400 }
          );
        }

        /*
         * Quest requires a HBAR crypto transfer.
         */

        if (
          matchingTransaction.name !==
          "CRYPTOTRANSFER"
        ) {
          return NextResponse.json(
            {
              success: false,

              message:
                "The submitted transaction is not a HBAR transfer transaction.",

              transactionId,

              transactionType:
                matchingTransaction.name ||
                "Unknown",
            },
            { status: 400 }
          );
        }

        /*
         * SECURITY CHECK #1
         *
         * Verify the transaction memo belongs to
         * this exact quest.
         *
         * TransactionQuest sends:
         *
         * Hedera Quest: <questId>
         *
         * Hedera Mirror Node exposes the memo as
         * memo_base64.
         */

        const expectedMemo =
          `Hedera Quest: ${questId}`;

        let actualMemo = "";

        if (
          typeof matchingTransaction.memo_base64 ===
          "string"
        ) {
          try {
            actualMemo =
              Buffer.from(
                matchingTransaction.memo_base64,
                "base64"
              ).toString("utf8");
          } catch (error) {
            console.error(
              "Unable to decode transaction memo:",
              error
            );
          }
        }

        console.log(
          "Expected transaction memo:",
          expectedMemo
        );

        console.log(
          "Actual transaction memo:",
          actualMemo
        );

        if (
          actualMemo !== expectedMemo
        ) {
          console.error(
            "Transaction memo does not match the requested quest."
          );

          return NextResponse.json(
            {
              success: false,

              message:
                "This transaction is not linked to the requested quest.",

              transactionId,

              questId,
            },
            { status: 400 }
          );
        }

        /*
         * SECURITY CHECK #2
         *
         * Verify the transaction actually contains:
         *
         * connected wallet
         *       ↓
         * 0.01 HBAR
         *       ↓
         * quest receiver
         *
         * Mirror Node provides transfers as account
         * balance changes in tinybars.
         */

        const transfers =
          Array.isArray(
            matchingTransaction.transfers
          )
            ? matchingTransaction.transfers
            : [];

        console.log(
          "Transaction transfers:",
          transfers
        );

        /*
         * Find the exact receiver transfer.
         */

        const receiverTransfer =
          transfers.find(
            (transfer: any) => {
              return (
                transfer?.account ===
                  QUEST_RECEIVER_ACCOUNT &&
                Number(
                  transfer?.amount
                ) ===
                  QUEST_PAYMENT_TINYBARS
              );
            }
          );

        if (!receiverTransfer) {
          console.error(
            "Expected quest receiver transfer was not found."
          );

          console.error({
            expectedReceiver:
              QUEST_RECEIVER_ACCOUNT,

            expectedAmountTinybars:
              QUEST_PAYMENT_TINYBARS,

            transfers,
          });

          return NextResponse.json(
            {
              success: false,

              message:
                "This transaction does not contain the required 0.01 HBAR payment to the quest receiver.",

              transactionId,

              expectedReceiver:
                QUEST_RECEIVER_ACCOUNT,

              expectedAmountTinybars:
                QUEST_PAYMENT_TINYBARS,
            },
            { status: 400 }
          );
        }

        /*
         * SECURITY CHECK #3
         *
         * Find the connected wallet transfer.
         *
         * We don't require the payer amount to be exactly
         * -0.01 HBAR because Hedera transaction fees can
         * also affect the payer balance.
         *
         * We only require that the connected wallet is
         * actually involved in the transaction and that
         * the exact 0.01 HBAR receiver payment exists.
         */

        const payerTransfer =
          transfers.find(
            (transfer: any) => {
              return (
                transfer?.account ===
                walletAddress
              );
            }
          );

        if (!payerTransfer) {
          console.error(
            "Connected wallet transfer was not found."
          );

          return NextResponse.json(
            {
              success: false,

              message:
                "The connected wallet was not found in the transaction transfers.",

              transactionId,
            },
            { status: 400 }
          );
        }

        /*
         * Ensure the connected wallet is not the receiver
         * of the quest payment.
         */

        if (
          walletAddress ===
          QUEST_RECEIVER_ACCOUNT
        ) {
          return NextResponse.json(
            {
              success: false,

              message:
                "The connected wallet cannot be the quest receiver.",

              transactionId,
            },
            { status: 400 }
          );
        }

        /*
         * Transaction is now fully verified.
         *
         * We intentionally do NOT use payer_account_id
         * as the rejection criterion because the previous
         * transaction showed that field can be null even
         * when the transaction itself is valid.
         */

        console.log(
          "========== MAINNET TRANSACTION VERIFIED =========="
        );

        console.log(
          "Wallet:",
          walletAddress
        );

        console.log(
          "Quest ID:",
          questId
        );

        console.log(
          "Verified memo:",
          actualMemo
        );

        console.log(
          "Transaction ID:",
          transactionId
        );

        console.log(
          "Mirror ID:",
          matchingTransaction.transaction_id
        );

        console.log(
          "Transaction type:",
          matchingTransaction.name
        );

        console.log(
          "Transaction result:",
          matchingTransaction.result
        );

        console.log(
          "Expected receiver:",
          QUEST_RECEIVER_ACCOUNT
        );

        console.log(
          "Verified receiver:",
          receiverTransfer.account
        );

        console.log(
          "Verified amount:",
          receiverTransfer.amount
        );

        console.log(
          "Payer transfer:",
          payerTransfer
        );

        console.log(
          "Consensus timestamp:",
          matchingTransaction.consensus_timestamp
        );

        console.log(
          "===================================================="
        );

        /*
         * SUCCESS
         */

        return NextResponse.json({
          success: true,

          message:
            "Hedera Mainnet transaction verified successfully.",

          transactionId,

          questId,

          transactionType:
            matchingTransaction.name,

          consensusTimestamp:
            matchingTransaction.consensus_timestamp ||
            null,

          result:
            matchingTransaction.result ||
            null,

          payerAccount:
            walletAddress,

          receiverAccount:
            QUEST_RECEIVER_ACCOUNT,

          amountTinybars:
            QUEST_PAYMENT_TINYBARS,

          amountHbar:
            0.01,

          memo:
            actualMemo,

          transactionHash:
            matchingTransaction.transaction_hash ||
            null,
        });
      } catch (error) {
        console.error(
          `Mirror Node request failed on attempt ${attempt}:`,
          error
        );
      }

      if (
        attempt < MAX_ATTEMPTS
      ) {
        const delay =
          RETRY_DELAYS[attempt - 1] ??
          4000;

        console.log(
          `Waiting ${delay}ms before next attempt...`
        );

        await sleep(delay);
      }
    }

    /*
     * Final failure.
     */

    console.error(
      "========== MAINNET TRANSACTION VERIFICATION FAILED =========="
    );

    console.error({
      walletAddress,
      questId,
      transactionId,
      mirrorTransactionId,
      lastStatus,
      lastData,
    });

    console.error(
      "============================================================="
    );

    return NextResponse.json(
      {
        success: false,

        message:
          "Transaction was submitted, but Hedera Mainnet Mirror Node has not indexed it yet. Please try verification again in a few seconds.",

        transactionId,
      },
      { status: 400 }
    );
  } catch (error) {
    console.error(
      "Transaction verification error:",
      error
    );

    return NextResponse.json(
      {
        success: false,

        message:
          "Unable to verify the transaction right now.",
      },
      { status: 500 }
    );
  }
}