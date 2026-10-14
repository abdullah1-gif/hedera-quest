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

type QuizQuestProps = { questId: string };

export default function QuizQuest({ questId }: QuizQuestProps) {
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
    let cancelled = false;
    async function loadQuestions() {
      try {
        const response = await fetch(`/api/quest-questions?questId=${encodeURIComponent(questId)}`);
        const data = await response.json();
        if (!response.ok || !data.success) {
          if (!cancelled) setMessage(data.message || "Unable to load quiz questions.");
          return;
        }
        if (!cancelled) setQuestions(data.questions || []);
      } catch (error) {
        console.error("Quiz loading error:", error);
        if (!cancelled) setMessage("Unable to load quiz questions.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadQuestions();
    return () => { cancelled = true; };
  }, [questId]);

  async function handleAnswer(answer: string) {
    if (submitting || completed || selectedAnswer) return;
    const question = questions[currentQuestion];
    if (!question) return;
    setSelectedAnswer(answer);
    setMessage("");

    if (answer.toUpperCase() !== question.correct_option.toUpperCase()) {
      setMessage("Wrong answer. Please try again.");
      setTimeout(() => {
        setSelectedAnswer("");
        setMessage("");
      }, 1200);
      return;
    }

    if (currentQuestion < questions.length - 1) {
      setMessage("Correct! ✓");
      setTimeout(() => {
        setCurrentQuestion((previous) => previous + 1);
        setSelectedAnswer("");
        setMessage("");
      }, 700);
      return;
    }
    await completeQuest();
  }

  async function completeQuest() {
    setSubmitting(true);
    try {
      const walletAddress = localStorage.getItem("hedera_wallet_address");
      if (!walletAddress) {
        setMessage("Please connect your HashPack wallet first.");
        return;
      }
      const response = await fetch("/api/complete-quest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress, questId }),
      });
      const data = await response.json();
      console.log("Quiz quest completion:", data);
      if (!response.ok || !data.success) {
        setMessage(data.message || "Quest completion failed.");
        return;
      }
      setXpEarned(data.xp_earned);
      setPreviousLevel(data.previous_level);
      setNewLevel(data.new_level);
      if (data.level_up) setLevelUp(true);
      setCompleted(true);
      setMessage(data.message || `Quest completed successfully! +${data.xp_earned} XP`);
    } catch (error) {
      console.error("Quiz completion error:", error);
      setMessage("Something went wrong while completing the quest.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <section className="relative mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#10131c] p-8 text-center shadow-xl shadow-black/20">
      <div className="pointer-events-none absolute left-1/2 top-0 h-32 w-64 -translate-x-1/2 rounded-full bg-[#63a8ff]/10 blur-[80px]" />
      <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#63a8ff]/20 bg-[#63a8ff]/10">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/10 border-t-[#63a8ff]" />
      </div>
      <p className="relative mt-4 text-sm font-medium text-[#8e929e]">Loading quiz...</p>
    </section>;
  }

  if (message && questions.length === 0) {
    return <section className="relative mt-8 overflow-hidden rounded-2xl border border-red-400/20 bg-[#10131c] p-7">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/10 text-lg font-bold text-red-300">!</div>
      <p className="mt-4 text-sm leading-6 text-red-300">{message}</p>
    </section>;
  }

  if (completed) {
    return <section className="relative mt-8 overflow-hidden rounded-2xl border border-[#63a8ff]/20 bg-[#10131c] p-8 text-center shadow-xl shadow-black/20 sm:p-10">
      <div className="pointer-events-none absolute inset-0"><div className="absolute left-1/2 top-[-100px] h-72 w-72 -translate-x-1/2 rounded-full bg-[#63a8ff]/10 blur-[100px]" /></div>
      <div className="relative">
        <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border text-4xl ${levelUp ? "border-yellow-400/20 bg-yellow-400/10" : "border-[#63a8ff]/20 bg-[#63a8ff]/10"}`}>{levelUp ? "🏆" : "🎉"}</div>
        {levelUp && newLevel !== null ? <>
          <p className="mt-6 text-[11px] font-black uppercase tracking-[0.3em] text-yellow-400">Level Up</p>
          {previousLevel !== null && <p className="mt-3 text-base font-semibold text-[#8e929e]">Level {previousLevel}<span className="mx-2 text-white/30">→</span>Level {newLevel}</p>}
          <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">{getLevelTitle(newLevel)}</h2>
        </> : <h2 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-4xl">Quiz Quest Complete</h2>}
        {xpEarned !== null && <div className="mt-7 inline-flex rounded-full border border-[#63a8ff]/20 bg-[#63a8ff]/10 px-6 py-3"><span className="text-sm font-black text-[#63a8ff]">+{xpEarned} XP</span></div>}
        <p className="mt-6 text-sm leading-6 text-[#8e929e]">{levelUp ? "Congratulations! You have reached a new level." : "You answered every question correctly. Great work!"}</p>
      </div>
    </section>;
  }

  const question = questions[currentQuestion];
  if (!question) {
    return <section className="mt-8 rounded-2xl border border-yellow-400/20 bg-[#10131c] p-7"><div className="flex h-11 w-11 items-center justify-center rounded-xl border border-yellow-400/20 bg-yellow-400/10 text-lg text-yellow-300">?</div><p className="mt-4 text-sm leading-6 text-yellow-300">No questions are configured for this quest yet.</p></section>;
  }

  const options = [
    { key: "A", text: question.option_a },
    { key: "B", text: question.option_b },
    { key: "C", text: question.option_c },
    { key: "D", text: question.option_d },
  ];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return <section className="relative mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#10131c] shadow-xl shadow-black/20">
    <div className="pointer-events-none absolute inset-0 overflow-hidden"><div className="absolute left-[15%] top-[-120px] h-64 w-64 rounded-full bg-[#63a8ff]/[0.06] blur-[100px]" /><div className="absolute right-[-80px] top-[35%] h-72 w-72 rounded-full bg-purple-500/[0.04] blur-[110px]" /></div>
    <div className="relative p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div><div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#63a8ff] shadow-[0_0_10px_rgba(99,168,255,0.8)]" /><p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#63a8ff]">Quiz Quest</p></div><h2 className="mt-2 text-xl font-black tracking-tight text-white sm:text-2xl">Hedera Knowledge Test</h2></div>
        <div className="shrink-0 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-2 text-xs font-bold text-[#8e929e]"><span className="text-white">{currentQuestion + 1}</span><span className="mx-1 text-white/30">/</span>{questions.length}</div>
      </div>
      <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-gradient-to-r from-[#63a8ff] via-blue-500 to-purple-500 transition-all duration-500" style={{ width: `${progress}%` }} /></div>
      <div className="mt-8"><p className="text-lg font-semibold leading-8 tracking-tight text-slate-100 sm:text-xl">{question.question}</p></div>
      <div className="mt-7 grid gap-3">
        {options.map((option) => {
          const isSelected = selectedAnswer === option.key;
          const isCorrect = isSelected && message === "Correct! ✓";
          const isWrong = isSelected && message === "Wrong answer. Please try again.";
          return <button key={option.key} type="button" onClick={() => handleAnswer(option.key)} disabled={submitting || Boolean(selectedAnswer)} className={`group w-full rounded-xl border px-4 py-4 text-left transition-all duration-200 sm:px-5 ${isCorrect ? "border-[#63a8ff]/40 bg-[#63a8ff]/10" : isWrong ? "border-red-400/30 bg-red-400/[0.07]" : "border-white/10 bg-white/[0.025] hover:-translate-y-0.5 hover:border-[#63a8ff]/30 hover:bg-white/[0.05]"} disabled:cursor-not-allowed disabled:hover:translate-y-0`}>
            <div className="flex items-start gap-3"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-black transition ${isCorrect ? "border-[#63a8ff]/40 bg-[#63a8ff]/10 text-[#63a8ff]" : isWrong ? "border-red-400/30 bg-red-400/10 text-red-300" : "border-white/10 bg-white/[0.035] text-[#8e929e] group-hover:border-[#63a8ff]/30 group-hover:text-[#63a8ff]"}`}>{option.key}</span><span className="pt-1 text-sm font-medium leading-6 text-slate-200 sm:text-[15px]">{option.text}</span></div>
          </button>;
        })}
      </div>
      {message && <div className={`mt-5 rounded-xl border p-4 ${message === "Correct! ✓" ? "border-[#63a8ff]/20 bg-[#63a8ff]/[0.06]" : message === "Wrong answer. Please try again." ? "border-red-400/20 bg-red-400/[0.05]" : "border-white/10 bg-white/[0.03]"}`}><p className={`text-sm font-semibold ${message === "Correct! ✓" ? "text-[#63a8ff]" : message === "Wrong answer. Please try again." ? "text-red-300" : "text-slate-300"}`}>{message}</p></div>}
      {submitting && <p className="mt-4 text-center text-sm text-[#8e929e]">Completing quest and saving XP...</p>}
    </div>
  </section>;
}