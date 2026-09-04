import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const tokenId =
      typeof body.tokenId === "string"
        ? body.tokenId.trim()
        : "";

    if (!tokenId) {
      return NextResponse.json(
        {
          success: false,
          message: "NFT Token ID is required.",
        },
        { status: 400 }
      );
    }

    // Valid Hedera Token ID format:
    // 0.0.123456
    if (!/^0\.0\.\d+$/.test(tokenId)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please enter a valid Hedera Token ID, for example 0.0.123456.",
        },
        { status: 400 }
      );
    }

    // Query Hedera Testnet Mirror Node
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
            "This token could not be found on Hedera Testnet.",
        },
        { status: 400 }
      );
    }

    const token = await response.json();

    // Make sure Mirror Node returned a real token
    if (!token.token_id) {
      return NextResponse.json(
        {
          success: false,
          message: "This token could not be verified.",
        },
        { status: 400 }
      );
    }

    // NFT-only verification
    if (token.type !== "NON_FUNGIBLE_UNIQUE") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This is not an NFT. Please enter a Hedera NFT Token ID.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Hedera NFT verified successfully.",
      tokenId: token.token_id,
      name: token.name || "Unnamed NFT Collection",
      symbol: token.symbol || "",
      type: token.type,
    });
  } catch (error) {
    console.error("NFT verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to verify the NFT right now. Please try again.",
      },
      { status: 500 }
    );
  }
}