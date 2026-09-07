import { NextResponse } from "next/server";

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

    if (!walletAddress || !transactionId) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet address and transaction ID are required.",
        },
        { status: 400 }
      );
    }

    /*
     * Expected Hedera transaction ID:
     *
     * 0.0.123456@1788556613.816448184
     */

    const match = transactionId.match(
      /^(0\.0\.\d+)@(\d+)\.(\d+)$/
    );

    if (!match) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid Hedera Transaction ID.",
        },
        { status: 400 }
      );
    }

    const accountId = match[1];
    const seconds = match[2];
    const nanos = match[3];

    const mirrorTransactionId =
      `${accountId}-${seconds}-${nanos}`;

    const mirrorNodeUrl =
      `https://testnet.mirrornode.hedera.com/api/v1/transactions/${mirrorTransactionId}`;

    console.log("Mirror Node URL:", mirrorNodeUrl);

    const response = await fetch(mirrorNodeUrl, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "Mirror Node error:",
        response.status,
        data
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Transaction could not be found on Hedera Testnet.",
        },
        { status: 400 }
      );
    }

    const transaction = data?.transactions?.[0];

    if (!transaction) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No transaction was found with this Transaction ID.",
        },
        { status: 400 }
      );
    }

    /*
     * Must be successful.
     */

    if (transaction.result !== "SUCCESS") {
      return NextResponse.json(
        {
          success: false,
          message:
            "The Hedera transaction was not successful.",
        },
        { status: 400 }
      );
    }

    /*
     * Verify payer.
     */

    if (
      transaction.payer_account_id !== walletAddress
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This transaction was not sent from your connected wallet.",
        },
        { status: 400 }
      );
    }

    /*
     * Find receiver transfer.
     */

    const transfers =
      transaction.transfers || [];

    const receiverAccountId =
      "0.0.10297065";

    const receiverTransfer =
      transfers.find(
        (transfer: any) =>
          transfer.account === receiverAccountId
      );

    if (!receiverTransfer) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The transaction was not sent to the quest receiver account.",
        },
        { status: 400 }
      );
    }

    /*
     * Hedera Mirror Node transfer amount
     * is represented in tinybars.
     *
     * 0.01 HBAR = 1,000,000 tinybars
     */

    const requiredTinybars = 1_000_000;

    if (
      Number(receiverTransfer.amount) !==
      requiredTinybars
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The transaction must transfer exactly 0.01 HBAR to the quest receiver.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Hedera transaction verified successfully.",
      transactionId,
      payerAccount:
        transaction.payer_account_id,
      receiverAccount: receiverAccountId,
      amountHbar: 0.01,
      result: transaction.result,
      consensusTimestamp:
        transaction.consensus_timestamp || null,
    });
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