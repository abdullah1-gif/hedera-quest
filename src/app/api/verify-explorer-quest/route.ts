import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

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

    // Hedera Transaction ID:
    // 0.0.123456@1750000000.123456789
    const match = transactionId.match(
      /^(0\.0\.\d+)@(\d+)\.(\d+)$/
    );

    if (!match) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please enter a valid Hedera Transaction ID. Example: 0.0.123456@1750000000.123456789",
        },
        { status: 400 }
      );
    }

    const accountId = match[1];
    const seconds = match[2];
    const nanos = match[3];

    // Mirror Node format:
    // 0.0.123456-1750000000-123456789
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