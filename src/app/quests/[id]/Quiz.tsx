"use client";

import { useState } from "react";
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

  const currentQuestion = questions[currentIndex];

if (
  verificationType === "transaction" ||
  verificationType === "nft" ||
  verificationType === "explorer" ||
  verificationType === "defi"
) {
  if (verificationType === "transaction") {
    return (
      <TransactionQuest
        questId={questId}
      />
    );
  }

  return (
    <TaskQuest
      questId={questId}
      verificationType={verificationType}
    />
  );
}

  const options = [
    { key: "A", text: currentQuestion.option_a },
    { key: "B", text: currentQuestion.option_b },
    { key: "C", text: currentQuestion.option_c },
    { key: "D", text: currentQuestion.option_d },
  ];

  async function submitAnswer() {
    if (!selectedOption || loading) {
      return;
    }

    setLoading(true);

    const response = await checkAnswer(
      questId,
      currentQuestion.id,
      selectedOption
    );

    if (response.correct) {
      setResult("correct");
      setScore((previous) => previous + 1);
    } else {
      setResult("incorrect");
    }

    setLoading(false);
  }

  function tryAgain() {
    setSelectedOption(null);
    setResult(null);
  }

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
        data.message || "Quest completed successfully!"
      );

      setFinished(true);
    } catch (error) {
      console.error("Quest completion error:", error);

      setCompletionError(
        "Something went wrong while completing the quest."
      );
    } finally {
      setCompletionLoading(false);
    }
  }

  async function nextQuestion() {
    setCompletionError(null);

    if (currentIndex === questions.length - 1) {
      await completeQuest();
      return;
    }

    setCurrentIndex((previous) => previous + 1);
    setSelectedOption(null);
    setResult(null);
  }

  if (finished) {
    return (
      <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-8 text-center">
        <div className="text-5xl">🎉</div>

        <h2 className="mt-5 text-3xl font-bold">
          Quest Complete!
        </h2>

        <p className="mt-3 text-slate-400">
          You scored {score} out of {questions.length}.
        </p>

        {completionMessage && (
          <div className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4">
            <p className="font-semibold text-green-400">
              {completionMessage}
            </p>
          </div>
        )}

        <button
          onClick={() => {
            setCurrentIndex(0);
            setSelectedOption(null);
            setResult(null);
            setScore(0);
            setFinished(false);
            setCompletionMessage(null);
            setCompletionError(null);
          }}
          className="mt-8 rounded-xl bg-white px-6 py-3 font-semibold text-slate-950"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">
          Question {currentIndex + 1} of {questions.length}
        </span>

        <span className="text-sm text-slate-500">
          Score: {score}
        </span>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-white transition-all"
          style={{
            width: `${
              ((currentIndex + 1) / questions.length) * 100
            }%`,
          }}
        />
      </div>

      <h2 className="mt-8 text-2xl font-bold">
        {currentQuestion.question}
      </h2>

      <div className="mt-6 grid gap-3">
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
              className={`w-full rounded-xl border p-4 text-left transition ${
                isSelected
                  ? "border-white bg-white/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              } ${
                result
                  ? "cursor-default opacity-80"
                  : ""
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 font-semibold">
                  {option.key}
                </span>

                <span>{option.text}</span>
              </div>
            </button>
          );
        })}
      </div>

      {result === "correct" && (
        <div className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4">
          <p className="font-semibold">
            Correct! 🎉
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Great job. You got this question right.
          </p>
        </div>
      )}

      {result === "incorrect" && (
        <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <p className="font-semibold">
            Not quite! ❌
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Don't worry. Try again!
          </p>
        </div>
      )}

      {completionError && (
        <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <p className="font-semibold">
            Quest completion failed
          </p>

          <p className="mt-1 text-sm text-slate-400">
            {completionError}
          </p>
        </div>
      )}

      {!result && (
        <button
          onClick={submitAnswer}
          disabled={!selectedOption || loading}
          className="mt-6 w-full rounded-xl bg-white px-6 py-4 font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "Checking..." : "Submit Answer"}
        </button>
      )}

      {result === "incorrect" && (
        <button
          onClick={tryAgain}
          className="mt-6 w-full rounded-xl bg-white px-6 py-4 font-semibold text-slate-950 transition hover:bg-slate-200"
        >
          Try Again
        </button>
      )}

      {result === "correct" && (
        <button
          onClick={nextQuestion}
          disabled={completionLoading}
          className="mt-6 w-full rounded-xl bg-white px-6 py-4 font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {completionLoading
            ? "Completing Quest..."
            : currentIndex === questions.length - 1
              ? "Finish Quiz"
              : "Next Question"}
        </button>
      )}
    </div>
  );
}