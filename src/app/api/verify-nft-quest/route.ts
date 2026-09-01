import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const tokenId = body.tokenId?.trim();

    if (!tokenId) {
      return NextResponse.json(
        {
          success: false,
          message: "NFT token ID is required.",
        },
        { status: 400 }
      );
    }

    // Hedera token IDs look like 0.0.xxxxx
    if (!/^0\.0\.\d+$/.test(tokenId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid Hedera token ID.",
        },
        { status: 400 }
      );
    }

    const mirrorNodeUrl =
      `https://testnet.mirrornode.hedera.com/api/v1/tokens/${tokenId}`;

    const response = await fetch(mirrorNodeUrl, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            "NFT/token could not be found on Hedera Testnet.",
        },
        { status: 400 }
      );
    }

    const token = await response.json();

    if (!token.token_id) {
      return NextResponse.json(
        {
          success: false,
          message: "This token could not be verified.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Hedera NFT/token verified successfully.",
      tokenId: token.token_id,
      name: token.name || "Hedera Token",
      symbol: token.symbol || "",
      type: token.type || "NON_FUNGIBLE_UNIQUE",
    });
  } catch (error) {
    console.error("NFT verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify the NFT right now.",
      },
      { status: 500 }
    );
  }
}