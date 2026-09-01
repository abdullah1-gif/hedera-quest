"use server";

import { supabase } from "@/lib/supabase";

export async function checkAnswer(
  questId: string,
  questionId: string,
  selectedOption: string
) {
  const { data: question, error } = await supabase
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