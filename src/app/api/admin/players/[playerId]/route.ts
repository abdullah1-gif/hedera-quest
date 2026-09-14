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

function calculateLevel(xp: number) {
  if (xp >= 4100) return 10;
  if (xp >= 3250) return 9;
  if (xp >= 2500) return 8;
  if (xp >= 1850) return 7;
  if (xp >= 1300) return 6;
  if (xp >= 850) return 5;
  if (xp >= 500) return 4;
  if (xp >= 250) return 3;
  if (xp >= 100) return 2;

  return 1;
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

    const { searchParams } = new URL(request.url);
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

    const { data: player, error } =
      await supabaseAdmin
        .from("users")
        .select(`
          id,
          wallet_address,
          username,
          xp,
          level,
          reputation,
          avatar_url,
          created_at
        `)
        .eq("id", playerId)
        .maybeSingle();

    if (error) {
      console.error(
        "Admin player details error:",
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

    if (!player) {
      return NextResponse.json(
        {
          success: false,
          message: "Player not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      player,
    });
  } catch (error) {
    console.error(
      "Admin player details API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to load player details.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { playerId } = await context.params;

    const body = await request.json();

    const walletAddress =
      typeof body.walletAddress === "string"
        ? body.walletAddress
        : null;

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

    const action =
      typeof body.action === "string"
        ? body.action
        : "";

    if (
      action !== "update_xp" &&
      action !== "update_reputation"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid player action.",
        },
        { status: 400 }
      );
    }

    const amount = Number(body.amount);

    if (!Number.isFinite(amount)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Amount must be a valid number.",
        },
        { status: 400 }
      );
    }

    if (!Number.isInteger(amount)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Amount must be a whole number.",
        },
        { status: 400 }
      );
    }

    const { data: player, error: playerError } =
      await supabaseAdmin
        .from("users")
        .select(`
          id,
          wallet_address,
          username,
          xp,
          level,
          reputation,
          avatar_url,
          created_at
        `)
        .eq("id", playerId)
        .maybeSingle();

    if (playerError) {
      console.error(
        "Admin player lookup error:",
        playerError
      );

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

    if (action === "update_xp") {
      const currentXp = Number(player.xp) || 0;
      const newXp = Math.max(
        0,
        currentXp + amount
      );

      const newLevel = calculateLevel(newXp);

      const { data: updatedPlayer, error } =
        await supabaseAdmin
          .from("users")
          .update({
            xp: newXp,
            level: newLevel,
          })
          .eq("id", playerId)
          .select(`
            id,
            wallet_address,
            username,
            xp,
            level,
            reputation,
            avatar_url,
            created_at
          `)
          .single();

      if (error) {
        console.error(
          "Admin XP update error:",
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

      return NextResponse.json({
        success: true,
        message:
          amount >= 0
            ? `Added ${amount} XP successfully.`
            : `Removed ${Math.abs(amount)} XP successfully.`,
        player: updatedPlayer,
      });
    }

    if (action === "update_reputation") {
      const currentReputation =
        Number(player.reputation) || 0;

      const newReputation = Math.max(
        0,
        currentReputation + amount
      );

      const { data: updatedPlayer, error } =
        await supabaseAdmin
          .from("users")
          .update({
            reputation: newReputation,
          })
          .eq("id", playerId)
          .select(`
            id,
            wallet_address,
            username,
            xp,
            level,
            reputation,
            avatar_url,
            created_at
          `)
          .single();

      if (error) {
        console.error(
          "Admin reputation update error:",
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

      return NextResponse.json({
        success: true,
        message:
          amount >= 0
            ? `Added ${amount} reputation successfully.`
            : `Removed ${Math.abs(amount)} reputation successfully.`,
        player: updatedPlayer,
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unsupported player action.",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error(
      "Admin player action API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to update player.",
      },
      { status: 500 }
    );
  }
}