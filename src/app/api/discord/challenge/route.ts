
import { NextResponse } from "next/server";
import crypto from "crypto";
import { AccountId } from "@hiero-ledger/sdk";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const walletAddress = body?.walletAddress;
    const token = body?.token;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return NextResponse.json(
        { error: "A valid Discord verification session is required." },
        { status: 401 },
      );
    }

    if (
      typeof walletAddress !== "string" ||
      !walletAddress.trim()
    ) {
      return NextResponse.json(
        { error: "Wallet address is required." },
        { status: 400 },
      );
    }

    let normalizedWalletAddress: string;

    try {
      normalizedWalletAddress =
        AccountId.fromString(walletAddress).toString();
    } catch {
      return NextResponse.json(
        { error: "Invalid Hedera wallet address." },
        { status: 400 },
      );
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const { data: session, error: sessionError } =
      await supabaseAdmin
        .from("discord_verification_sessions")
        .select(
          "id, discord_user_id, discord_username, used, expires_at",
        )
        .eq("token_hash", tokenHash)
        .eq("used", false)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();

    if (sessionError) {
      console.error("Discord session lookup error:", sessionError);

      return NextResponse.json(
        { error: "Unable to validate the verification session." },
        { status: 500 },
      );
    }

    if (!session) {
      return NextResponse.json(
        { error: "This verification link is invalid, expired, or already used. Run !verify in Discord to get a new one." },
        { status: 401 },
      );
    }

    const { data: user, error: userError } =
      await supabaseAdmin
        .from("users")
        .select("id, wallet_address")
        .eq("wallet_address", normalizedWalletAddress)
        .maybeSingle();

    if (userError) {
      console.error("Challenge wallet lookup error:", userError);

      return NextResponse.json(
        { error: "Unable to verify the wallet." },
        { status: 500 },
      );
    }

    if (!user) {
      return NextResponse.json(
        { error: "This wallet is not registered in Hedera Quest yet." },
        { status: 404 },
      );
    }

    const challenge = crypto
      .randomBytes(32)
      .toString("hex");

    const expiresAt = new Date(
      Math.min(
        Date.now() + 5 * 60 * 1000,
        new Date(session.expires_at).getTime(),
      ),
    ).toISOString();

    const { error: insertError } =
      await supabaseAdmin
        .from("discord_link_challenges")
        .insert({
          challenge,
          wallet_address: normalizedWalletAddress,
          verification_session_id: session.id,
          used: false,
          expires_at: expiresAt,
        });

    if (insertError) {
      console.error("Discord challenge database error:", insertError);

      return NextResponse.json(
        { error: "Unable to create verification challenge." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      challenge,
      expiresAt,
    });
  } catch (error) {
    console.error("Discord challenge error:", error);

    return NextResponse.json(
      { error: "Unable to create verification challenge." },
      { status: 500 },
    );
  }
}
