import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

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

    /* -------------------------------------------------------
       VALIDATE QUEST ID
    ------------------------------------------------------- */

    if (!questId) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message: "Quest ID is required.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       VALIDATE WALLET
    ------------------------------------------------------- */

    if (!walletAddress) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message: "Wallet address is required.",
        },
        { status: 400 }
      );
    }

    if (!/^0\.0\.\d+$/.test(walletAddress)) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message: "Invalid Hedera wallet address.",
        },
        { status: 400 }
      );
    }

    console.log(
      "========== NFT QUEST COMPLETION =========="
    );

    console.log("Quest ID:", questId);
    console.log("Wallet:", walletAddress);
    console.log("Network:", "Hedera Mainnet");

    /* -------------------------------------------------------
       LOAD QUEST
       
       IMPORTANT:
       NFT token ID comes ONLY from database.
       We never trust token ID from frontend.
    ------------------------------------------------------- */

    const {
      data: quest,
      error: questError,
    } = await supabase
      .from("quests")
      .select(
        `
        id,
        title,
        xp_reward,
        verification_type,
        nft_token_id,
        nft_min_quantity,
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
          rewarded: false,
          message: "Unable to load this quest right now.",
        },
        { status: 500 }
      );
    }

    if (!quest) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message: "Quest not found.",
        },
        { status: 404 }
      );
    }

    console.log("Quest:", quest);

    /* -------------------------------------------------------
       QUEST MUST BE ACTIVE
    ------------------------------------------------------- */

    if (!quest.is_active) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message: "This quest is not currently active.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       MUST BE NFT QUEST
    ------------------------------------------------------- */

    if (quest.verification_type !== "nft") {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "This quest is not configured as an NFT quest.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       GET NFT TOKEN ID
    ------------------------------------------------------- */

    const tokenId =
      typeof quest.nft_token_id === "string"
        ? quest.nft_token_id.trim()
        : "";

    if (!tokenId) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "This NFT quest does not have an NFT collection configured.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       VALIDATE TOKEN ID
    ------------------------------------------------------- */

    if (!/^0\.0\.\d+$/.test(tokenId)) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "The NFT collection configured for this quest has an invalid Token ID.",
        },
        { status: 500 }
      );
    }

    /* -------------------------------------------------------
       REQUIRED NFT QUANTITY
    ------------------------------------------------------- */

    const requiredQuantity =
      Math.max(
        1,
        Number(quest.nft_min_quantity) || 1
      );

    console.log(
      "Required NFT collection:",
      tokenId
    );

    console.log(
      "Required NFT quantity:",
      requiredQuantity
    );

    /* -------------------------------------------------------
       LOAD USER
    ------------------------------------------------------- */

    const {
      data: user,
      error: userError,
    } = await supabase
      .from("users")
      .select(
        "id, wallet_address, username, xp, level, reputation"
      )
      .eq("wallet_address", walletAddress)
      .maybeSingle();

    if (userError) {
      console.error(
        "NFT quest user lookup error:",
        userError
      );

      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "Unable to load your Hedera Quest profile.",
        },
        { status: 500 }
      );
    }

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "Your wallet is not registered with Hedera Quest.",
        },
        { status: 404 }
      );
    }

    /* -------------------------------------------------------
       CHECK PREVIOUS COMPLETION
    ------------------------------------------------------- */

    const {
      data: existingCompletion,
      error: completionLookupError,
    } = await supabase
      .from("quest_completions")
      .select("id, completed_at")
      .eq("user_id", user.id)
      .eq("quest_id", quest.id)
      .maybeSingle();

    if (completionLookupError) {
      console.error(
        "Quest completion lookup error:",
        completionLookupError
      );

      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "Unable to check quest completion status.",
        },
        { status: 500 }
      );
    }

    if (existingCompletion) {
      return NextResponse.json({
        success: true,
        eligible: false,
        alreadyCompleted: true,
        rewarded: false,
        message:
          "You have already completed this NFT quest.",
        questId: quest.id,
        questTitle: quest.title,
      });
    }

    /* -------------------------------------------------------
       VERIFY NFT COLLECTION ON HEDERA MAINNET
    ------------------------------------------------------- */

    const tokenUrl =
      `https://mainnet.mirrornode.hedera.com/api/v1/tokens/${tokenId}`;

    const tokenResponse =
      await fetch(tokenUrl, {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      });

    if (!tokenResponse.ok) {
      console.error(
        "NFT token lookup failed:",
        tokenResponse.status
      );

      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "The required NFT collection could not be found on Hedera Mainnet.",
        },
        { status: 400 }
      );
    }

    const token =
      await tokenResponse.json();

    /* -------------------------------------------------------
       VERIFY TOKEN ID
    ------------------------------------------------------- */

    if (
      !token?.token_id ||
      token.token_id !== tokenId
    ) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "The required NFT collection could not be verified.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       MUST BE NFT
    ------------------------------------------------------- */

    if (
      token.type !== "NON_FUNGIBLE_UNIQUE"
    ) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "The configured token is not a Hedera NFT collection.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       CHECK ACTUAL NFT OWNERSHIP
       
       IMPORTANT:
       We check the NFTs actually owned by this wallet.
    ------------------------------------------------------- */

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
        "NFT ownership lookup failed:",
        ownershipResponse.status
      );

      return NextResponse.json(
        {
          success: false,
          eligible: false,
          rewarded: false,
          message:
            "Unable to check NFT ownership right now. Please try again.",
        },
        { status: 500 }
      );
    }

    const ownershipData =
      await ownershipResponse.json();

    /* -------------------------------------------------------
       FILTER ACTUALLY OWNED NFTs
    ------------------------------------------------------- */

    const ownedNfts =
      Array.isArray(ownershipData?.nfts)
        ? ownershipData.nfts.filter(
            (nft: {
              token_id?: string;
              account_id?: string;
              deleted?: boolean;
              serial_number?: number;
            }) =>
              nft?.token_id === tokenId &&
              nft?.account_id === walletAddress &&
              nft?.deleted !== true
          )
        : [];

    const nftBalance =
      ownedNfts.length;

    console.log(
      "Actual NFT balance:",
      nftBalance
    );

    /* -------------------------------------------------------
       CHECK REQUIRED QUANTITY
    ------------------------------------------------------- */

    if (nftBalance < requiredQuantity) {
      return NextResponse.json({
        success: true,
        eligible: false,
        alreadyCompleted: false,
        rewarded: false,

        message:
          requiredQuantity === 1
            ? `You do not own an NFT from ${token.name || "this collection"} in your connected wallet.`
            : `You need at least ${requiredQuantity} NFTs from this collection.`,

        questId: quest.id,

        questTitle:
          quest.title,

        tokenId,

        collectionName:
          token.name ||
          "Unnamed NFT Collection",

        symbol:
          token.symbol || "",

        requiredQuantity,

        nftBalance,
      });
    }

    /* -------------------------------------------------------
       NFT OWNERSHIP VERIFIED
    ------------------------------------------------------- */

    console.log(
      `[NFT QUEST] Ownership verified | Wallet: ${walletAddress} | Token: ${tokenId} | Balance: ${nftBalance}`
    );

    /* -------------------------------------------------------
       RECORD QUEST COMPLETION
    ------------------------------------------------------- */

    const {
      data: completion,
      error: completionInsertError,
    } = await supabase
      .from("quest_completions")
      .insert({
        user_id: user.id,
        quest_id: quest.id,
        wallet_address: walletAddress,
      })
      .select(
        "id, completed_at"
      )
      .maybeSingle();

    /* -------------------------------------------------------
       DUPLICATE PROTECTION
    ------------------------------------------------------- */

    if (completionInsertError) {
      if (
        completionInsertError.code ===
        "23505"
      ) {
        return NextResponse.json({
          success: true,
          eligible: false,
          alreadyCompleted: true,
          rewarded: false,

          message:
            "You have already completed this NFT quest.",

          questId:
            quest.id,

          questTitle:
            quest.title,
        });
      }

      console.error(
        "Quest completion insert error:",
        completionInsertError
      );

      return NextResponse.json(
        {
          success: false,
          eligible: true,
          rewarded: false,
          message:
            "NFT ownership was verified, but the quest could not be completed.",
        },
        { status: 500 }
      );
    }

    if (!completion) {
      return NextResponse.json(
        {
          success: false,
          eligible: true,
          rewarded: false,
          message:
            "NFT ownership was verified, but quest completion could not be recorded.",
        },
        { status: 500 }
      );
    }

    /* -------------------------------------------------------
       AWARD XP
    ------------------------------------------------------- */

    const previousXP =
      Number(user.xp) || 0;

    const xpReward =
      Math.max(
        0,
        Number(quest.xp_reward) || 0
      );

    const newXP =
      previousXP + xpReward;

    const {
      error: xpUpdateError,
    } = await supabase
      .from("users")
      .update({
        xp: newXP,
      })
      .eq("id", user.id);

    if (xpUpdateError) {
      console.error(
        "NFT quest XP update error:",
        xpUpdateError
      );

      return NextResponse.json(
        {
          success: false,
          eligible: true,
          rewarded: false,
          message:
            "NFT ownership was verified, but XP could not be awarded.",
        },
        { status: 500 }
      );
    }

    /* -------------------------------------------------------
       SUCCESS
    ------------------------------------------------------- */

    console.log(
      `[NFT QUEST COMPLETE] ${walletAddress} | ${quest.title} | +${xpReward} XP | New XP: ${newXP}`
    );

    return NextResponse.json({
      success: true,
      eligible: true,
      alreadyCompleted: false,
      rewarded: true,

      message:
        `NFT ownership verified! You earned +${xpReward} XP.`,

      questId:
        quest.id,

      questTitle:
        quest.title,

      tokenId,

      collectionName:
        token.name ||
        "Unnamed NFT Collection",

      symbol:
        token.symbol || "",

      nftBalance,

      requiredQuantity,

      xpReward,

      previousXP,

      newXP,

      completionId:
        completion.id,

      completedAt:
        completion.completed_at,
    });

  } catch (error) {
    console.error(
      "NFT quest verification error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        eligible: false,
        rewarded: false,
        message:
          "Unable to verify NFT quest right now. Please try again.",
      },
      { status: 500 }
    );
  }
}