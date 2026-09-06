"use server";

import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function checkAnswer(
  questId: string,
  questionId: string,
  selectedOption: string
) {
  const { data: question, error } = await supabaseAdmin
    .from("quest_questions")
    .select("correct_option")
    .eq("id", questionId)
    .eq("quest_id", questId)
    .single();

  if (error || !question) {
    return {
      success: false,
      correct: false,
      message: "Question could not be verified.",
    };
  }

  const isCorrect =
    question.correct_option === selectedOption;

  return {
    success: true,
    correct: isCorrect,
    message: isCorrect
      ? "Correct answer!"
      : "That's not the correct answer.",
  };
}