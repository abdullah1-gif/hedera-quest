import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

function generateCode(length = 6) {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  let code = "";

  for (let i = 0; i < length; i++) {
    code += characters.charAt(
      Math.floor(Math.random() * characters.length),
    );
  }

  return code;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const walletAddress = body?.walletAddress;

    if (!walletAddress || typeof walletAddress !== "string") {
      return NextResponse.json(
        {
          error: "Wallet address is required.",
        },
        {
          status: 400,
        },
      );
    }

    // Make sure this wallet actually exists in Hedera Quest.
    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("id, wallet_address")
      .eq("wallet_address", walletAddress)
      .maybeSingle();

    if (userError) {
      console.error("Wallet lookup error:", userError);

      return NextResponse.json(
        {
          error: "Unable to verify wallet.",
        },
        {
          status: 500,
        },
      );
    }

    if (!user) {
      return NextResponse.json(
        {
          error:
            "This wallet is not registered in Hedera Quest yet.",
        },
        {
          status: 404,
        },
      );
    }

    // Invalidate any previous unused codes for this wallet.
    const { error: invalidateError } = await supabaseAdmin
      .from("discord_wallet_links")
      .update({
        used: true,
      })
      .eq("wallet_address", walletAddress)
      .eq("used", false);

    if (invalidateError) {
      console.error(
        "Previous linking-code cleanup error:",
        invalidateError,
      );

      return NextResponse.json(
        {
          error: "Unable to prepare a new linking code.",
        },
        {
          status: 500,
        },
      );
    }

    const code = generateCode(6);

    // Code expires after 10 minutes.
    const expiresAt = new Date(
      Date.now() + 10 * 60 * 1000,
    ).toISOString();

    const { error: insertError } = await supabaseAdmin
      .from("discord_wallet_links")
      .insert({
        code,
        wallet_address: walletAddress,
        used: false,
        expires_at: expiresAt,
      });

    if (insertError) {
      console.error(
        "Linking-code insert error:",
        insertError,
      );

      return NextResponse.json(
        {
          error: "Unable to create linking code.",
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json({
      success: true,
      code,
      expiresAt,
    });
  } catch (error) {
    console.error(
      "Discord wallet linking API error:",
      error,
    );

    return NextResponse.json(
      {
        error: "Something went wrong.",
      },
      {
        status: 500,
      },
    );
  }
}