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

    const transactionId =
      typeof body.transactionId === "string"
        ? body.transactionId.trim()
        : "";

    console.log("========== COMPLETE QUEST API ==========");
    console.log("walletAddress:", walletAddress);
    console.log("questId:", questId);
    console.log("transactionId:", transactionId);
    console.log("========================================");

    if (!walletAddress || !questId) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet address and quest ID are required.",
        },
        { status: 400 }
      );
    }

    /*
     * Get user
     */
    const { data: user, error: userError } =
      await supabaseAdmin
        .from("users")
        .select("id, level")
        .eq("wallet_address", walletAddress)
        .single();

    if (userError || !user) {
      console.error("User lookup error:", userError);

      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    const previousLevel = user.level ?? 1;

    /*
     * Get quest information.
     *
     * target_value is the NFT collection
     * configured for this specific quest.
     */
    const { data: quest, error: questError } =
  await supabaseAdmin
    .from("quests")
    .select(
      "id, title, is_active, verification_type, required_token_id, nft_token_id"
    )
    .eq("id", questId)
    .maybeSingle();

if (questError) {
  return NextResponse.json(
    {
      success: false,
      message: "Quest database lookup failed.",
      debug: questError.message,
      questId,
    },
    { status: 500 }
  );
}

if (!quest) {
  return NextResponse.json(
    {
      success: false,
      message: "Quest not found.",
      questId,
    },
    { status: 404 }
  );
}

    /*
     * Quest must be active.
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
     * =========================================================
     * TRANSACTION QUEST
     * =========================================================
     */
    if (quest.verification_type === "transaction") {
      if (!transactionId) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A transaction ID is required for this quest.",
          },
          { status: 400 }
        );
      }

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
        `https://mainnet.mirrornode.hedera.com/api/v1/transactions/${mirrorTransactionId}`;

      console.log(
        "Verifying transaction:",
        mirrorNodeUrl
      );

      const mirrorResponse = await fetch(
        mirrorNodeUrl,
        {
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const mirrorData = await mirrorResponse.json();

      if (!mirrorResponse.ok) {
        console.error(
          "Mainnet Mirror Node error:",
          mirrorResponse.status,
          mirrorData
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Transaction could not be found on Hedera Mainnet.",
          },
          { status: 400 }
        );
      }

      const transaction =
        mirrorData?.transactions?.[0];

      if (!transaction) {
        return NextResponse.json(
          {
            success: false,
            message:
              "No transaction was found with this Transaction ID on Hedera Mainnet.",
          },
          { status: 400 }
        );
      }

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
       * Required quest receiver.
       */
      const receiverAccountId = "0.0.4331270";

      /*
       * 0.01 HBAR = 1,000,000 tinybars
       */
      const requiredTinybars = 1_000_000;

      const transfers =
        transaction.transfers || [];

      const senderTransfer = transfers.find(
        (transfer: any) =>
          transfer.account === walletAddress &&
          Number(transfer.amount) <=
            -requiredTinybars
      );

      const receiverTransfer = transfers.find(
        (transfer: any) =>
          transfer.account ===
            receiverAccountId &&
          Number(transfer.amount) ===
            requiredTinybars
      );

      if (
        walletAddress === receiverAccountId
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The connected wallet cannot be the quest receiver account.",
          },
          { status: 400 }
        );
      }

      if (!senderTransfer) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The transaction does not contain a 0.01 HBAR transfer from your connected wallet.",
          },
          { status: 400 }
        );
      }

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

      console.log(
        "Transaction verification passed."
      );
    }

    /*
     * =========================================================
     * NFT QUEST
     * =========================================================
     *
     * IMPORTANT:
     *
     * We DO NOT trust a Token ID coming from the frontend.
     *
     * The required NFT collection comes directly
     * from the quest database record:
     *
     * quest.target_value
     *
     * This allows you to create different NFT quests:
     *
     * Quest 1 -> Collection A
     * Quest 2 -> Collection B
     * Quest 3 -> Collection C
     */
    if (quest.verification_type === "nft") {
      const requiredTokenId =
  typeof quest.required_token_id === "string" &&
  quest.required_token_id.trim()
    ? quest.required_token_id.trim()
    : typeof quest.nft_token_id === "string"
      ? quest.nft_token_id.trim()
      : "";

      if (!requiredTokenId) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This NFT quest does not have a required NFT collection configured.",
          },
          { status: 400 }
        );
      }

      /*
       * Validate Token ID.
       */
      if (!/^0\.0\.\d+$/.test(requiredTokenId)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The NFT collection configured for this quest has an invalid Token ID.",
          },
          { status: 400 }
        );
      }

      /*
       * Get NFT collection information.
       */
      const nftTokenUrl =
        `https://mainnet.mirrornode.hedera.com/api/v1/tokens/${requiredTokenId}`;

      console.log(
        "Verifying NFT collection:",
        requiredTokenId
      );

      const nftResponse = await fetch(
        nftTokenUrl,
        {
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const nftData =
        await nftResponse.json();

      if (!nftResponse.ok) {
        console.error(
          "NFT token lookup failed:",
          nftResponse.status,
          nftData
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

      /*
       * Make sure this is actually an NFT collection.
       */
      if (
        nftData.type !==
        "NON_FUNGIBLE_UNIQUE"
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The NFT collection configured for this quest is not a valid Hedera NFT collection.",
          },
          { status: 400 }
        );
      }

      /*
       * =====================================================
       * CHECK NFT BALANCE IN USER WALLET
       * =====================================================
       *
       * The Mirror Node tells us how many NFTs from this
       * collection the wallet owns.
       *
       * If balance > 0, the user holds at least one NFT.
       */
      const balanceUrl =
        `https://mainnet.mirrornode.hedera.com/api/v1/tokens/${requiredTokenId}/balances?account.id=${encodeURIComponent(
          walletAddress
        )}`;

      console.log(
        "Checking NFT ownership:",
        balanceUrl
      );

      const balanceResponse = await fetch(
        balanceUrl,
        {
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const balanceData =
        await balanceResponse.json();

      if (!balanceResponse.ok) {
        console.error(
          "NFT balance lookup failed:",
          balanceResponse.status,
          balanceData
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Unable to check NFT ownership on Hedera Mainnet.",
          },
          { status: 400 }
        );
      }

      const balanceEntry =
        balanceData?.balances?.find(
          (item: any) =>
            item.account === walletAddress
        );

      const nftBalance =
        Number(balanceEntry?.balance) || 0;

      console.log(
        "Required NFT:",
        requiredTokenId
      );

      console.log(
        "Wallet:",
        walletAddress
      );

      console.log(
        "NFT balance:",
        nftBalance
      );

      /*
       * User must own at least one NFT.
       */
      if (nftBalance <= 0) {
        return NextResponse.json(
          {
            success: false,
            message:
              `You do not hold an NFT from the required collection (${requiredTokenId}).`,
          },
          { status: 400 }
        );
      }

      console.log(
        "NFT ownership verification passed."
      );

      console.log(
        "Collection:",
        nftData.name ||
          "Unnamed NFT Collection"
      );

      console.log(
        "NFT balance:",
        nftBalance
      );
    }

    /*
     * =========================================================
     * COMPLETE QUEST
     * =========================================================
     *
     * At this point all required verification has passed.
     *
     * XP is now awarded through the Supabase RPC.
     */
    const { data, error } =
      await supabaseAdmin.rpc(
        "complete_quest",
        {
          p_wallet_address:
            walletAddress,

          p_quest_id:
            questId,

          p_transaction_id:
            transactionId || null,
        }
      );

    if (error) {
      console.error(
        "Supabase RPC error:",
        error
      );

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    const result = data?.[0];

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No completion result returned.",
        },
        { status: 500 }
      );
    }

    /*
     * Database rejected completion.
     */
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: result.message,

          xp_earned:
            result.xp_earned,

          new_xp:
            result.new_xp,

          new_level:
            result.new_level,

          previous_level:
            previousLevel,

          level_up: false,
        },
        { status: 400 }
      );
    }

    /*
     * Determine level up.
     */
    const levelUp =
      Number(result.new_level) >
      Number(previousLevel);

    console.log(
      "========== QUEST COMPLETED =========="
    );

    console.log(
      "Wallet:",
      walletAddress
    );

    console.log(
      "Quest:",
      questId
    );

    console.log(
      "XP earned:",
      result.xp_earned
    );

    console.log(
      "New XP:",
      result.new_xp
    );

    console.log(
      "Previous level:",
      previousLevel
    );

    console.log(
      "New level:",
      result.new_level
    );

    console.log(
      "Level up:",
      levelUp
    );

    console.log(
      "====================================="
    );

    return NextResponse.json({
      success: true,

      message:
        result.message,

      xp_earned:
        result.xp_earned,

      new_xp:
        result.new_xp,

      new_level:
        result.new_level,

      previous_level:
        previousLevel,

      level_up:
        levelUp,
    });
  } catch (error) {
    console.error(
      "Complete quest API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong.",
      },
      { status: 500 }
    );
  }
}