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

    const tokenId =
      typeof body.tokenId === "string"
        ? body.tokenId.trim()
        : "";

    console.log("========== COMPLETE QUEST API ==========");
    console.log("walletAddress:", walletAddress);
    console.log("questId:", questId);
    console.log("transactionId:", transactionId);
    console.log("========================================");

    /*
     * Basic validation
     */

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
     * Get quest information
     */

    const { data: quest, error: questError } =
      await supabaseAdmin
        .from("quests")
        .select("id, is_active, verification_type")
        .eq("id", questId)
        .single();

    if (questError || !quest) {
      console.error("Quest lookup error:", questError);

      return NextResponse.json(
        {
          success: false,
          message: "Quest not found.",
        },
        { status: 404 }
      );
    }

    /*
     * Quest must be active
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
     * Transaction quests MUST have
     * a transaction ID.
     */

    if (
      quest.verification_type === "transaction" &&
      !transactionId
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A transaction ID is required for this quest.",
        },
        { status: 400 }
      );
    }

    /*
     * IMPORTANT:
     *
     * Verify the transaction AGAIN on the
     * server before awarding XP.
     *
     * We do NOT trust the frontend.
     */

    if (quest.verification_type === "transaction") {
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

      /*
       * Hedera MAINNET Mirror Node
       *
       * This MUST match /api/verify-transaction.
       */

      const mirrorNodeUrl =
        `https://mainnet.mirrornode.hedera.com/api/v1/transactions/${mirrorTransactionId}`;

      console.log("Network: MAINNET");
      console.log("Verifying transaction:", mirrorNodeUrl);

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

      /*
       * Transaction must be successful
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
       * Verify HBAR transfers
       *
       * Sender must send at least 0.01 HBAR.
       * Receiver must receive exactly 0.01 HBAR.
       *
       * The sender amount can be slightly more negative
       * because Hedera transaction fees are also deducted
       * from the sender.
       */

      const receiverAccountId = "0.0.4331270";
      const requiredTinybars = 1_000_000;

      const transfers = transaction.transfers || [];

      const senderTransfer = transfers.find(
        (transfer: any) =>
          transfer.account === walletAddress &&
          Number(transfer.amount) <= -requiredTinybars
      );

      const receiverTransfer = transfers.find(
        (transfer: any) =>
          transfer.account === receiverAccountId &&
          Number(transfer.amount) === requiredTinybars
      );

      console.log(
        "========== TRANSFER VERIFICATION =========="
      );
      console.log(
        "Network:",
        "Hedera Mainnet"
      );
      console.log(
        "Connected wallet:",
        walletAddress
      );
      console.log(
        "Quest receiver:",
        receiverAccountId
      );
      console.log(
        "Required tinybars:",
        requiredTinybars
      );
      console.log(
        "All transfers:",
        transfers
      );
      console.log(
        "Sender transfer:",
        senderTransfer
      );
      console.log(
        "Receiver transfer:",
        receiverTransfer
      );
      console.log(
        "============================================"
      );

      /*
       * Prevent sender and receiver from
       * being the same account.
       */

      if (walletAddress === receiverAccountId) {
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
        "Transaction transfer verification passed successfully."
      );
    }

    /*
     * NFT QUEST SERVER-SIDE VERIFICATION
     *
     * This remains available for future NFT quests.
     * It now uses Hedera MAINNET as well.
     */

    if (quest.verification_type === "nft") {
      if (!tokenId) {
        return NextResponse.json(
          {
            success: false,
            message:
              "An NFT Token ID is required for this quest.",
          },
          { status: 400 }
        );
      }

      /*
       * Validate Hedera Token ID format.
       */

      if (!/^0\.0\.\d+$/.test(tokenId)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid Hedera NFT Token ID.",
          },
          { status: 400 }
        );
      }

      /*
       * Verify the NFT against
       * Hedera MAINNET Mirror Node.
       */

      const nftMirrorNodeUrl =
        `https://mainnet.mirrornode.hedera.com/api/v1/tokens/${tokenId}`;

      console.log(
        "Verifying NFT on Hedera Mainnet:",
        nftMirrorNodeUrl
      );

      const nftResponse = await fetch(
        nftMirrorNodeUrl,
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
          "NFT Mainnet Mirror Node error:",
          nftResponse.status,
          nftData
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "NFT could not be found on Hedera Mainnet.",
          },
          { status: 400 }
        );
      }

      /*
       * Make sure Mirror Node returned
       * an actual token.
       */

      if (!nftData?.token_id) {
        return NextResponse.json(
          {
            success: false,
            message:
              "NFT could not be verified.",
          },
          { status: 400 }
        );
      }

      /*
       * NFT-only verification.
       */

      if (
        nftData.type !==
        "NON_FUNGIBLE_UNIQUE"
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The supplied Token ID is not an NFT.",
          },
          { status: 400 }
        );
      }

      console.log(
        "NFT server verification passed:",
        nftData.token_id
      );
    }

    /*
     * Everything is verified.
     *
     * NOW award XP through the database
     * SECURITY DEFINER function.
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
     * Database rejected completion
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
     * Determine level up
     */

    const levelUp =
      result.new_level >
      previousLevel;

    /*
     * Success
     */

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