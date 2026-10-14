
import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = body?.token;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return NextResponse.json(
        { error: "Invalid verification link." },
        { status: 400 }
      );
    }

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const { data: session, error } = await supabaseAdmin
      .from("discord_verification_sessions")
      .select("discord_user_id, discord_username, used, expires_at")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (error) {
      console.error("Discord session lookup failed:", error);

      return NextResponse.json(
        { error: "Unable to check verification session." },
        { status: 500 }
      );
    }

    if (!session || session.used) {
      return NextResponse.json(
        { error: "Invalid or already-used verification link." },
        { status: 400 }
      );
    }

    if (new Date(session.expires_at).getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "Verification link expired. Run !verify again in Discord." },
        { status: 410 }
      );
    }

    return NextResponse.json({
      valid: true,
      message: "Verification session is valid.",
    });
  } catch (error) {
    console.error("Discord session-info error:", error);

    return NextResponse.json(
      { error: "Unexpected server error." },
      { status: 500 }
    );
  }
}
