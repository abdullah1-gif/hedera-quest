import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

type PlayerRow = {
  id: string;
  wallet_address: string;
  username: string | null;
  xp: number;
  level: number;
  reputation: number;
  avatar_url: string | null;
  created_at: string;
};

function normalizeWallet(wallet: string | null | undefined) {
  return (wallet || "").trim().toLowerCase();
}

function isAdmin(walletAddress: string | null | undefined) {
  const configuredAdmin = normalizeWallet(
    process.env.ADMIN_WALLET_ADDRESS
  );

  const requestWallet = normalizeWallet(walletAddress);

  if (!configuredAdmin || !requestWallet) {
    return false;
  }

  return configuredAdmin === requestWallet;
}

function unauthorizedResponse() {
  const configuredAdmin = normalizeWallet(
    process.env.ADMIN_WALLET_ADDRESS
  );

  if (!configuredAdmin) {
    return NextResponse.json(
      {
        success: false,
        message: "Admin wallet is not configured on the server.",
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

const playerSelect = `
  id,
  wallet_address,
  username,
  xp,
  level,
  reputation,
  avatar_url,
  created_at
`;

/**
 * GET /api/admin/players
 *
 * Query params:
 * walletAddress - admin wallet address
 * search        - optional username or wallet search
 * playerId      - optional specific player ID
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const walletAddress = searchParams.get("walletAddress");
    const search = searchParams.get("search")?.trim() || "";
    const playerId = searchParams.get("playerId")?.trim() || "";

    if (!isAdmin(walletAddress)) {
      return unauthorizedResponse();
    }

    // Fetch one specific player
    if (playerId) {
      const { data, error } = await supabaseAdmin
        .from("users")
        .select(playerSelect)
        .eq("id", playerId)
        .maybeSingle();

      if (error) {
        console.error("Admin player fetch error:", error);

        return NextResponse.json(
          {
            success: false,
            message: error.message,
          },
          { status: 500 }
        );
      }

      if (!data) {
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
        player: data as PlayerRow,
      });
    }

    // Fetch all players
    let query = supabaseAdmin
      .from("users")
      .select(playerSelect)
      .order("xp", { ascending: false })
      .order("created_at", { ascending: false });

    // Search username or wallet address
    if (search) {
      const escapedSearch = search.replace(/[%_]/g, "\\$&");

      query = query.or(
        `username.ilike.%${escapedSearch}%,wallet_address.ilike.%${escapedSearch}%`
      );
    }

    const { data, error } = await query;

    if (error) {
      console.error("Admin players fetch error:", error);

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
      players: (data || []) as PlayerRow[],
      total: data?.length || 0,
    });
  } catch (error) {
    console.error("Admin players API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to load players.",
      },
      { status: 500 }
    );
  }
}