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
      <div className="relative mt-8 overflow-hidden rounded-[28px] border border-yellow-400/20 bg-slate-950 p-8 shadow-2xl">
        <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="relative">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-yellow-400/20 bg-yellow-400/10 text-2xl">
            !
          </div>

          <h3 className="text-xl font-bold text-white">
            No questions available
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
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
      <div className="relative mt-8 overflow-hidden rounded-[28px] border border-red-400/20 bg-slate-950 p-8 shadow-2xl">
        <div className="relative">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/10 text-2xl">
            !
          </div>

          <h3 className="text-xl font-bold">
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
            className="mt-6 rounded-2xl bg-white px-6 py-3 font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-slate-200"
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
          data.message || "Quest completion failed."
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
      <div className="relative mt-8 overflow-hidden rounded-[32px] border border-white/10 bg-slate-950 shadow-2xl">

        {/* Ambient background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-[100px]" />

          <div className="absolute bottom-[-180px] left-[-120px] h-[360px] w-[360px] rounded-full bg-purple-500/10 blur-[100px]" />

          <div className="absolute bottom-[-180px] right-[-120px] h-[360px] w-[360px] rounded-full bg-cyan-400/10 blur-[100px]" />
        </div>

        <div className="relative p-6 sm:p-10">

          {/* Top decorative line */}
          <div className="mb-8 flex items-center justify-center gap-4">
            <div className="h-px w-20 bg-gradient-to-r from-transparent to-white/20" />

            <div className="text-xs font-bold uppercase tracking-[0.4em] text-slate-600">
              Mission Complete
            </div>

            <div className="h-px w-20 bg-gradient-to-l from-transparent to-white/20" />
          </div>

          {/* LEVEL UP */}
          {levelUp && newLevel ? (
            <div className="overflow-hidden rounded-[28px] border border-yellow-400/20 bg-gradient-to-br from-yellow-400/[0.12] via-white/[0.03] to-transparent p-7 sm:p-10">

              {/* Trophy */}
              <div className="flex justify-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-[28px] border border-yellow-400/20 bg-yellow-400/10 text-5xl shadow-[0_0_60px_rgba(250,204,21,0.12)] animate-[bounce_1s_ease-in-out_2]">
                  🏆
                </div>
              </div>

              <p className="mt-7 text-center text-xs font-black uppercase tracking-[0.4em] text-yellow-400">
                Level Up
              </p>

              {previousLevel !== null && (
                <div className="mt-4 flex items-center justify-center gap-3">
                  <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-400">
                    Level {previousLevel}
                  </span>

                  <span className="text-xl font-bold text-yellow-400">
                    →
                  </span>

                  <span className="rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-sm font-bold text-yellow-300">
                    Level {newLevel}
                  </span>
                </div>
              )}

              <h3 className="mt-5 text-center text-4xl font-black tracking-tight text-white sm:text-5xl">
                {getLevelTitle(newLevel)}
              </h3>

              <p className="mx-auto mt-4 max-w-md text-center text-sm leading-7 text-slate-400">
                Your Pengu journey continues. Keep completing quests and rise through the ranks.
              </p>

              {xpEarned !== null && (
                <div className="mt-7 flex justify-center">
                  <div className="inline-flex items-center gap-2 rounded-full border border-green-400/20 bg-green-400/10 px-6 py-3 shadow-[0_0_35px_rgba(34,197,94,0.08)]">
                    <span className="text-lg font-black text-green-400">
                      +{xpEarned} XP
                    </span>

                    <span className="text-sm font-medium text-green-300/50">
                      earned
                    </span>
                  </div>
                </div>
              )}

              <div className="mx-auto mt-8 h-px w-24 bg-gradient-to-r from-transparent via-yellow-400/70 to-transparent" />
            </div>
          ) : (
            /* NORMAL COMPLETION */
            <div className="rounded-[28px] border border-white/10 bg-white/[0.025] p-7 sm:p-10">

              {/* Celebration */}
              <div className="flex justify-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-[28px] border border-blue-400/20 bg-blue-400/10 text-5xl shadow-[0_0_60px_rgba(59,130,246,0.12)]">
                  🎉
                </div>
              </div>

              <p className="mt-7 text-center text-xs font-black uppercase tracking-[0.4em] text-blue-400">
                Quest Complete
              </p>

              <h2 className="mt-3 text-center text-4xl font-black tracking-tight text-white sm:text-5xl">
                Great Work!
              </h2>

              <p className="mx-auto mt-4 max-w-md text-center text-sm leading-7 text-slate-400">
                You completed the challenge successfully.
              </p>

              {/* Score */}
              <div className="mx-auto mt-8 max-w-sm rounded-[26px] border border-white/10 bg-slate-950/70 p-6 shadow-xl">
                <p className="text-center text-[11px] font-bold uppercase tracking-[0.3em] text-slate-600">
                  Your Score
                </p>

                <div className="mt-3 flex items-baseline justify-center">
                  <span className="text-6xl font-black tracking-tight text-white">
                    {score}
                  </span>

                  <span className="ml-2 text-2xl font-bold text-slate-600">
                    / {questions.length}
                  </span>
                </div>

                {score === questions.length && (
                  <div className="mt-4 flex justify-center">
                    <span className="rounded-full border border-green-400/20 bg-green-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-green-400">
                      Perfect Score
                    </span>
                  </div>
                )}
              </div>

              {/* XP */}
              {xpEarned !== null && (
                <div className="mt-6 flex justify-center">
                  <div className="rounded-full border border-green-400/20 bg-green-400/10 px-6 py-3">
                    <span className="font-black text-green-400">
                      +{xpEarned} XP
                    </span>

                    <span className="ml-2 text-sm text-green-300/50">
                      earned
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Success message */}
          {completionMessage && (
            <div className="mx-auto mt-7 flex max-w-lg items-center gap-3 rounded-2xl border border-green-400/10 bg-green-400/[0.04] px-5 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-green-400/20 bg-green-400/10 font-bold text-green-400">
                ✓
              </div>

              <p className="text-sm font-medium text-green-300">
                {completionMessage}
              </p>
            </div>
          )}

          {/* Continue */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={restartQuest}
              className="group relative overflow-hidden rounded-2xl bg-white px-8 py-4 text-sm font-bold text-slate-950 shadow-xl transition duration-200 hover:-translate-y-0.5 hover:bg-slate-200"
            >
              <span className="relative z-10">
                Continue Exploring
              </span>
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
    <div className="relative mt-8 overflow-hidden rounded-[32px] border border-white/10 bg-slate-950 shadow-2xl">

      {/* Background glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-[100px]" />

        <div className="absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-purple-500/[0.07] blur-[100px]" />
      </div>

      <div className="relative p-6 sm:p-8">

        {/* Header */}
        <div className="flex items-center justify-between gap-4">

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-600">
              Challenge
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-400">
              Question{" "}
              <span className="text-white">
                {currentIndex + 1}
              </span>{" "}
              of {questions.length}
            </p>
          </div>

          {/* Score */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Score
            </p>

            <p className="text-lg font-black text-white">
              {score}
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-slate-600">
            <span>Quest Progress</span>

            <span>
              {Math.round(progress)}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-400 transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="mt-9">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-400/10 text-sm font-black text-blue-400">
              {currentIndex + 1}
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.25em] text-slate-600">
              Knowledge Check
            </span>
          </div>

          <h2 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl">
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
                className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                  isSelected
                    ? "border-blue-400/50 bg-blue-400/[0.10] shadow-[0_0_30px_rgba(59,130,246,0.08)]"
                    : "border-white/[0.08] bg-white/[0.025] hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05]"
                } ${
                  result
                    ? "cursor-default"
                    : ""
                }`}
              >
                <div className="flex items-center gap-4">

                  {/* Option letter */}
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-black transition ${
                      isSelected
                        ? "border-blue-400/30 bg-blue-400/15 text-blue-300"
                        : "border-white/10 bg-white/[0.04] text-slate-400 group-hover:border-white/20 group-hover:text-white"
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
                    <span className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-400 text-xs font-black text-slate-950">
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
          <div className="mt-6 overflow-hidden rounded-2xl border border-green-400/20 bg-green-400/[0.06]">
            <div className="flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-400/10 text-lg text-green-400">
                ✓
              </div>

              <div>
                <p className="font-bold text-green-300">
                  Correct answer!
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Great job. You got this question right.
                </p>
              </div>
            </div>
          </div>
        )}

        {result === "incorrect" && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-red-400/20 bg-red-400/[0.05]">
            <div className="flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-lg text-red-400">
                ×
              </div>

              <div>
                <p className="font-bold text-red-300">
                  Not quite!
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Don't worry. Think about it and try again.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {completionError && (
          <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/[0.05] p-5">
            <p className="font-bold text-red-300">
              Quest completion failed
            </p>

            <p className="mt-1 text-sm leading-6 text-slate-400">
              {completionError}
            </p>
          </div>
        )}

        {/* Submit */}
        {!result && (
          <button
            onClick={submitAnswer}
            disabled={!selectedOption || loading}
            className="mt-7 w-full rounded-2xl bg-white px-6 py-4 text-sm font-black text-slate-950 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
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
        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] font-medium text-slate-700">
          <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
          Your progress is saved securely
        </div>
      </div>
    </div>
  );
}