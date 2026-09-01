import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { data, error } = await supabase.rpc(
      "get_leaderboard",
      {
        leaderboard_limit: 100,
      }
    );

    if (error) {
      console.error("Leaderboard error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Could not load leaderboard.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      leaderboard: data ?? [],
    });
  } catch (error) {
    console.error("Leaderboard API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}