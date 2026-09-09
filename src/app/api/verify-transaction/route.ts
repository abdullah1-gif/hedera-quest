import { NextResponse } from "next/server";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
     * Expected Hedera Transaction ID:
     *
     * 0.0.10407758@1788791161.030507994
     */

    const match = transactionId.match(
      /^(0\.0\.\d+)@(\d+)\.(\d+)$/
    );

    if (!match) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid Hedera Transaction ID.",
        },
        { status: 400 }
      );
    }

    const accountId = match[1];
    const seconds = match[2];
    const nanos = match[3];

const TEST_WALLET = "0.0.99999999";
const TEST_TRANSACTION_ID =
  "0.0.99999999@1788812328.898215293";

if (
  process.env.QUEST_TEST_MODE === "true" &&
  walletAddress === TEST_WALLET &&
  transactionId === TEST_TRANSACTION_ID
) {
  console.log("========== SAFE TEST MODE ==========");
  console.log("Test wallet:", walletAddress);
  console.log("Test transaction:", transactionId);
  console.log("Skipping Mirror Node intentionally.");
  console.log("====================================");

  return NextResponse.json({
    success: true,
    message: "TEST transaction verified successfully.",
    transactionId,
    transactionType: "CRYPTOTRANSFER",
    consensusTimestamp: new Date().toISOString(),
    result: "SUCCESS",
    payerAccount: TEST_WALLET,
    transactionHash: "TEST_TRANSACTION_HASH",
  });
}

    /*
     * Mirror Node transaction ID format:
     *
     * 0.0.10407758-1788791161-030507994
     */

    const mirrorTransactionId =
      `${accountId}-${seconds}-${nanos}`;

    const mirrorNodeUrl =
      `https://testnet.mirrornode.hedera.com/api/v1/transactions/${encodeURIComponent(
        mirrorTransactionId
      )}`;

    console.log("========== VERIFY TRANSACTION ==========");
    console.log("Original:", transactionId);
    console.log("Mirror ID:", mirrorTransactionId);
    console.log("Mirror URL:", mirrorNodeUrl);
    console.log("=========================================");

    /*
     * Mirror Node can take a short time
     * to index a freshly-consensus transaction.
     *
     * Retry several times instead of failing
     * immediately.
     */

    const MAX_ATTEMPTS = 10;
    const RETRY_DELAY = 2000;

    let lastStatus = 0;
    let lastData: any = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      console.log(
        `Mirror Node verification attempt ${attempt}/${MAX_ATTEMPTS}`
      );

      try {
        const response = await fetch(
          mirrorNodeUrl,
          {
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
          }
        );

        lastStatus = response.status;

        const data = await response.json();

        lastData = data;

        console.log(
          "Mirror Node response:",
          response.status,
          data
        );

        if (response.ok) {
          const transaction =
            data?.transactions?.[0];

          if (transaction) {
            /*
             * Transaction exists on Hedera Mirror Node.
             */

            if (transaction.result !== "SUCCESS") {
              return NextResponse.json(
                {
                  success: false,
                  message:
                    `Transaction was found, but Hedera returned ${transaction.result}.`,
                  transactionId,
                  result: transaction.result,
                },
                { status: 400 }
              );
            }

            return NextResponse.json({
              success: true,
              message:
                "Hedera transaction verified successfully.",
              transactionId,

              transactionType:
                transaction.name || "Unknown",

              consensusTimestamp:
                transaction.consensus_timestamp || null,

              result:
                transaction.result || null,

              payerAccount:
                transaction.payer_account_id || null,

              transactionHash:
                transaction.transaction_hash || null,
            });
          }
        }
      } catch (error) {
        console.error(
          `Mirror Node request failed on attempt ${attempt}:`,
          error
        );
      }

      /*
       * Wait before trying again.
       *
       * Don't wait after the final attempt.
       */

      if (attempt < MAX_ATTEMPTS) {
        await sleep(RETRY_DELAY);
      }
    }

    console.error(
      "Transaction could not be found after retries:",
      {
        transactionId,
        mirrorTransactionId,
        lastStatus,
        lastData,
      }
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Transaction was submitted, but it could not be found on Hedera Testnet yet. Please try verification again in a few seconds.",
        transactionId,
      },
      { status: 400 }
    );
  } catch (error) {
    console.error(
      "Explorer transaction verification error:",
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