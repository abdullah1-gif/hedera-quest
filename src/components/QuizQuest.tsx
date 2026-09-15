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
      setMessage("Wrong answer. Please try again.");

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
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0a0c11]/80 p-8 text-center shadow-2xl shadow-black/20 backdrop-blur-xl">
        <div className="pointer-events-none absolute left-1/2 top-0 h-32 w-64 -translate-x-1/2 rounded-full bg-cyan-500/[0.08] blur-[80px]" />

        <div className="relative">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06]">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />
          </div>

          <p className="mt-4 text-sm font-medium text-slate-400">
            Loading quiz...
          </p>
        </div>
      </div>
    );
  }

  if (message && questions.length === 0) {
    return (
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-red-400/15 bg-red-500/[0.06] p-7 backdrop-blur-xl">
        <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-red-500/[0.06] blur-[70px]" />

        <div className="relative">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-red-400/15 bg-red-400/[0.06]">
            <span className="text-lg">!</span>
          </div>

          <p className="mt-4 text-sm leading-6 text-red-300">
            {message}
          </p>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-cyan-400/15 bg-[#0a0c11]/85 p-8 text-center shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-10">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-100px] h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-500/[0.09] blur-[100px]" />
          <div className="absolute bottom-[-120px] left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-500/[0.07] blur-[100px]" />
        </div>

        <div className="relative">
          {levelUp && newLevel !== null ? (
            <>
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-yellow-400/20 bg-yellow-400/[0.07] text-4xl shadow-lg shadow-yellow-500/[0.05]">
                🏆
              </div>

              <p className="mt-6 text-[11px] font-black uppercase tracking-[0.35em] text-yellow-400">
                Level Up
              </p>

              {previousLevel !== null && (
                <p className="mt-3 text-base font-semibold text-slate-500">
                  Level {previousLevel}{" "}
                  <span className="mx-2 text-slate-700">
                    →
                  </span>
                  Level {newLevel}
                </p>
              )}

              <h2 className="mt-3 bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-3xl font-black tracking-tight text-transparent sm:text-4xl">
                {getLevelTitle(newLevel)}
              </h2>

              {xpEarned !== null && (
                <div className="mt-7 inline-flex rounded-full border border-cyan-400/15 bg-cyan-400/[0.07] px-6 py-3">
                  <span className="text-sm font-black text-cyan-300">
                    +{xpEarned} XP
                  </span>
                </div>
              )}

              <p className="mt-6 text-sm text-slate-400">
                Daily quest completed successfully.
              </p>
            </>
          ) : (
            <>
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/15 bg-cyan-400/[0.06] text-4xl">
                🎉
              </div>

              <h2 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Daily Quest Complete
              </h2>

              {xpEarned !== null && (
                <div className="mt-6 inline-flex rounded-full border border-cyan-400/15 bg-cyan-400/[0.07] px-6 py-3">
                  <span className="text-sm font-black text-cyan-300">
                    +{xpEarned} XP
                  </span>
                </div>
              )}

              <p className="mt-6 text-sm leading-6 text-slate-500">
                Come back tomorrow for another daily quest.
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  if (!question) {
    return (
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-yellow-400/15 bg-yellow-500/[0.05] p-7 backdrop-blur-xl">
        <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-yellow-500/[0.06] blur-[70px]" />

        <div className="relative">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-yellow-400/15 bg-yellow-400/[0.06]">
            <span className="text-lg text-yellow-400">
              ?
            </span>
          </div>

          <p className="mt-4 text-sm leading-6 text-yellow-300">
            No questions are configured for this quest yet.
          </p>
        </div>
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
    <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0a0c11]/80 shadow-2xl shadow-black/20 backdrop-blur-xl">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[15%] top-[-120px] h-64 w-64 rounded-full bg-cyan-500/[0.045] blur-[100px]" />
        <div className="absolute right-[-80px] top-[35%] h-72 w-72 rounded-full bg-purple-500/[0.04] blur-[110px]" />
      </div>

      <div className="relative p-5 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />

              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400">
                Daily Quiz
              </p>
            </div>

            <h2 className="mt-2 text-xl font-black tracking-tight text-white sm:text-2xl">
              Daily Hedera Basics Test
            </h2>
          </div>

          <div className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.035] px-3.5 py-2 text-xs font-bold text-slate-400">
            <span className="text-white">
              {currentQuestion + 1}
            </span>
            <span className="mx-1 text-slate-700">
              /
            </span>
            {questions.length}
          </div>
        </div>

        {/* Progress */}
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 transition-all duration-500"
            style={{
              width: `${
                ((currentQuestion + 1) /
                  questions.length) *
                100
              }%`,
            }}
          />
        </div>

        {/* Question */}
        <div className="mt-8">
          <p className="text-lg font-semibold leading-8 tracking-[-0.01em] text-slate-100 sm:text-xl">
            {question.question}
          </p>
        </div>

        {/* Options */}
        <div className="mt-7 grid gap-3">
          {options.map((option) => {
            const isSelected =
              selectedAnswer === option.key;

            const isCorrect =
              isSelected &&
              message === "Correct! ✓";

            const isWrong =
              isSelected &&
              message ===
                "Wrong answer. Please try again.";

            return (
              <button
                key={option.key}
                type="button"
                onClick={() =>
                  handleAnswer(option.key)
                }
                disabled={submitting}
                className={`group relative w-full overflow-hidden rounded-2xl border px-4 py-4 text-left transition-all duration-200 sm:px-5 ${
                  isCorrect
                    ? "border-cyan-400/30 bg-cyan-400/[0.08]"
                    : isWrong
                    ? "border-red-400/30 bg-red-400/[0.07]"
                    : isSelected
                    ? "border-white/20 bg-white/[0.08]"
                    : "border-white/[0.08] bg-white/[0.025] hover:-translate-y-0.5 hover:border-cyan-400/20 hover:bg-white/[0.05]"
                } disabled:cursor-not-allowed disabled:hover:translate-y-0`}
              >
                <div className="relative flex items-start gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-black transition ${
                      isCorrect
                        ? "border-cyan-400/30 bg-cyan-400/[0.1] text-cyan-300"
                        : isWrong
                        ? "border-red-400/30 bg-red-400/[0.1] text-red-300"
                        : "border-white/[0.08] bg-white/[0.035] text-slate-500 group-hover:border-cyan-400/20 group-hover:text-cyan-300"
                    }`}
                  >
                    {option.key}
                  </span>

                  <span className="pt-1 text-sm font-medium leading-6 text-slate-200 sm:text-[15px]">
                    {option.text}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {message && (
          <div
            className={`mt-5 rounded-2xl border p-4 ${
              message === "Correct! ✓"
                ? "border-cyan-400/15 bg-cyan-400/[0.05]"
                : message ===
                  "Wrong answer. Please try again."
                ? "border-red-400/15 bg-red-400/[0.05]"
                : "border-white/[0.08] bg-white/[0.03]"
            }`}
          >
            <p
              className={`text-sm font-semibold ${
                message === "Correct! ✓"
                  ? "text-cyan-300"
                  : message ===
                    "Wrong answer. Please try again."
                  ? "text-red-300"
                  : "text-slate-300"
              }`}
            >
              {message}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}