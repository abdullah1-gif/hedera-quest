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
  requiredTokenId?: string | null;
  allowAnyCollection?: boolean;
  projectName?: string;
  projectLogoUrl?: string | null;
  projectAccentColor?: string;
};

export default function Quiz({
  questions,
  questId,
  verificationType,
  requiredTokenId,
  allowAnyCollection,
  projectName = "Pengu Rebels",
  projectLogoUrl,
  projectAccentColor = "#63a8ff",
}: QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [result, setResult] = useState<"correct" | "incorrect" | null>(null);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [completionLoading, setCompletionLoading] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [completionMessage, setCompletionMessage] = useState<string | null>(null);
  const [levelUp, setLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [xpEarned, setXpEarned] = useState<number | null>(null);

  const currentQuestion = questions[currentIndex];

  if (["transaction", "nft", "explorer", "defi"].includes(verificationType)) {
    if (verificationType === "transaction") return <TransactionQuest questId={questId} />;
    return (
  <TaskQuest
    questId={questId}
    verificationType={verificationType}
    requiredTokenId={requiredTokenId}
    allowAnyCollection={allowAnyCollection}
    projectName={projectName}
    projectLogoUrl={projectLogoUrl}
    projectAccentColor={projectAccentColor}
  />
);
  }

  const panel = "relative mt-8 overflow-hidden border border-white/[0.09] bg-[#10131c]/95 shadow-2xl shadow-black/25";
  const primaryButton = "inline-flex w-full items-center justify-center border border-[#63a8ff]/30 bg-[#63a8ff] px-6 py-4 text-sm font-extrabold text-[#080b11] transition hover:bg-[#82b8ff] disabled:cursor-not-allowed disabled:opacity-40";
  const secondaryButton = "inline-flex w-full items-center justify-center border border-white/10 bg-white/[0.04] px-6 py-4 text-sm font-bold text-white transition hover:border-[#63a8ff]/40 hover:bg-[#63a8ff]/[0.08] disabled:cursor-not-allowed disabled:opacity-50";

  if (questions.length === 0) {
    return (
      <div className={`${panel} p-6 sm:p-8`}>
        <p className="text-xs font-black uppercase tracking-[0.22em] text-amber-300">Quest setup</p>
        <h3 className="mt-3 text-xl font-black text-white">No questions available</h3>
        <p className="mt-2 text-sm leading-6 text-[#8e929e]">This quest does not have any quiz questions yet.</p>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className={`${panel} p-6 sm:p-8`}>
        <p className="text-xs font-black uppercase tracking-[0.22em] text-rose-300">Something went wrong</p>
        <h3 className="mt-3 text-xl font-black text-white">Unable to load question</h3>
        <button onClick={() => { setCurrentIndex(0); setSelectedOption(null); setResult(null); setScore(0); setFinished(false); }} className={`${primaryButton} mt-6 sm:max-w-xs`}>
          Restart Quest
        </button>
      </div>
    );
  }

  const options = [
    { key: "A", text: currentQuestion.option_a },
    { key: "B", text: currentQuestion.option_b },
    { key: "C", text: currentQuestion.option_c },
    { key: "D", text: currentQuestion.option_d },
  ];

  async function submitAnswer() {
    if (!selectedOption || loading) return;
    setLoading(true);
    setCompletionError(null);
    try {
      const walletAddress = localStorage.getItem("hedera_wallet_address");
      if (!walletAddress) {
        setCompletionError("Please connect your wallet first.");
        return;
      }
      const response = await checkAnswer(questId, currentQuestion.id, selectedOption, walletAddress);
      if (response.correct) {
        setResult("correct");
        setScore((previous) => previous + 1);
      } else {
        setResult("incorrect");
      }
    } catch (error) {
      console.error("Answer check error:", error);
      setCompletionError("Something went wrong while checking your answer.");
    } finally {
      setLoading(false);
    }
  }

  function tryAgain() {
    setSelectedOption(null);
    setResult(null);
    setCompletionError(null);
  }

  async function completeQuest() {
    try {
      setCompletionLoading(true);
      setCompletionError(null);
      const walletAddress = localStorage.getItem("hedera_wallet_address");
      if (!walletAddress) {
        setCompletionError("Please connect your wallet first.");
        return;
      }
      const response = await fetch("/api/complete-quest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress, questId, quizScore: score, quizTotal: questions.length }),
      });
      const data = await response.json();
      if (!data.success) {
        setCompletionError(data.message || "Quest completion failed.");
        return;
      }
      setCompletionMessage(data.message || "Quest completed successfully!");
      setXpEarned(data.xp_earned);
      if (data.level_up) {
        setLevelUp(true);
        setPreviousLevel(data.previous_level);
        setNewLevel(data.new_level);
      }
      setFinished(true);
    } catch (error) {
      console.error("Quest completion error:", error);
      setCompletionError("Something went wrong while completing the quest.");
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
    setCurrentIndex((previous) => Math.min(previous + 1, questions.length - 1));
    setSelectedOption(null);
    setResult(null);
  }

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

  if (finished) {
    return (
      <div className={`${panel} p-5 sm:p-9`}>
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-white/15" />
            <p className="text-center text-[10px] font-black uppercase tracking-[0.28em] text-[#8e929e]">Mission complete</p>
            <span className="h-px w-10 bg-white/15" />
          </div>

          {levelUp && newLevel ? (
            <div className="border border-amber-300/20 bg-amber-300/[0.06] p-6 sm:p-9">
              <div className="text-center text-5xl">🏆</div>
              <p className="mt-6 text-center text-xs font-black uppercase tracking-[0.3em] text-amber-300">Level up</p>
              {previousLevel !== null && (
                <div className="mt-4 flex items-center justify-center gap-3 text-sm font-bold">
                  <span className="border border-white/10 bg-white/[0.04] px-4 py-2 text-[#8e929e]">Level {previousLevel}</span>
                  <span className="text-amber-300">→</span>
                  <span className="border border-amber-300/20 bg-amber-300/[0.08] px-4 py-2 text-amber-200">Level {newLevel}</span>
                </div>
              )}
              <h3 className="mt-5 text-center text-3xl font-black text-white sm:text-4xl">{getLevelTitle(newLevel)}</h3>
              <p className="mx-auto mt-3 max-w-md text-center text-sm leading-7 text-[#8e929e]">Your Pengu journey continues. Keep completing quests and rise through the ranks.</p>
              {xpEarned !== null && <p className="mt-6 text-center text-lg font-black text-[#63a8ff]">+{xpEarned} XP earned</p>}
            </div>
          ) : (
            <div className="border border-white/[0.09] bg-white/[0.025] p-6 sm:p-9">
              <div className="text-center text-5xl">🎉</div>
              <p className="mt-6 text-center text-xs font-black uppercase tracking-[0.3em] text-[#63a8ff]">Quest complete</p>
              <h2 className="mt-3 text-center text-3xl font-black text-white sm:text-4xl">Great work!</h2>
              <p className="mt-3 text-center text-sm leading-7 text-[#8e929e]">You completed the challenge successfully.</p>
              <div className="mx-auto mt-7 max-w-sm border border-white/10 bg-[#090b10] p-6 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#8e929e]">Your score</p>
                <p className="mt-2 text-5xl font-black text-white">{score}<span className="ml-2 text-xl text-[#8e929e]">/ {questions.length}</span></p>
                {score === questions.length && <span className="mt-4 inline-block border border-[#63a8ff]/25 bg-[#63a8ff]/[0.08] px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-[#63a8ff]">Perfect score</span>}
              </div>
              {xpEarned !== null && <p className="mt-6 text-center font-black text-[#63a8ff]">+{xpEarned} XP earned</p>}
            </div>
          )}

          {completionMessage && <div className="mt-6 border border-[#63a8ff]/20 bg-[#63a8ff]/[0.06] p-4 text-sm font-medium text-[#b9d8ff]">{completionMessage}</div>}
          <div className="mt-7 flex justify-center">
            <button onClick={restartQuest} className={`${primaryButton} sm:w-auto`}>Continue Exploring</button>
          </div>
        </div>
      </div>
    );
  }

  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className={`${panel} p-5 sm:p-8`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#63a8ff]" />
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-[#63a8ff]">Challenge</p>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#8e929e]">Question <span className="font-black text-white">{currentIndex + 1}</span> <span className="text-white/30">of</span> {questions.length}</p>
        </div>
        <div className="min-w-20 border border-white/10 bg-white/[0.035] px-4 py-2.5 text-right">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#8e929e]">Score</p>
          <p className="mt-0.5 text-lg font-black text-white">{score}</p>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#8e929e]">
          <span>Quest progress</span><span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 overflow-hidden bg-white/[0.07]">
          <div className="h-full bg-[#63a8ff] transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="mt-9">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center border border-[#63a8ff]/25 bg-[#63a8ff]/[0.08] text-sm font-black text-[#63a8ff]">{currentIndex + 1}</div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#8e929e]">Knowledge check</span>
        </div>
        <h2 className="text-xl font-black leading-tight tracking-tight text-white sm:text-3xl">{currentQuestion.question}</h2>
      </div>

      <div className="mt-8 grid gap-3">
        {options.map((option) => {
          const isSelected = selectedOption === option.key;
          return (
            <button
              key={option.key}
              disabled={!!result}
              onClick={() => setSelectedOption(option.key)}
              className={`group w-full border p-4 text-left transition sm:p-5 ${isSelected ? "border-[#63a8ff]/45 bg-[#63a8ff]/[0.09]" : "border-white/[0.09] bg-white/[0.025] hover:border-[#63a8ff]/30 hover:bg-[#63a8ff]/[0.04]"} ${result ? "cursor-default" : ""}`}
            >
              <span className="flex items-center gap-3 sm:gap-4">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center border text-sm font-black ${isSelected ? "border-[#63a8ff]/40 bg-[#63a8ff]/[0.12] text-[#63a8ff]" : "border-white/10 bg-white/[0.035] text-[#8e929e] group-hover:text-[#63a8ff]"}`}>{option.key}</span>
                <span className={`text-sm font-medium leading-6 sm:text-[15px] ${isSelected ? "text-white" : "text-[#c6c9d2]"}`}>{option.text}</span>
                {isSelected && <span className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center bg-[#63a8ff] text-xs font-black text-[#080b11]">✓</span>}
              </span>
            </button>
          );
        })}
      </div>

      {result === "correct" && <div className="mt-6 border border-[#63a8ff]/25 bg-[#63a8ff]/[0.06] p-5"><p className="font-bold text-[#8fc2ff]">Correct answer!</p><p className="mt-1 text-sm leading-6 text-[#8e929e]">Great job. You got this question right.</p></div>}
      {result === "incorrect" && <div className="mt-6 border border-rose-400/20 bg-rose-400/[0.05] p-5"><p className="font-bold text-rose-300">Not quite!</p><p className="mt-1 text-sm leading-6 text-[#8e929e]">Don't worry. Think about it and try again.</p></div>}
      {completionError && <div className="mt-6 border border-rose-400/20 bg-rose-400/[0.05] p-5"><p className="font-bold text-rose-300">Something needs attention</p><p className="mt-1 text-sm leading-6 text-[#b3a1a7]">{completionError}</p></div>}

      {!result && <button onClick={submitAnswer} disabled={!selectedOption || loading} className={`${primaryButton} mt-7`}>{loading ? "Checking Answer..." : "Submit Answer"}</button>}
      {result === "incorrect" && <button onClick={tryAgain} className={`${secondaryButton} mt-7`}>Try Again</button>}
      {result === "correct" && <button onClick={nextQuestion} disabled={completionLoading} className={`${primaryButton} mt-7`}>{completionLoading ? "Completing Quest..." : currentIndex === questions.length - 1 ? "Finish Quest" : "Next Question"}</button>}

      <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-medium text-[#666b78]"><span className="h-1.5 w-1.5 bg-[#63a8ff]" />Your progress is saved securely</div>
    </div>
  );
}