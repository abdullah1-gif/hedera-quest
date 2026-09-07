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

    console.log(
      "========== COMPLETE QUEST API =========="
    );
    console.log(
      "walletAddress:",
      walletAddress
    );
    console.log("questId:", questId);
    console.log(
      "transactionId:",
      transactionId
    );
    console.log(
      "========================================"
    );

    /*
     * Basic validation
     */

    if (!walletAddress || !questId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Wallet address and quest ID are required.",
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
      console.error(
        "User lookup error:",
        userError
      );

      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    const previousLevel =
      user.level ?? 1;

    /*
     * Get quest information
     */

    const { data: quest, error: questError } =
      await supabaseAdmin
        .from("quests")
        .select(
          "id, is_active, verification_type"
        )
        .eq("id", questId)
        .single();

    if (questError || !quest) {
      console.error(
        "Quest lookup error:",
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
     * Quest must be active
     */

    if (!quest.is_active) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Quest is not currently active.",
        },
        { status: 400 }
      );
    }

    /*
     * Transaction quests MUST have
     * a transaction ID.
     */

    if (
      quest.verification_type ===
        "transaction" &&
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

    if (
      quest.verification_type ===
      "transaction"
    ) {
      const match = transactionId.match(
        /^(0\.0\.\d+)@(\d+)\.(\d+)$/
      );

      if (!match) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid Hedera Transaction ID.",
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

      console.log(
        "Verifying transaction:",
        mirrorNodeUrl
      );

      const mirrorResponse =
        await fetch(
          mirrorNodeUrl,
          {
            headers: {
              Accept:
                "application/json",
            },
            cache: "no-store",
          }
        );

      const mirrorData =
        await mirrorResponse.json();

      if (!mirrorResponse.ok) {
        console.error(
          "Mirror Node error:",
          mirrorResponse.status,
          mirrorData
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

      const transaction =
        mirrorData?.transactions?.[0];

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
       * Transaction must be successful
       */

      if (
        transaction.result !==
        "SUCCESS"
      ) {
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
       * Payer must equal connected wallet
       */

      if (
        transaction.payer_account_id !==
        walletAddress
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
       * Quest receiver
       */

      const receiverAccountId =
        "0.0.10297065";

      const transfers =
        transaction.transfers || [];

      const receiverTransfer =
        transfers.find(
          (transfer: any) =>
            transfer.account ===
            receiverAccountId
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
       * 0.01 HBAR =
       * 1,000,000 tinybars
       */

      const requiredTinybars =
        1_000_000;

      if (
        Number(
          receiverTransfer.amount
        ) !== requiredTinybars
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

      console.log(
        "Transaction verification passed."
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