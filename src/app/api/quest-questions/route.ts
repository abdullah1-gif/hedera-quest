import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const questId = searchParams.get("questId")?.trim();

    if (!questId) {
      return NextResponse.json(
        {
          success: false,
          message: "Quest ID is required.",
        },
        { status: 400 }
      );
    }

    const { data: questions, error } =
      await supabaseAdmin
        .from("quest_questions")
        .select(
          "id, question, option_a, option_b, option_c, option_d, correct_option"
        )
        .eq("quest_id", questId)
        .order("created_at", {
          ascending: true,
        });

    if (error) {
      console.error(
        "Quest questions error:",
        error
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to load quest questions.",
        },
        { status: 500 }
      );
    }

    if (!questions || questions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No questions found for this quest.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      questions,
    });
  } catch (error) {
    console.error(
      "Quest questions API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}