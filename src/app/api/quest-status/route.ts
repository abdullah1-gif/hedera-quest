import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

function getCurrentCompletionPeriod(
  questType: string
): string {
  const now = new Date();

  // DAILY
  // Daily resets at 5:00 AM Pakistan time.
  // 5:00 AM PKT = 00:00 UTC.
  if (questType === "daily") {
    const year = now.getUTCFullYear();

    const month = String(
      now.getUTCMonth() + 1
    ).padStart(2, "0");

    const day = String(
      now.getUTCDate()
    ).padStart(2, "0");

    return `daily:${year}-${month}-${day}`;
  }

  // WEEKLY
  if (questType === "weekly") {
    const date = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
      )
    );

    const day =
      date.getUTCDay() || 7;

    date.setUTCDate(
      date.getUTCDate() + 4 - day
    );

    const isoYear =
      date.getUTCFullYear();

    const yearStart = new Date(
      Date.UTC(isoYear, 0, 1)
    );

    const weekNumber = Math.ceil(
      (
        (
          date.getTime() -
          yearStart.getTime()
        ) /
          86400000 +
          1
      ) / 7
    );

    return `weekly:${isoYear}-W${String(
      weekNumber
    ).padStart(2, "0")}`;
  }

  // PERMANENT
  return "permanent";
}

export async function POST(
  request: Request
) {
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

    console.log(
      "========== QUEST STATUS =========="
    );

    console.log(
      "Wallet:",
      walletAddress
    );

    console.log(
      "Quest:",
      questId
    );

    if (!walletAddress || !questId) {
      return NextResponse.json(
        {
          success: false,
          completed: false,
          message:
            "Wallet address and quest ID are required.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // 1. Find user
    // --------------------------------------------------

    const {
      data: user,
      error: userError,
    } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq(
        "wallet_address",
        walletAddress
      )
      .maybeSingle();

    if (userError) {
      console.error(
        "Quest status user error:",
        userError
      );

      return NextResponse.json(
        {
          success: false,
          completed: false,
          message:
            "Unable to find user.",
        },
        { status: 500 }
      );
    }

    if (!user) {
      return NextResponse.json({
        success: true,
        completed: false,
        message: "User not found.",
      });
    }

    // --------------------------------------------------
    // 2. Get quest type
    // --------------------------------------------------

    const {
      data: quest,
      error: questError,
    } = await supabaseAdmin
      .from("quests")
      .select(
        "id, quest_type, is_active"
      )
      .eq("id", questId)
      .maybeSingle();

    if (questError) {
      console.error(
        "Quest status quest error:",
        questError
      );

      return NextResponse.json(
        {
          success: false,
          completed: false,
          message:
            "Unable to find quest.",
        },
        { status: 500 }
      );
    }

    if (!quest) {
      return NextResponse.json(
        {
          success: false,
          completed: false,
          message: "Quest not found.",
        },
        { status: 404 }
      );
    }

    // --------------------------------------------------
    // 3. Calculate current completion period
    // --------------------------------------------------

    const completionPeriod =
      getCurrentCompletionPeriod(
        quest.quest_type
      );

    console.log(
      "Quest type:",
      quest.quest_type
    );

    console.log(
      "Current completion period:",
      completionPeriod
    );

    // --------------------------------------------------
    // 4. Check completion
    // --------------------------------------------------

    const {
      data: completion,
      error: completionError,
    } = await supabaseAdmin
      .from("quest_completions")
      .select(
        "id, completed_at, completion_period"
      )
      .eq(
        "user_id",
        user.id
      )
      .eq(
        "quest_id",
        questId
      )
      .eq(
        "completion_period",
        completionPeriod
      )
      .maybeSingle();

    if (completionError) {
      console.error(
        "Quest status completion error:",
        completionError
      );

      return NextResponse.json(
        {
          success: false,
          completed: false,
          message:
            "Unable to check quest completion.",
        },
        { status: 500 }
      );
    }

    const completed =
      Boolean(completion);

    console.log(
      "Completion found:",
      completed
    );

    console.log(
      "================================="
    );

    return NextResponse.json({
      success: true,
      completed,
      questType: quest.quest_type,
      completionPeriod,
      completion: completion || null,
    });
  } catch (error) {
    console.error(
      "Quest status API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        completed: false,
        message:
          "Something went wrong.",
      },
      { status: 500 }
    );
  }
}