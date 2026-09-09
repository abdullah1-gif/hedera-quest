"use server";

import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function checkAnswer(
  questId: string,
  questionId: string,
  selectedOption: string,
  walletAddress: string
) {
  console.log("========== CHECK ANSWER ==========");
  console.log("questId:", questId);
  console.log("questionId:", questionId);
  console.log("selectedOption:", selectedOption);
  console.log("walletAddress:", walletAddress);

  try {
    const cleanQuestId = questId.trim();
    const cleanQuestionId = questionId.trim();
    const cleanOption = selectedOption.trim().toUpperCase();
    const cleanWallet = walletAddress.trim();

    if (
      !cleanQuestId ||
      !cleanQuestionId ||
      !cleanOption ||
      !cleanWallet
    ) {
      console.log("❌ Missing required data");

      return {
        success: false,
        correct: false,
        message: "Required quiz information is missing.",
      };
    }

    console.log("1️⃣ Looking for user...");

    const { data: user, error: userError } =
      await supabaseAdmin
        .from("users")
        .select("id")
        .eq("wallet_address", cleanWallet)
        .single();

    console.log("user:", user);
    console.log("userError:", userError);

    if (userError || !user) {
      return {
        success: false,
        correct: false,
        message: "User not found.",
      };
    }

    console.log("2️⃣ Looking for question...");

    const { data: question, error: questionError } =
      await supabaseAdmin
        .from("quest_questions")
        .select("id, quest_id, correct_option")
        .eq("id", cleanQuestionId)
        .eq("quest_id", cleanQuestId)
        .single();

    console.log("question:", question);
    console.log("questionError:", questionError);

    if (questionError || !question) {
      return {
        success: false,
        correct: false,
        message: "Question could not be verified.",
      };
    }

    const isCorrect =
      question.correct_option.toUpperCase() ===
      cleanOption;

    console.log("3️⃣ Answer result:", isCorrect);

    console.log("4️⃣ Saving quiz attempt...");

    const { data: attempt, error: attemptError } =
      await supabaseAdmin
        .from("quiz_attempts")
        .upsert(
          {
            user_id: user.id,
            quest_id: cleanQuestId,
            question_id: cleanQuestionId,
            selected_option: cleanOption,
            is_correct: isCorrect,
          },
          {
            onConflict:
              "user_id,quest_id,question_id",
          }
        )
        .select()
        .single();

    console.log("attempt:", attempt);
    console.log("attemptError:", attemptError);

    if (attemptError) {
      return {
        success: false,
        correct: false,
        message:
          "Unable to save quiz attempt: " +
          attemptError.message,
      };
    }

    console.log("✅ QUIZ ATTEMPT SAVED");
    console.log("================================");

    return {
      success: true,
      correct: isCorrect,
      message: isCorrect
        ? "Correct answer!"
        : "That's not the correct answer.",
    };
  } catch (error) {
    console.error("❌ CHECK ANSWER ERROR:", error);

    return {
      success: false,
      correct: false,
      message: "Unable to verify the answer.",
    };
  }
}