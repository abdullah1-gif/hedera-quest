import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const walletAddress =
      typeof body.walletAddress === "string"
        ? body.walletAddress.trim()
        : "";

    const questId =
      typeof body.questId === "string"
        ? body.questId.trim()
        : "";

    // ---------------------------------------------
    // BASIC VALIDATION
    // ---------------------------------------------

    if (!walletAddress || !questId) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "Wallet address and quest ID are required.",
        },
        { status: 400 }
      );
    }

    if (!/^0\.0\.\d+$/.test(walletAddress)) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "Please enter a valid Hedera wallet address.",
        },
        { status: 400 }
      );
    }

    console.log(
      "========== NFT HOLDER VERIFICATION =========="
    );
    console.log("Wallet:", walletAddress);
    console.log("Quest ID:", questId);
    console.log("Network:", "Hedera Mainnet");

    // ---------------------------------------------
    // GET QUEST
    // ---------------------------------------------

    const {
      data: quest,
      error: questError,
    } = await supabaseAdmin
      .from("quests")
      .select(
        `
        id,
        title,
        xp_reward,
        verification_type,
        nft_token_id,
        is_active,
        quest_type
        `
      )
      .eq("id", questId)
      .maybeSingle();

    if (questError) {
      console.error(
        "NFT quest lookup error:",
        questError
      );

      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message: "Failed to load quest.",
        },
        { status: 500 }
      );
    }

    if (!quest) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message: "Quest not found.",
        },
        { status: 404 }
      );
    }

    console.log("Quest:", quest);

    // ---------------------------------------------
    // QUEST MUST BE ACTIVE
    // ---------------------------------------------

    if (!quest.is_active) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "This quest is not currently active.",
        },
        { status: 400 }
      );
    }

    // ---------------------------------------------
    // MUST BE NFT VERIFICATION QUEST
    // ---------------------------------------------

    if (quest.verification_type !== "nft") {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "This quest is not an NFT verification quest.",
        },
        { status: 400 }
      );
    }

    // ---------------------------------------------
    // GET REQUIRED NFT TOKEN ID
    // ---------------------------------------------

    const requiredTokenId =
      typeof quest.nft_token_id === "string"
        ? quest.nft_token_id.trim()
        : "";

    if (!requiredTokenId) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "This quest has no NFT collection configured yet.",
        },
        { status: 500 }
      );
    }

    if (!/^0\.0\.\d+$/.test(requiredTokenId)) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "The configured NFT Token ID is invalid.",
        },
        { status: 500 }
      );
    }

    console.log(
      "Required NFT Collection:",
      requiredTokenId
    );

    // ---------------------------------------------
    // STEP 1
    // VERIFY NFT COLLECTION EXISTS
    // ---------------------------------------------

    const tokenUrl =
      `https://mainnet.mirrornode.hedera.com/api/v1/tokens/${requiredTokenId}`;

    const tokenResponse = await fetch(
      tokenUrl,
      {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const tokenData =
      await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error(
        "NFT collection lookup failed:",
        tokenResponse.status,
        tokenData
      );

      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "The required NFT collection could not be found on Hedera Mainnet.",
        },
        { status: 400 }
      );
    }

    // ---------------------------------------------
    // STEP 2
    // VERIFY TOKEN ID
    // ---------------------------------------------

    if (
      !tokenData?.token_id ||
      tokenData.token_id !== requiredTokenId
    ) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "The required NFT collection could not be verified.",
        },
        { status: 400 }
      );
    }

    // ---------------------------------------------
    // STEP 3
    // MUST BE NFT
    // ---------------------------------------------

    if (
      tokenData.type !==
      "NON_FUNGIBLE_UNIQUE"
    ) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "The configured token is not an NFT collection.",
        },
        { status: 400 }
      );
    }

    // ---------------------------------------------
    // STEP 4
    // CHECK WALLET OWNERSHIP
    // ---------------------------------------------

    const ownershipUrl =
      `https://mainnet.mirrornode.hedera.com/api/v1/accounts/${walletAddress}/nfts?token.id=${requiredTokenId}&limit=100`;

    console.log(
      "Checking NFT ownership:",
      ownershipUrl
    );

    const ownershipResponse =
      await fetch(
        ownershipUrl,
        {
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

    const ownershipData =
      await ownershipResponse.json();

    if (!ownershipResponse.ok) {
      console.error(
        "NFT ownership lookup failed:",
        ownershipResponse.status,
        ownershipData
      );

      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "Unable to check NFT ownership right now. Please try again.",
        },
        { status: 500 }
      );
    }

    // ---------------------------------------------
    // STEP 5
    // FIND OWNED NFTs
    // ---------------------------------------------

    const ownedNfts =
      Array.isArray(ownershipData?.nfts)
        ? ownershipData.nfts.filter(
            (nft: {
              token_id?: string;
              account_id?: string;
              deleted?: boolean;
              serial_number?: number;
            }) =>
              nft?.token_id ===
                requiredTokenId &&
              nft?.account_id ===
                walletAddress &&
              nft?.deleted !== true
          )
        : [];

    const nftBalance =
      ownedNfts.length;

    console.log(
      "NFT balance:",
      nftBalance
    );

    // ---------------------------------------------
    // NOT ELIGIBLE
    // ---------------------------------------------

    if (nftBalance <= 0) {
      return NextResponse.json({
        success: true,
        eligible: false,
        message:
          "You do not hold an NFT from this collection.",
        walletAddress,
        questId,
        tokenId: requiredTokenId,
        collectionName:
          tokenData.name ||
          "Unnamed NFT Collection",
        symbol:
          tokenData.symbol || "",
        nftBalance: 0,
      });
    }

    // ---------------------------------------------
    // ELIGIBLE
    // ---------------------------------------------

    console.log(
      "NFT HOLDER VERIFICATION PASSED"
    );

    return NextResponse.json({
      success: true,
      eligible: true,
      message:
        "NFT ownership verified successfully.",
      walletAddress,
      questId,
      tokenId: requiredTokenId,
      collectionName:
        tokenData.name ||
        "Unnamed NFT Collection",
      symbol:
        tokenData.symbol || "",
      nftBalance,
      ownedSerialNumbers:
        ownedNfts.map(
          (nft: {
            serial_number?: number;
          }) =>
            nft.serial_number
        ),
      xpReward:
        quest.xp_reward,
    });
  } catch (error) {
    console.error(
      "NFT holder verification error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        eligible: false,
        message:
          "Unable to verify NFT ownership right now. Please try again.",
      },
      { status: 500 }
    );
  }
}