import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const questId =
      typeof body.questId === "string"
        ? body.questId.trim()
        : "";

    const walletAddress =
      typeof body.walletAddress === "string"
        ? body.walletAddress.trim()
        : "";

    /*
    |--------------------------------------------------------------------------
    | Validate Quest ID
    |--------------------------------------------------------------------------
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
    |--------------------------------------------------------------------------
    | Validate Wallet
    |--------------------------------------------------------------------------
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

    if (!/^0\.0\.\d+$/.test(walletAddress)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid Hedera wallet address.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Get Quest From Database
    |--------------------------------------------------------------------------
    |
    | IMPORTANT:
    |
    | The NFT Token ID comes ONLY from the database.
    |
    | We do NOT trust the frontend.
    |
    */

    const { data: quest, error: questError } =
      await supabaseAdmin
        .from("quests")
        .select(
  "id, title, is_active, verification_type, nft_token_id"
)
        .eq("id", questId)
        .single();

    if (questError || !quest) {
      console.error(
        "NFT quest lookup error:",
        questError
      );

      return NextResponse.json(
        {
          success: false,
          message: "Quest not found.",
        },
        { status: 404 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Quest Must Be Active
    |--------------------------------------------------------------------------
    */

    if (!quest.is_active) {
      return NextResponse.json(
        {
          success: false,
          message: "Quest is not currently active.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Quest Must Be NFT Quest
    |--------------------------------------------------------------------------
    */

    if (quest.verification_type !== "nft") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This quest is not configured as an NFT quest.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Get Required NFT Collection
    |--------------------------------------------------------------------------
    */

    const tokenId =
  typeof quest.nft_token_id === "string"
    ? quest.nft_token_id.trim()
    : "";

    if (!tokenId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This NFT quest does not have a required collection configured.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Validate Token ID
    |--------------------------------------------------------------------------
    */

    if (!/^0\.0\.\d+$/.test(tokenId)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The NFT collection configured for this quest has an invalid Token ID.",
        },
        { status: 400 }
      );
    }

    console.log(
      "========== NFT OWNERSHIP VERIFICATION =========="
    );

    console.log("Quest:", questId);
    console.log("Quest title:", quest.title);
    console.log("Network:", "Hedera Mainnet");
    console.log("Wallet:", walletAddress);
    console.log("Required Token ID:", tokenId);

    /*
    |--------------------------------------------------------------------------
    | Fetch Token Information
    |--------------------------------------------------------------------------
    */

    const tokenUrl =
      `https://mainnet.mirrornode.hedera.com/api/v1/tokens/${tokenId}`;

    const tokenResponse = await fetch(
      tokenUrl,
      {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    if (!tokenResponse.ok) {
      console.error(
        "Token lookup failed:",
        tokenResponse.status
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "The required NFT collection could not be found on Hedera Mainnet.",
        },
        { status: 400 }
      );
    }

    const token = await tokenResponse.json();

    /*
    |--------------------------------------------------------------------------
    | Verify Token
    |--------------------------------------------------------------------------
    */

    if (
      !token?.token_id ||
      token.token_id !== tokenId
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The required NFT collection could not be verified.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | NFT Only
    |--------------------------------------------------------------------------
    */

    if (
      token.type !== "NON_FUNGIBLE_UNIQUE"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The configured collection is not a Hedera NFT collection.",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | CHECK ACTUAL WALLET OWNERSHIP
    |--------------------------------------------------------------------------
    */

    const ownershipUrl =
      `https://mainnet.mirrornode.hedera.com/api/v1/accounts/${walletAddress}/nfts?token.id=${tokenId}&limit=100`;

    console.log(
      "Ownership endpoint:",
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

    if (!ownershipResponse.ok) {
      console.error(
        "Ownership lookup failed:",
        ownershipResponse.status
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to check NFT ownership right now.",
        },
        { status: 500 }
      );
    }

    const ownershipData =
      await ownershipResponse.json();

    /*
    |--------------------------------------------------------------------------
    | Extract Owned NFTs
    |--------------------------------------------------------------------------
    */

    const ownedNfts =
      Array.isArray(ownershipData?.nfts)
        ? ownershipData.nfts.filter(
            (nft: any) =>
              nft?.token_id === tokenId &&
              nft?.account_id === walletAddress &&
              nft?.deleted !== true
          )
        : [];

    const nftBalance =
      ownedNfts.length;

    console.log(
      "Owned NFT count:",
      nftBalance
    );

    /*
    |--------------------------------------------------------------------------
    | Wallet Does Not Own NFT
    |--------------------------------------------------------------------------
    */

    if (nftBalance === 0) {
      console.log(
        "NFT ownership verification FAILED."
      );

      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message:
            "You do not own an NFT from the required collection in your connected wallet.",
          questId,
          tokenId,
          walletAddress,
          nftBalance: 0,
          collectionName:
            token.name ||
            "Unnamed NFT Collection",
        },
        { status: 400 }
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Wallet Owns NFT
    |--------------------------------------------------------------------------
    */

    console.log(
      "NFT ownership verification PASSED."
    );

    console.log(
      "Collection:",
      token.name ||
        "Unnamed NFT Collection"
    );

    console.log(
      "Owned serials:",
      ownedNfts.map(
        (nft: any) =>
          nft.serial_number
      )
    );

    /*
    |--------------------------------------------------------------------------
    | SUCCESS
    |--------------------------------------------------------------------------
    */

    return NextResponse.json({
      success: true,
      eligible: true,

      message:
        "NFT ownership verified successfully.",

      questId,

      walletAddress,

      tokenId:
        token.token_id,

      collectionName:
        token.name ||
        "Unnamed NFT Collection",

      symbol:
        token.symbol || "",

      type:
        token.type,

      nftBalance,

      ownedSerialNumbers:
        ownedNfts.map(
          (nft: any) =>
            nft.serial_number
        ),
    });

  } catch (error) {
    console.error(
      "NFT ownership verification error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to verify NFT ownership right now. Please try again.",
      },
      { status: 500 }
    );
  }
}