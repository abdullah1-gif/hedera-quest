"use client";

import { useState } from "react";
import { getLevelTitle } from "@/lib/levelTitles";
import { checkAnswer } from "./actions";
import TransactionQuest from "./TransactionQuest";
import TaskQuest from "./TaskQuest";

type Question = {
  id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
};

type QuizProps = {
  questions: Question[];
  questId: string;
  verificationType: string;
};

export default function Quiz({
  questions,
  questId,
  verificationType,
}: QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] =
    useState<string | null>(null);

  const [result, setResult] = useState<
    "correct" | "incorrect" | null
  >(null);

  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const [completionLoading, setCompletionLoading] =
    useState(false);

  const [completionError, setCompletionError] =
    useState<string | null>(null);

  const [completionMessage, setCompletionMessage] =
    useState<string | null>(null);

  const [levelUp, setLevelUp] = useState(false);
  const [newLevel, setNewLevel] =
    useState<number | null>(null);
  const [previousLevel, setPreviousLevel] =
    useState<number | null>(null);
  const [xpEarned, setXpEarned] =
    useState<number | null>(null);

  const currentQuestion = questions[currentIndex];

  /*
   * Special quest types
   */

  if (
    verificationType === "transaction" ||
    verificationType === "nft" ||
    verificationType === "explorer" ||
    verificationType === "defi"
  ) {
    if (verificationType === "transaction") {
      return <TransactionQuest questId={questId} />;
    }

    return (
      <TaskQuest
        questId={questId}
        verificationType={verificationType}
      />
    );
  }

  /*
   * Empty quiz
   */

  if (questions.length === 0) {
    return (
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-yellow-400/15 bg-[#0a0c11]/85 p-7 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-yellow-400/[0.06] blur-[90px]" />

        <div className="relative">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-yellow-400/15 bg-yellow-400/[0.06] text-lg text-yellow-400">
            !
          </div>

          <h3 className="mt-5 text-xl font-black tracking-tight text-white">
            No questions available
          </h3>

          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
            This quest does not have any quiz questions yet.
          </p>
        </div>
      </div>
    );
  }

  /*
   * Invalid question
   */

  if (!currentQuestion) {
    return (
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-red-400/15 bg-[#0a0c11]/85 p-7 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
        <div className="pointer-events-none absolute right-0 top-0 h-52 w-52 rounded-full bg-red-500/[0.05] blur-[90px]" />

        <div className="relative">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/15 bg-red-400/[0.06] text-lg text-red-400">
            !
          </div>

          <h3 className="mt-5 text-xl font-black tracking-tight text-white">
            Unable to load question
          </h3>

          <button
            onClick={() => {
              setCurrentIndex(0);
              setSelectedOption(null);
              setResult(null);
              setScore(0);
              setFinished(false);
            }}
            className="mt-6 rounded-2xl bg-white px-6 py-3.5 text-sm font-black text-slate-950 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-200"
          >
            Restart Quest
          </button>
        </div>
      </div>
    );
  }

  const options = [
    {
      key: "A",
      text: currentQuestion.option_a,
    },
    {
      key: "B",
      text: currentQuestion.option_b,
    },
    {
      key: "C",
      text: currentQuestion.option_c,
    },
    {
      key: "D",
      text: currentQuestion.option_d,
    },
  ];

  /*
   * Submit answer
   */

  async function submitAnswer() {
    if (!selectedOption || loading) {
      return;
    }

    setLoading(true);
    setCompletionError(null);

    const walletAddress = localStorage.getItem(
      "hedera_wallet_address"
    );

    if (!walletAddress) {
      setLoading(false);
      setCompletionError(
        "Please connect your wallet first."
      );
      return;
    }

    const response = await checkAnswer(
      questId,
      currentQuestion.id,
      selectedOption,
      walletAddress
    );

    if (response.correct) {
      setResult("correct");
      setScore((previous) => previous + 1);
    } else {
      setResult("incorrect");
    }

    setLoading(false);
  }

  /*
   * Try current question again
   */

  function tryAgain() {
    setSelectedOption(null);
    setResult(null);
    setCompletionError(null);
  }

  /*
   * Complete quest
   */

  async function completeQuest() {
    try {
      setCompletionLoading(true);
      setCompletionError(null);

      const walletAddress = localStorage.getItem(
        "hedera_wallet_address"
      );

      if (!walletAddress) {
        setCompletionError(
          "Please connect your wallet first."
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
            quizScore: score,
            quizTotal: questions.length,
          }),
        }
      );

      const data = await response.json();

      if (!data.success) {
        setCompletionError(
          data.message ||
            "Quest completion failed."
        );
        return;
      }

      setCompletionMessage(
        data.message ||
          "Quest completed successfully!"
      );

      setXpEarned(data.xp_earned);

      if (data.level_up) {
        setLevelUp(true);
        setPreviousLevel(data.previous_level);
        setNewLevel(data.new_level);
      }

      setFinished(true);
    } catch (error) {
      console.error(
        "Quest completion error:",
        error
      );

      setCompletionError(
        "Something went wrong while completing the quest."
      );
    } finally {
      setCompletionLoading(false);
    }
  }

  /*
   * Next question
   */

  async function nextQuestion() {
    setCompletionError(null);

    if (currentIndex === questions.length - 1) {
      await completeQuest();
      return;
    }

    setCurrentIndex((previous) =>
      Math.min(
        previous + 1,
        questions.length - 1
      )
    );

    setSelectedOption(null);
    setResult(null);
  }

  /*
   * Restart entire quest
   */

  function restartQuest() {
    setCurrentIndex(0);
    setSelectedOption(null);
    setResult(null);
    setScore(0);
    setFinished(false);
    setCompletionMessage(null);
    setCompletionError(null);
    setLevelUp(false);
    setNewLevel(null);
    setPreviousLevel(null);
    setXpEarned(null);
  }

  /*
   * COMPLETION SCREEN
   */

  if (finished) {
    return (
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0a0c11]/90 shadow-2xl shadow-black/30 backdrop-blur-xl">
        {/* Ambient background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-cyan-500/[0.07] blur-[110px]" />

          <div className="absolute bottom-[-180px] left-[-120px] h-[360px] w-[360px] rounded-full bg-purple-500/[0.06] blur-[110px]" />

          <div className="absolute bottom-[-180px] right-[-120px] h-[360px] w-[360px] rounded-full bg-blue-500/[0.05] blur-[110px]" />
        </div>

        <div className="relative p-5 sm:p-10">
          {/* Top decorative line */}
          <div className="mb-8 flex items-center justify-center gap-3">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-white/15 sm:w-20" />

            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 sm:text-xs sm:tracking-[0.4em]">
              Mission Complete
            </div>

            <div className="h-px w-12 bg-gradient-to-l from-transparent to-white/15 sm:w-20" />
          </div>

          {/* LEVEL UP */}
          {levelUp && newLevel ? (
            <div className="relative overflow-hidden rounded-3xl border border-yellow-400/15 bg-gradient-to-br from-yellow-400/[0.08] via-white/[0.025] to-transparent p-6 sm:p-10">
              <div className="pointer-events-none absolute left-1/2 top-[-100px] h-64 w-64 -translate-x-1/2 rounded-full bg-yellow-400/[0.06] blur-[90px]" />

              {/* Trophy */}
              <div className="relative flex justify-center">
                <div className="flex h-20 w-20 animate-[bounce_1s_ease-in-out_2] items-center justify-center rounded-3xl border border-yellow-400/20 bg-yellow-400/[0.07] text-4xl shadow-[0_0_60px_rgba(250,204,21,0.10)] sm:h-24 sm:w-24 sm:text-5xl">
                  🏆
                </div>
              </div>

              <p className="mt-7 text-center text-[10px] font-black uppercase tracking-[0.3em] text-yellow-400 sm:text-xs sm:tracking-[0.4em]">
                Level Up
              </p>

              {previousLevel !== null && (
                <div className="mt-4 flex items-center justify-center gap-2 sm:gap-3">
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-1.5 text-xs font-semibold text-slate-500 sm:px-4 sm:py-2 sm:text-sm">
                    Level {previousLevel}
                  </span>

                  <span className="text-lg font-bold text-yellow-400 sm:text-xl">
                    →
                  </span>

                  <span className="rounded-full border border-yellow-400/15 bg-yellow-400/[0.07] px-3 py-1.5 text-xs font-black text-yellow-300 sm:px-4 sm:py-2 sm:text-sm">
                    Level {newLevel}
                  </span>
                </div>
              )}

              <h3 className="relative mt-5 text-center text-3xl font-black tracking-tight text-white sm:text-5xl">
                {getLevelTitle(newLevel)}
              </h3>

              <p className="mx-auto mt-4 max-w-md text-center text-sm leading-7 text-slate-500">
                Your Pengu journey continues. Keep completing quests and rise through the ranks.
              </p>

              {xpEarned !== null && (
                <div className="mt-7 flex justify-center">
                  <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-5 py-2.5 shadow-[0_0_35px_rgba(34,211,238,0.05)] sm:px-6 sm:py-3">
                    <span className="text-base font-black text-cyan-300 sm:text-lg">
                      +{xpEarned} XP
                    </span>

                    <span className="text-xs font-medium text-cyan-300/40 sm:text-sm">
                      earned
                    </span>
                  </div>
                </div>
              )}

              <div className="mx-auto mt-8 h-px w-24 bg-gradient-to-r from-transparent via-yellow-400/50 to-transparent" />
            </div>
          ) : (
            /* NORMAL COMPLETION */
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-10">
              {/* Celebration */}
              <div className="flex justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/15 bg-cyan-400/[0.06] text-4xl shadow-[0_0_60px_rgba(34,211,238,0.08)] sm:h-24 sm:w-24 sm:text-5xl">
                  🎉
                </div>
              </div>

              <p className="mt-7 text-center text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400 sm:text-xs sm:tracking-[0.4em]">
                Quest Complete
              </p>

              <h2 className="mt-3 text-center text-3xl font-black tracking-tight text-white sm:text-5xl">
                Great Work!
              </h2>

              <p className="mx-auto mt-4 max-w-md text-center text-sm leading-7 text-slate-500">
                You completed the challenge successfully.
              </p>

              {/* Score */}
              <div className="mx-auto mt-8 max-w-sm rounded-3xl border border-white/[0.08] bg-[#08090c]/70 p-5 shadow-xl sm:p-6">
                <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
                  Your Score
                </p>

                <div className="mt-3 flex items-baseline justify-center">
                  <span className="text-5xl font-black tracking-tight text-white sm:text-6xl">
                    {score}
                  </span>

                  <span className="ml-2 text-xl font-bold text-slate-600 sm:text-2xl">
                    / {questions.length}
                  </span>
                </div>

                {score === questions.length && (
                  <div className="mt-4 flex justify-center">
                    <span className="rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-4 py-1.5 text-[10px] font-black uppercase tracking-wider text-cyan-300">
                      Perfect Score
                    </span>
                  </div>
                )}
              </div>

              {/* XP */}
              {xpEarned !== null && (
                <div className="mt-6 flex justify-center">
                  <div className="rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-6 py-3">
                    <span className="font-black text-cyan-300">
                      +{xpEarned} XP
                    </span>

                    <span className="ml-2 text-sm text-cyan-300/40">
                      earned
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Success message */}
          {completionMessage && (
            <div className="mx-auto mt-7 flex max-w-lg items-center gap-3 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] px-4 py-4 sm:px-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] font-bold text-cyan-300">
                ✓
              </div>

              <p className="text-sm font-medium text-cyan-200">
                {completionMessage}
              </p>
            </div>
          )}

          {/* Continue */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={restartQuest}
              className="rounded-2xl bg-white px-8 py-4 text-sm font-black text-slate-950 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-200"
            >
              Continue Exploring
            </button>
          </div>
        </div>
      </div>
    );
  }

  /*
   * QUIZ SCREEN
   */

  const progress =
    ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0a0c11]/85 shadow-2xl shadow-black/30 backdrop-blur-xl">
      {/* Background glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-500/[0.05] blur-[110px]" />

        <div className="absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-purple-500/[0.045] blur-[110px]" />

        <div className="absolute left-[35%] top-[40%] h-56 w-56 rounded-full bg-blue-500/[0.025] blur-[100px]" />
      </div>

      <div className="relative p-5 sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />

              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400">
                Challenge
              </p>
            </div>

            <p className="mt-2 text-sm font-semibold text-slate-500">
              Question{" "}
              <span className="font-black text-white">
                {currentIndex + 1}
              </span>{" "}
              <span className="text-slate-700">
                of
              </span>{" "}
              {questions.length}
            </p>
          </div>

          {/* Score */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-right">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">
              Score
            </p>

            <p className="mt-0.5 text-lg font-black text-white">
              {score}
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-600">
            <span>Quest Progress</span>

            <span>{Math.round(progress)}%</span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="mt-9">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.06] text-sm font-black text-cyan-300">
              {currentIndex + 1}
            </div>

            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-600">
              Knowledge Check
            </span>
          </div>

          <h2 className="text-xl font-black leading-tight tracking-tight text-white sm:text-3xl">
            {currentQuestion.question}
          </h2>
        </div>

        {/* Options */}
        <div className="mt-8 grid gap-3">
          {options.map((option) => {
            const isSelected =
              selectedOption === option.key;

            return (
              <button
                key={option.key}
                disabled={!!result}
                onClick={() =>
                  setSelectedOption(option.key)
                }
                className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 sm:p-5 ${
                  isSelected
                    ? "border-cyan-400/30 bg-cyan-400/[0.07] shadow-[0_0_30px_rgba(34,211,238,0.05)]"
                    : "border-white/[0.08] bg-white/[0.025] hover:-translate-y-0.5 hover:border-cyan-400/15 hover:bg-white/[0.045]"
                } ${
                  result
                    ? "cursor-default"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  {/* Option letter */}
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-black transition sm:h-11 sm:w-11 ${
                      isSelected
                        ? "border-cyan-400/25 bg-cyan-400/[0.09] text-cyan-300"
                        : "border-white/[0.08] bg-white/[0.035] text-slate-500 group-hover:border-cyan-400/15 group-hover:text-cyan-300"
                    }`}
                  >
                    {option.key}
                  </span>

                  {/* Text */}
                  <span
                    className={`text-sm font-medium leading-6 transition sm:text-[15px] ${
                      isSelected
                        ? "text-white"
                        : "text-slate-300 group-hover:text-white"
                    }`}
                  >
                    {option.text}
                  </span>

                  {/* Selected indicator */}
                  {isSelected && (
                    <span className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-xs font-black text-slate-950">
                      ✓
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Result feedback */}
        {result === "correct" && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.045]">
            <div className="flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/[0.06] text-lg text-cyan-300">
                ✓
              </div>

              <div>
                <p className="font-bold text-cyan-300">
                  Correct answer!
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Great job. You got this question right.
                </p>
              </div>
            </div>
          </div>
        )}

        {result === "incorrect" && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-red-400/15 bg-red-400/[0.04]">
            <div className="flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-400/10 bg-red-400/[0.06] text-lg text-red-300">
                ×
              </div>

              <div>
                <p className="font-bold text-red-300">
                  Not quite!
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Don't worry. Think about it and try again.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {completionError && (
          <div className="mt-6 rounded-2xl border border-red-400/15 bg-red-400/[0.04] p-5">
            <p className="font-bold text-red-300">
              Quest completion failed
            </p>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              {completionError}
            </p>
          </div>
        )}

        {/* Submit */}
        {!result && (
          <button
            onClick={submitAnswer}
            disabled={!selectedOption || loading}
            className="mt-7 w-full rounded-2xl bg-white px-6 py-4 text-sm font-black text-slate-950 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-25"
          >
            {loading
              ? "Checking Answer..."
              : "Submit Answer"}
          </button>
        )}

        {/* Try again */}
        {result === "incorrect" && (
          <button
            onClick={tryAgain}
            className="mt-7 w-full rounded-2xl bg-white px-6 py-4 text-sm font-black text-slate-950 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-200"
          >
            Try Again
          </button>
        )}

        {/* Next */}
        {result === "correct" && (
          <button
            onClick={nextQuestion}
            disabled={completionLoading}
            className="mt-7 w-full rounded-2xl bg-white px-6 py-4 text-sm font-black text-slate-950 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {completionLoading
              ? "Completing Quest..."
              : currentIndex ===
                  questions.length - 1
                ? "Finish Quest"
                : "Next Question"}
          </button>
        )}

        {/* Bottom status */}
        <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-medium text-slate-700">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />

          Your progress is saved securely
        </div>
      </div>
    </div>
  );
}