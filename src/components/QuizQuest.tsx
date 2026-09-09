"use client";

import { useEffect, useState } from "react";
import { getLevelTitle } from "@/lib/levelTitles";

type Question = {
  id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
};

type QuizQuestProps = {
  questId: string;
};

export default function QuizQuest({
  questId,
}: QuizQuestProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);

  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const [levelUp, setLevelUp] = useState(false);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [newLevel, setNewLevel] = useState<number | null>(null);

  useEffect(() => {
    async function loadQuestions() {
      try {
        const response = await fetch(
          `/api/quest-questions?questId=${questId}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          setMessage(
            data.message || "Unable to load quiz questions."
          );
          return;
        }

        setQuestions(data.questions || []);
      } catch (error) {
        console.error("Quiz loading error:", error);
        setMessage("Unable to load quiz questions.");
      } finally {
        setLoading(false);
      }
    }

    loadQuestions();
  }, [questId]);

  async function handleAnswer(answer: string) {
    if (submitting || completed) {
      return;
    }

    const question = questions[currentQuestion];

    if (!question) {
      return;
    }

    setSelectedAnswer(answer);
    setMessage("");

    /*
     * Wrong answer
     */
    if (
      answer.toUpperCase() !==
      question.correct_option.toUpperCase()
    ) {
      setMessage(
        "Wrong answer. Please try again."
      );

      setTimeout(() => {
        setSelectedAnswer("");
        setMessage("");
      }, 1200);

      return;
    }

    /*
     * Correct answer
     */
    if (currentQuestion < questions.length - 1) {
      setMessage("Correct! ✓");

      setTimeout(() => {
        setCurrentQuestion((previous) => previous + 1);
        setSelectedAnswer("");
        setMessage("");
      }, 700);

      return;
    }

    /*
     * All questions answered correctly.
     * Now complete the quest.
     */
    await completeQuest();
  }

  async function completeQuest() {
    setSubmitting(true);

    try {
      const walletAddress = localStorage.getItem(
        "hedera_wallet_address"
      );

      if (!walletAddress) {
        setMessage(
          "Please connect your HashPack wallet first."
        );
        return;
      }

      const response = await fetch(
        "/api/complete-quest",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            questId,
          }),
        }
      );

      const data = await response.json();

      console.log(
        "Quiz quest completion:",
        data
      );

      if (!response.ok || !data.success) {
        setMessage(
          data.message ||
            "Quest completion failed."
        );
        return;
      }

      setXpEarned(data.xp_earned);

      setPreviousLevel(data.previous_level);

      setNewLevel(data.new_level);

      if (data.level_up) {
        setLevelUp(true);
      }

      setCompleted(true);

      setMessage(
        data.message ||
          `Quest completed successfully! +${data.xp_earned} XP`
      );
    } catch (error) {
      console.error(
        "Quiz completion error:",
        error
      );

      setMessage(
        "Something went wrong while completing the quest."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-8 text-center">
        <p className="text-slate-400">
          Loading quiz...
        </p>
      </div>
    );
  }

  if (message && questions.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
        <p className="text-red-400">
          {message}
        </p>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="mt-8 rounded-2xl border border-green-500/30 bg-green-500/10 p-8 text-center">

        {levelUp && newLevel !== null ? (
          <>
            <div className="text-6xl">
              🏆
            </div>

            <p className="mt-5 text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">
              Level Up!
            </p>

            {previousLevel !== null && (
              <p className="mt-3 text-lg font-semibold text-slate-400">
                Level {previousLevel} → Level {newLevel}
              </p>
            )}

            <h2 className="mt-2 text-4xl font-black">
              {getLevelTitle(newLevel)}
            </h2>

            {xpEarned !== null && (
              <div className="mt-6 inline-flex rounded-full border border-green-500/20 bg-green-500/10 px-5 py-2.5">
                <span className="font-bold text-green-400">
                  +{xpEarned} XP
                </span>
              </div>
            )}

            <p className="mt-5 text-green-400">
              Daily quest completed successfully!
            </p>
          </>
        ) : (
          <>
            <div className="text-5xl">
              🎉
            </div>

            <h2 className="mt-5 text-3xl font-bold">
              Daily Quest Complete!
            </h2>

            {xpEarned !== null && (
              <p className="mt-4 text-xl font-bold text-green-400">
                +{xpEarned} XP
              </p>
            )}

            <p className="mt-3 text-slate-400">
              Come back tomorrow for another daily quest.
            </p>
          </>
        )}
      </div>
    );
  }

  const question = questions[currentQuestion];

  if (!question) {
    return (
      <div className="mt-8 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-6">
        <p className="text-yellow-400">
          No questions are configured for this quest yet.
        </p>
      </div>
    );
  }

  const options = [
    {
      key: "A",
      text: question.option_a,
    },
    {
      key: "B",
      text: question.option_b,
    },
    {
      key: "C",
      text: question.option_c,
    },
    {
      key: "D",
      text: question.option_d,
    },
  ];

  return (
    <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">

      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Daily Quiz
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            Daily Hedera Basics Test
          </h2>
        </div>

        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
          {currentQuestion + 1} / {questions.length}
        </div>
      </div>

      <div className="mt-8">
        <p className="text-lg font-semibold leading-7">
          {question.question}
        </p>
      </div>

      <div className="mt-6 grid gap-3">
        {options.map((option) => {
          const isSelected =
            selectedAnswer === option.key;

          return (
            <button
              key={option.key}
              type="button"
              onClick={() =>
                handleAnswer(option.key)
              }
              disabled={submitting}
              className={`w-full rounded-xl border px-5 py-4 text-left transition ${
                isSelected
                  ? "border-white/40 bg-white/10"
                  : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
              } disabled:cursor-not-allowed disabled:opacity-70`}
            >
              <span className="mr-3 font-bold text-slate-400">
                {option.key}.
              </span>

              <span className="text-white">
                {option.text}
              </span>
            </button>
          );
        })}
      </div>

      {message && (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm text-slate-300">
            {message}
          </p>
        </div>
      )}

    </div>
  );
}