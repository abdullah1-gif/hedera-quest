import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const walletAddress = body.walletAddress;
    const questId = body.questId;
    const transactionId = body.transactionId;

    if (!walletAddress || !questId) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet address and quest ID are required.",
        },
        { status: 400 }
      );
    }

    // Get the user's current level before completing the quest
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("level")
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

    const previousLevel = user.level;

    const { data, error } = await supabase.rpc("complete_quest", {
      p_wallet_address: walletAddress,
      p_quest_id: questId,
      p_transaction_id: transactionId || null,
    });

    if (error) {
      console.error("Supabase RPC error:", error);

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
          message: "No completion result returned.",
        },
        { status: 500 }
      );
    }

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: result.message,
          xp_earned: result.xp_earned,
          new_xp: result.new_xp,
          new_level: result.new_level,
          previous_level: previousLevel,
          level_up: false,
        },
        { status: 400 }
      );
    }

    const levelUp = result.new_level > previousLevel;

    return NextResponse.json({
      success: true,
      message: result.message,
      xp_earned: result.xp_earned,
      new_xp: result.new_xp,
      new_level: result.new_level,
      previous_level: previousLevel,
      level_up: levelUp,
    });
  } catch (error) {
    console.error("Complete quest API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}