import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

function normalizeWallet(wallet: string | null | undefined) {
  return (wallet || "").trim().toLowerCase();
}

function isAdmin(walletAddress: string | null | undefined) {
  const adminWallet = normalizeWallet(
    process.env.ADMIN_WALLET_ADDRESS
  );

  const requestWallet = normalizeWallet(walletAddress);

  return Boolean(
    adminWallet &&
      requestWallet &&
      adminWallet === requestWallet
  );
}

function unauthorizedResponse() {
  const adminWallet = normalizeWallet(
    process.env.ADMIN_WALLET_ADDRESS
  );

  if (!adminWallet) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Admin wallet is not configured on the server.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: "Unauthorized admin access.",
    },
    { status: 401 }
  );
}

type RouteContext = {
  params: Promise<{
    playerId: string;
  }>;
};

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { playerId } = await context.params;

    const { searchParams } =
      new URL(request.url);

    const walletAddress =
      searchParams.get("walletAddress");

    if (!isAdmin(walletAddress)) {
      return unauthorizedResponse();
    }

    if (!playerId?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Player ID is required.",
        },
        { status: 400 }
      );
    }

    // Load player
    const {
      data: player,
      error: playerError,
    } = await supabaseAdmin
      .from("users")
      .select(
        `
        id,
        wallet_address,
        username
        `
      )
      .eq("id", playerId)
      .maybeSingle();

    if (playerError) {
      return NextResponse.json(
        {
          success: false,
          message: playerError.message,
        },
        { status: 500 }
      );
    }

    if (!player) {
      return NextResponse.json(
        {
          success: false,
          message: "Player not found.",
        },
        { status: 404 }
      );
    }

    // Load quest completions
    // IMPORTANT:
    // quest_completions does NOT have created_at.
    // We use completed_at for ordering and display.
    const {
      data: completions,
      error: completionError,
    } = await supabaseAdmin
      .from("quest_completions")
      .select(
        `
        id,
        quest_id,
        completion_period,
        quiz_score,
        quiz_total,
        transaction_id,
        completed_at
        `
      )
      .eq("user_id", playerId)
      .order("completed_at", {
        ascending: false,
      });

    if (completionError) {
      return NextResponse.json(
        {
          success: false,
          message: completionError.message,
        },
        { status: 500 }
      );
    }

    const completionRows =
      completions || [];

    if (completionRows.length === 0) {
      return NextResponse.json({
        success: true,
        player,
        quests: [],
        total: 0,
      });
    }

    // Get unique quest IDs
    const questIds = Array.from(
      new Set(
        completionRows
          .map(
            (completion) =>
              completion.quest_id
          )
          .filter(Boolean)
      )
    );

    let quests: QuestRecord[] = [];

    if (questIds.length > 0) {
      const {
        data: questData,
        error: questError,
      } = await supabaseAdmin
        .from("quests")
        .select(
          `
          id,
          title,
          description,
          category,
          difficulty,
          xp_reward,
          verification_type,
          quest_type,
          is_active,
          available_from,
          available_until
          `
        )
        .in("id", questIds);

      if (questError) {
        return NextResponse.json(
          {
            success: false,
            message: questError.message,
          },
          { status: 500 }
        );
      }

      quests = questData || [];
    }

    const questMap = new Map(
      quests.map((quest) => [
        quest.id,
        quest,
      ])
    );

    const history =
      completionRows.map(
        (completion) => ({
          id: completion.id,
          quest_id:
            completion.quest_id,
          completion_period:
            completion.completion_period,
          quiz_score:
            completion.quiz_score,
          quiz_total:
            completion.quiz_total,
          transaction_id:
            completion.transaction_id,
          completed_at:
            completion.completed_at,
          quest:
            questMap.get(
              completion.quest_id
            ) || null,
        })
      );

    return NextResponse.json({
      success: true,
      player,
      quests: history,
      total: history.length,
    });
  } catch (error) {
    console.error(
      "Player quest history error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to load player quest history.",
      },
      { status: 500 }
    );
  }
}

type QuestRecord = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  difficulty: string | null;
  xp_reward: number | null;
  verification_type: string | null;
  quest_type: string | null;
  is_active: boolean;
  available_from: string | null;
  available_until: string | null;
};