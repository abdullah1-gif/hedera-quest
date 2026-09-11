import { NextResponse } from "next/server";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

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

    if (!walletAddress) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet address is required.",
        },
        { status: 400 }
      );
    }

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
     * WalletConnect / Hedera format:
     *
     * 0.0.10467536@1789119279.856792582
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
     * The account embedded in the transaction ID
     * must match the connected wallet.
     *
     * This is our primary payer verification.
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
     * Safe test mode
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
        transactionHash:
          "TEST_TRANSACTION_HASH",
      });
    }

    /*
     * Convert WalletConnect format:
     *
     * 0.0.10467536@1789119279.856792582
     *
     * into Mirror Node format:
     *
     * 0.0.10467536-1789119279-856792582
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

    const mirrorNodeUrl =
      `https://testnet.mirrornode.hedera.com/api/v1/transactions/${encodeURIComponent(
        mirrorTransactionId
      )}`;

    console.log(
      "========== DIRECT MIRROR NODE VERIFICATION =========="
    );

    console.log(
      "Connected wallet:",
      walletAddress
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
      "======================================================"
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
         * Transaction not indexed yet.
         */

        if (!response.ok || transactions.length === 0) {
          console.log(
            "Transaction not available yet."
          );

          if (attempt < MAX_ATTEMPTS) {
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
         * A specific transaction ID can have multiple
         * entries when submitted to multiple nodes.
         *
         * We therefore look for the successful entry.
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

          if (attempt < MAX_ATTEMPTS) {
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
         * Verify the transaction ID returned by
         * Mirror Node is exactly the one requested.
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
         * Verify transaction result.
         *
         * Hedera successful transaction:
         *
         * SUCCESS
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
         * IMPORTANT:
         *
         * We intentionally DO NOT reject the transaction
         * based on matchingTransaction.payer_account_id.
         *
         * Your previous logs proved that Mirror Node can
         * return that field as null even though the exact
         * transaction was successfully found.
         *
         * The transaction ID itself already contains:
         *
         * 0.0.10467536
         *
         * and we already verified that against the
         * connected wallet above.
         */

        console.log(
          "========== TRANSACTION VERIFIED =========="
        );

        console.log(
          "Wallet:",
          walletAddress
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
          "Payer field:",
          matchingTransaction.payer_account_id
        );

        console.log(
          "Consensus timestamp:",
          matchingTransaction.consensus_timestamp
        );

        console.log(
          "==========================================="
        );

        /*
         * SUCCESS
         */

        return NextResponse.json({
          success: true,

          message:
            "Hedera transaction verified successfully.",

          transactionId,

          transactionType:
            matchingTransaction.name,

          consensusTimestamp:
            matchingTransaction.consensus_timestamp ||
            null,

          result:
            matchingTransaction.result ||
            null,

          payerAccount:
            matchingTransaction.payer_account_id ||
            walletAddress,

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

      if (attempt < MAX_ATTEMPTS) {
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
      "========== TRANSACTION VERIFICATION FAILED =========="
    );

    console.error({
      walletAddress,
      transactionId,
      mirrorTransactionId,
      lastStatus,
      lastData,
    });

    console.error(
      "======================================================"
    );

    return NextResponse.json(
      {
        success: false,

        message:
          "Transaction was submitted, but Hedera Mirror Node has not indexed it yet. Please try verification again in a few seconds.",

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