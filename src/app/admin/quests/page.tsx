"use client";

import { FormEvent, useEffect, useState } from "react";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  xp_reward: number;
  verification_type: string;
  is_active: boolean;
  quest_type: string;
  available_from: string | null;
  available_until: string | null;
  created_at: string;
};

type QuizQuestion = {
  id?: string;
  quest_id?: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
};

const initialForm = {
  title: "",
  description: "",
  category: "Hedera",
  difficulty: "Easy",
  xp_reward: "50",
  verification_type: "manual",
  quest_type: "permanent",
  is_active: false,
  available_from: "",
  available_until: "",
};

function createEmptyQuestion(): QuizQuestion {
  return {
    question: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_option: "A",
  };
}

export default function AdminQuestsPage() {
  const [walletAddress, setWalletAddress] = useState("");
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loadingQuests, setLoadingQuests] = useState(true);

  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [togglingId, setTogglingId] = useState("");
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const [editingQuestId, setEditingQuestId] = useState<string | null>(
    null
  );

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState(initialForm);

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  useEffect(() => {
    const wallet =
      window.localStorage.getItem("hedera_wallet_address") || "";

    setWalletAddress(wallet);
  }, []);

  useEffect(() => {
    const wallet =
      window.localStorage.getItem("hedera_wallet_address") || "";

    if (wallet) {
      loadQuests(wallet);
    } else {
      setLoadingQuests(false);
      setError("Please connect your Hedera wallet first.");
    }
  }, []);

  async function loadQuests(walletOverride?: string) {
    setLoadingQuests(true);
    setError("");

    try {
      const wallet =
        walletOverride ||
        walletAddress ||
        window.localStorage.getItem("hedera_wallet_address") ||
        "";

      if (!wallet) {
        setQuests([]);
        setError("Please connect your Hedera wallet first.");
        return;
      }

      const response = await fetch(
        `/api/admin/quests?walletAddress=${encodeURIComponent(wallet)}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setQuests([]);
        setError(result.message || "Could not load quests.");
        return;
      }

      setQuests((result.quests || []) as Quest[]);
    } catch (err) {
      console.error("Admin quests loading error:", err);

      setQuests([]);

      setError("Something went wrong while loading quests.");
    } finally {
      setLoadingQuests(false);
    }
  }

  function updateField(
    field: keyof typeof initialForm,
    value: string | boolean
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setQuizQuestions([]);
    setEditingQuestId(null);
    setLoadingQuestions(false);
  }

  async function startEditing(quest: Quest) {
    setMessage("");
    setError("");

    setEditingQuestId(quest.id);

    setForm({
      title: quest.title,
      description: quest.description,
      category: quest.category,
      difficulty: quest.difficulty,
      xp_reward: String(quest.xp_reward),
      verification_type: quest.verification_type,
      quest_type: quest.quest_type,
      is_active: quest.is_active,
      available_from: toDateTimeLocal(quest.available_from),
      available_until: toDateTimeLocal(quest.available_until),
    });

    if (quest.verification_type === "quiz") {
      setLoadingQuestions(true);
      setQuizQuestions([]);

      try {
        const wallet =
          walletAddress ||
          window.localStorage.getItem(
            "hedera_wallet_address"
          ) ||
          "";

        if (!wallet) {
          setError(
            "Please connect your Hedera wallet first."
          );
          return;
        }

        const response = await fetch(
          `/api/admin/quests?walletAddress=${encodeURIComponent(
            wallet
          )}&questId=${encodeURIComponent(quest.id)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          setError(
            result.message ||
              "Could not load quiz questions."
          );

          setQuizQuestions([createEmptyQuestion()]);
          return;
        }

        const loadedQuestions =
          Array.isArray(result.questions)
            ? (result.questions as QuizQuestion[])
            : [];

        if (loadedQuestions.length > 0) {
          setQuizQuestions(loadedQuestions);
        } else {
          setQuizQuestions([createEmptyQuestion()]);
        }
      } catch (err) {
        console.error(
          "Quiz questions loading error:",
          err
        );

        setError(
          "Could not load the existing quiz questions."
        );

        setQuizQuestions([createEmptyQuestion()]);
      } finally {
        setLoadingQuestions(false);
      }
    } else {
      setQuizQuestions([]);
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function toDateTimeLocal(value: string | null): string {
    if (!value) {
      return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    const offset = date.getTimezoneOffset();

    const localDate = new Date(
      date.getTime() - offset * 60 * 1000
    );

    return localDate.toISOString().slice(0, 16);
  }

  function addQuizQuestion() {
    setQuizQuestions((current) => [
      ...current,
      createEmptyQuestion(),
    ]);
  }

  function removeQuizQuestion(index: number) {
    setQuizQuestions((current) =>
      current.filter(
        (_, questionIndex) => questionIndex !== index
      )
    );
  }

  function updateQuizQuestion(
    index: number,
    field: keyof QuizQuestion,
    value: string
  ) {
    setQuizQuestions((current) =>
      current.map((question, questionIndex) =>
        questionIndex === index
          ? {
              ...question,
              [field]: value,
            }
          : question
      )
    );
  }

  function validateQuizQuestions(): boolean {
    if (form.verification_type !== "quiz") {
      return true;
    }

    if (quizQuestions.length === 0) {
      setError(
        "Please add at least one quiz question."
      );
      return false;
    }

    for (
      let index = 0;
      index < quizQuestions.length;
      index++
    ) {
      const question = quizQuestions[index];

      if (!question.question.trim()) {
        setError(
          `Question ${index + 1}: question text is required.`
        );
        return false;
      }

      if (!question.option_a.trim()) {
        setError(
          `Question ${index + 1}: Option A is required.`
        );
        return false;
      }

      if (!question.option_b.trim()) {
        setError(
          `Question ${index + 1}: Option B is required.`
        );
        return false;
      }

      if (!question.option_c.trim()) {
        setError(
          `Question ${index + 1}: Option C is required.`
        );
        return false;
      }

      if (!question.option_d.trim()) {
        setError(
          `Question ${index + 1}: Option D is required.`
        );
        return false;
      }

      if (
        !["A", "B", "C", "D"].includes(
          question.correct_option
        )
      ) {
        setError(
          `Question ${index + 1}: please select a valid correct answer.`
        );
        return false;
      }
    }

    return true;
  }

  function validateForm(): boolean {
    if (!walletAddress) {
      setError("Please connect your Hedera wallet first.");
      return false;
    }

    if (!form.title.trim()) {
      setError("Quest title is required.");
      return false;
    }

    if (!form.description.trim()) {
      setError("Quest description is required.");
      return false;
    }

    if (!form.category.trim()) {
      setError("Quest category is required.");
      return false;
    }

    const xp = Number(form.xp_reward);

    if (!Number.isFinite(xp) || xp <= 0) {
      setError("XP reward must be greater than 0.");
      return false;
    }

    if (
      form.available_from &&
      form.available_until
    ) {
      const fromDate = new Date(
        form.available_from
      );

      const untilDate = new Date(
        form.available_until
      );

      if (
        Number.isNaN(fromDate.getTime()) ||
        Number.isNaN(untilDate.getTime())
      ) {
        setError(
          "Please enter valid availability dates."
        );
        return false;
      }

      if (fromDate >= untilDate) {
        setError(
          "Available From must be before Available Until."
        );
        return false;
      }
    }

    if (!validateQuizQuestions()) {
      return false;
    }

    return true;
  }

  async function handleCreateQuest(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!validateForm()) {
      return;
    }

    const xp = Number(form.xp_reward);

    setCreating(true);

    try {
      const response = await fetch(
        "/api/admin/quests",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category.trim(),
            difficulty: form.difficulty,
            xp_reward: xp,
            verification_type:
              form.verification_type,
            quest_type: form.quest_type,
            is_active: form.is_active,
            available_from:
              form.available_from
                ? new Date(
                    form.available_from
                  ).toISOString()
                : null,
            available_until:
              form.available_until
                ? new Date(
                    form.available_until
                  ).toISOString()
                : null,
            quiz_questions:
              form.verification_type === "quiz"
                ? quizQuestions.map(
                    (question) => ({
                      question:
                        question.question.trim(),
                      option_a:
                        question.option_a.trim(),
                      option_b:
                        question.option_b.trim(),
                      option_c:
                        question.option_c.trim(),
                      option_d:
                        question.option_d.trim(),
                      correct_option:
                        question.correct_option,
                    })
                  )
                : [],
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message ||
            "Failed to create quest."
        );
        return;
      }

      setMessage(
        result.message ||
          "Quest created successfully."
      );

      resetForm();

      await loadQuests(walletAddress);
    } catch (err) {
      console.error(
        "Admin quest creation error:",
        err
      );

      setError(
        "Could not connect to the admin API."
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdateQuest(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!editingQuestId) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    const xp = Number(form.xp_reward);

    setSaving(true);

    try {
      const response = await fetch(
        "/api/admin/quests",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            questId: editingQuestId,
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category.trim(),
            difficulty: form.difficulty,
            xp_reward: xp,
            verification_type:
              form.verification_type,
            quest_type: form.quest_type,
            is_active: form.is_active,
            available_from:
              form.available_from
                ? new Date(
                    form.available_from
                  ).toISOString()
                : null,
            available_until:
              form.available_until
                ? new Date(
                    form.available_until
                  ).toISOString()
                : null,
            quiz_questions:
              form.verification_type === "quiz"
                ? quizQuestions.map(
                    (question) => ({
                      id: question.id,
                      question:
                        question.question.trim(),
                      option_a:
                        question.option_a.trim(),
                      option_b:
                        question.option_b.trim(),
                      option_c:
                        question.option_c.trim(),
                      option_d:
                        question.option_d.trim(),
                      correct_option:
                        question.correct_option,
                    })
                  )
                : [],
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message ||
            "Failed to update quest."
        );
        return;
      }

      setMessage(
        result.message ||
          "Quest updated successfully."
      );

      resetForm();

      await loadQuests(walletAddress);
    } catch (err) {
      console.error(
        "Admin quest update error:",
        err
      );

      setError(
        "Could not connect to the admin API."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleQuest(
    quest: Quest
  ) {
    setMessage("");
    setError("");

    if (!walletAddress) {
      setError(
        "Please connect your Hedera wallet first."
      );
      return;
    }

    const action = quest.is_active
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${quest.title}"?`
    );

    if (!confirmed) {
      return;
    }

    setTogglingId(quest.id);

    try {
      const response = await fetch(
        "/api/admin/quests",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            questId: quest.id,
            is_active: !quest.is_active,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message ||
            `Failed to ${action} quest.`
        );
        return;
      }

      setMessage(
        result.message ||
          `Quest ${action}d successfully.`
      );

      await loadQuests(walletAddress);
    } catch (err) {
      console.error(
        "Admin quest toggle error:",
        err
      );

      setError(
        "Could not connect to the admin API."
      );
    } finally {
      setTogglingId("");
    }
  }

  async function handleDeleteQuest(
    quest: Quest
  ) {
    setMessage("");
    setError("");

    if (!walletAddress) {
      setError(
        "Please connect your Hedera wallet first."
      );
      return;
    }

    const confirmed = window.confirm(
      `Delete "${quest.title}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(quest.id);

    try {
      const response = await fetch(
        "/api/admin/quests",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            questId: quest.id,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message ||
            "Failed to delete quest."
        );
        return;
      }

      if (editingQuestId === quest.id) {
        resetForm();
      }

      setMessage(
        result.message ||
          "Quest deleted successfully."
      );

      await loadQuests(walletAddress);
    } catch (err) {
      console.error(
        "Admin quest deletion error:",
        err
      );

      setError(
        "Could not connect to the admin API."
      );
    } finally {
      setDeletingId("");
    }
  }

  function formatDate(value: string | null) {
    if (!value) {
      return "No limit";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    return date.toLocaleString();
  }

  return (
    <main className="min-h-screen bg-[#020617] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="mb-10">
          <div className="mb-3 inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-300">
            Admin Control Center
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Quest Management
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-400">
            Create and manage quests for the
            Pengu Rebels Hedera Quest experience.
          </p>

          <div className="mt-5 inline-flex max-w-full items-center gap-3 rounded-xl border border-white/10 bg-[#0f172a] px-4 py-3">
            <span className="text-sm text-slate-400">
              Connected Wallet
            </span>

            <span className="truncate font-mono text-sm text-cyan-300">
              {walletAddress ||
                "No wallet connected"}
            </span>
          </div>
        </section>

        {/* Messages */}
        {message && (
          <div className="mb-6 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
          {/* Create / Edit Quest */}
          <section className="h-fit rounded-2xl border border-white/10 bg-[#0f172a] p-6 shadow-2xl shadow-black/20">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">
                  {editingQuestId
                    ? "Edit Quest"
                    : "Create New Quest"}
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {editingQuestId
                    ? "Update the selected quest and save your changes."
                    : "Add a new quest to your Hedera Quest system."}
                </p>
              </div>

              {editingQuestId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="shrink-0 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-400 transition hover:border-white/20 hover:text-white"
                >
                  Cancel
                </button>
              )}
            </div>

            <form
              onSubmit={
                editingQuestId
                  ? handleUpdateQuest
                  : handleCreateQuest
              }
              className="space-y-5"
            >
              {/* Title */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Quest Title
                </label>

                <input
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    updateField(
                      "title",
                      event.target.value
                    )
                  }
                  placeholder="e.g. Make Your First HBAR Transfer"
                  className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value
                    )
                  }
                  placeholder="Explain what the player needs to do..."
                  rows={5}
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                />
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Category
                </label>

                <input
                  type="text"
                  value={form.category}
                  onChange={(event) =>
                    updateField(
                      "category",
                      event.target.value
                    )
                  }
                  placeholder="Hedera"
                  className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                />
              </div>

              {/* Difficulty + XP */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Difficulty
                  </label>

                  <select
                    value={form.difficulty}
                    onChange={(event) =>
                      updateField(
                        "difficulty",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/60"
                  >
                    <option value="Easy">
                      Easy
                    </option>

                    <option value="Medium">
                      Medium
                    </option>

                    <option value="Hard">
                      Hard
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    XP Reward
                  </label>

                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.xp_reward}
                    onChange={(event) =>
                      updateField(
                        "xp_reward",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/60"
                  />
                </div>
              </div>

              {/* Verification */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Verification Type
                </label>

                <select
                  value={form.verification_type}
                  onChange={(event) => {
                    const value =
                      event.target.value;

                    updateField(
                      "verification_type",
                      value
                    );

                    if (value === "quiz") {
                      setQuizQuestions(
                        (current) =>
                          current.length > 0
                            ? current
                            : [createEmptyQuestion()]
                      );
                    } else {
                      setQuizQuestions([]);
                    }
                  }}
                  className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/60"
                >
                  <option value="manual">
                    Manual
                  </option>

                  <option value="transaction">
                    HBAR Transaction
                  </option>

                  <option value="nft">
                    NFT
                  </option>

                  <option value="quiz">
                    Quiz
                  </option>
                </select>
              </div>

              {/* Quiz Questions Builder */}
              {form.verification_type ===
                "quiz" && (
                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.03] p-4">
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        Quiz Questions
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Add questions, four answer
                        options, and select the correct
                        answer for each question.
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-cyan-400/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                      {quizQuestions.length}{" "}
                      {quizQuestions.length === 1
                        ? "Question"
                        : "Questions"}
                    </span>
                  </div>

                  {loadingQuestions ? (
                    <div className="rounded-xl border border-white/10 bg-[#020617] p-6 text-center text-sm text-slate-500">
                      Loading saved quiz questions...
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {quizQuestions.map(
                        (question, index) => (
                          <div
                            key={
                              question.id ||
                              `new-question-${index}`
                            }
                            className="rounded-2xl border border-white/10 bg-[#020617] p-4"
                          >
                            <div className="mb-4 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-400/10 text-xs font-bold text-cyan-300">
                                  {index + 1}
                                </span>

                                <span className="text-sm font-semibold text-white">
                                  Question{" "}
                                  {index + 1}
                                </span>
                              </div>

                              {quizQuestions.length >
                                1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeQuizQuestion(
                                      index
                                    )
                                  }
                                  className="rounded-lg border border-red-400/20 bg-red-400/5 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:border-red-400/40 hover:bg-red-400/10"
                                >
                                  Remove
                                </button>
                              )}
                            </div>

                            {/* Question */}
                            <div className="mb-4">
                              <label className="mb-2 block text-xs font-medium text-slate-400">
                                Question
                              </label>

                              <textarea
                                value={
                                  question.question
                                }
                                onChange={(event) =>
                                  updateQuizQuestion(
                                    index,
                                    "question",
                                    event.target.value
                                  )
                                }
                                placeholder="e.g. What is the native token of Hedera?"
                                rows={3}
                                className="w-full resize-none rounded-xl border border-white/10 bg-[#0f172a] px-3 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                              />
                            </div>

                            {/* Options */}
                            <div className="space-y-3">
                              <div>
                                <label className="mb-2 block text-xs font-medium text-slate-400">
                                  Option A
                                </label>

                                <input
                                  type="text"
                                  value={
                                    question.option_a
                                  }
                                  onChange={(event) =>
                                    updateQuizQuestion(
                                      index,
                                      "option_a",
                                      event.target
                                        .value
                                    )
                                  }
                                  placeholder="Answer option A"
                                  className="w-full rounded-xl border border-white/10 bg-[#0f172a] px-3 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                                />
                              </div>

                              <div>
                                <label className="mb-2 block text-xs font-medium text-slate-400">
                                  Option B
                                </label>

                                <input
                                  type="text"
                                  value={
                                    question.option_b
                                  }
                                  onChange={(event) =>
                                    updateQuizQuestion(
                                      index,
                                      "option_b",
                                      event.target
                                        .value
                                    )
                                  }
                                  placeholder="Answer option B"
                                  className="w-full rounded-xl border border-white/10 bg-[#0f172a] px-3 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                                />
                              </div>

                              <div>
                                <label className="mb-2 block text-xs font-medium text-slate-400">
                                  Option C
                                </label>

                                <input
                                  type="text"
                                  value={
                                    question.option_c
                                  }
                                  onChange={(event) =>
                                    updateQuizQuestion(
                                      index,
                                      "option_c",
                                      event.target
                                        .value
                                    )
                                  }
                                  placeholder="Answer option C"
                                  className="w-full rounded-xl border border-white/10 bg-[#0f172a] px-3 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                                />
                              </div>

                              <div>
                                <label className="mb-2 block text-xs font-medium text-slate-400">
                                  Option D
                                </label>

                                <input
                                  type="text"
                                  value={
                                    question.option_d
                                  }
                                  onChange={(event) =>
                                    updateQuizQuestion(
                                      index,
                                      "option_d",
                                      event.target
                                        .value
                                    )
                                  }
                                  placeholder="Answer option D"
                                  className="w-full rounded-xl border border-white/10 bg-[#0f172a] px-3 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                                />
                              </div>
                            </div>

                            {/* Correct Answer */}
                            <div className="mt-4">
                              <label className="mb-2 block text-xs font-medium text-slate-400">
                                Correct Answer
                              </label>

                              <select
                                value={
                                  question.correct_option
                                }
                                onChange={(event) =>
                                  updateQuizQuestion(
                                    index,
                                    "correct_option",
                                    event.target.value
                                  )
                                }
                                className="w-full rounded-xl border border-cyan-400/20 bg-[#0f172a] px-3 py-3 text-sm font-semibold text-cyan-300 outline-none focus:border-cyan-400/60"
                              >
                                <option value="A">
                                  A
                                </option>

                                <option value="B">
                                  B
                                </option>

                                <option value="C">
                                  C
                                </option>

                                <option value="D">
                                  D
                                </option>
                              </select>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {/* Add Question */}
                  <button
                    type="button"
                    onClick={addQuizQuestion}
                    disabled={loadingQuestions}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-400/30 bg-cyan-400/5 px-4 py-3 text-sm font-semibold text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="text-lg">
                      +
                    </span>
                    Add Another Question
                  </button>
                </div>
              )}

              {/* Quest Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Quest Type
                </label>

                <select
                  value={form.quest_type}
                  onChange={(event) =>
                    updateField(
                      "quest_type",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/60"
                >
                  <option value="daily">
                    Daily
                  </option>

                  <option value="weekly">
                    Weekly
                  </option>

                  <option value="permanent">
                    Permanent
                  </option>
                </select>
              </div>

              {/* Availability */}
              <div>
                <div className="mb-2">
                  <label className="block text-sm font-medium text-slate-300">
                    Availability
                  </label>

                  <p className="mt-1 text-xs text-slate-500">
                    Leave empty for no date limit.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs text-slate-500">
                      Available From
                    </label>

                    <input
                      type="datetime-local"
                      value={
                        form.available_from
                      }
                      onChange={(event) =>
                        updateField(
                          "available_from",
                          event.target.value
                        )
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#020617] px-3 py-3 text-sm text-white outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-slate-500">
                      Available Until
                    </label>

                    <input
                      type="datetime-local"
                      value={
                        form.available_until
                      }
                      onChange={(event) =>
                        updateField(
                          "available_until",
                          event.target.value
                        )
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#020617] px-3 py-3 text-sm text-white outline-none focus:border-cyan-400/60"
                    />
                  </div>
                </div>
              </div>

              {/* Active */}
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#020617] p-4">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) =>
                    updateField(
                      "is_active",
                      event.target.checked
                    )
                  }
                  className="mt-1 h-4 w-4 accent-cyan-400"
                />

                <span>
                  <span className="block text-sm font-medium text-white">
                    {editingQuestId
                      ? "Quest is active"
                      : "Publish immediately"}
                  </span>

                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    {editingQuestId
                      ? "Activating an inactive quest will also trigger your existing Discord notification system."
                      : "If enabled, the quest becomes active immediately. Your existing Discord notification system will also detect this activation."}
                  </span>
                </span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={
                  creating ||
                  saving ||
                  loadingQuestions
                }
                className="w-full rounded-xl bg-cyan-400 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating
                  ? "Creating Quest..."
                  : saving
                  ? "Saving Changes..."
                  : editingQuestId
                  ? "Save Quest Changes"
                  : "Create Quest"}
              </button>
            </form>
          </section>

          {/* Quest List */}
          <section>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">
                  All Quests
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {quests.length} quest
                  {quests.length === 1
                    ? ""
                    : "s"} in the database
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  loadQuests(walletAddress)
                }
                disabled={loadingQuests}
                className="rounded-xl border border-white/10 bg-[#0f172a] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300 disabled:opacity-50"
              >
                {loadingQuests
                  ? "Loading..."
                  : "Refresh"}
              </button>
            </div>

            {loadingQuests ? (
              <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-10 text-center text-sm text-slate-500">
                Loading quests...
              </div>
            ) : quests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-[#0f172a] p-10 text-center">
                <div className="text-4xl">
                  🐧
                </div>

                <h3 className="mt-4 text-lg font-semibold text-white">
                  No quests found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Create your first quest using
                  the form.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {quests.map((quest) => (
                  <article
                    key={quest.id}
                    className={`rounded-2xl border bg-[#0f172a] p-5 transition ${
                      editingQuestId === quest.id
                        ? "border-cyan-400/50 shadow-lg shadow-cyan-950/20"
                        : "border-white/10 hover:border-cyan-400/20"
                    }`}
                  >
                    <div className="flex flex-col gap-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                quest.is_active
                                  ? "bg-emerald-400/10 text-emerald-300"
                                  : "bg-slate-400/10 text-slate-400"
                              }`}
                            >
                              {quest.is_active
                                ? "Active"
                                : "Inactive"}
                            </span>

                            <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                              {quest.category}
                            </span>

                            <span className="rounded-full bg-purple-400/10 px-2.5 py-1 text-xs font-semibold text-purple-300">
                              {quest.difficulty}
                            </span>

                            {quest.verification_type ===
                              "quiz" && (
                              <span className="rounded-full bg-yellow-400/10 px-2.5 py-1 text-xs font-semibold text-yellow-300">
                                Quiz
                              </span>
                            )}
                          </div>

                          <h3 className="text-xl font-semibold text-white">
                            {quest.title}
                          </h3>

                          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
                            {quest.description}
                          </p>
                        </div>

                        <div className="shrink-0 rounded-xl border border-cyan-400/10 bg-cyan-400/5 px-4 py-3 text-center">
                          <div className="text-2xl font-bold text-cyan-300">
                            {quest.xp_reward}
                          </div>

                          <div className="text-xs font-medium text-slate-500">
                            XP
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-3 border-t border-white/5 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <div className="text-xs text-slate-600">
                            Verification
                          </div>

                          <div className="mt-1 text-sm font-medium text-slate-300">
                            {quest.verification_type}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-slate-600">
                            Quest Type
                          </div>

                          <div className="mt-1 text-sm font-medium capitalize text-slate-300">
                            {quest.quest_type}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-slate-600">
                            Available From
                          </div>

                          <div className="mt-1 text-sm font-medium text-slate-300">
                            {formatDate(
                              quest.available_from
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-slate-600">
                            Available Until
                          </div>

                          <div className="mt-1 text-sm font-medium text-slate-300">
                            {formatDate(
                              quest.available_until
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 border-t border-white/5 pt-4 sm:flex-row">
                        <button
                          type="button"
                          onClick={() =>
                            startEditing(quest)
                          }
                          disabled={
                            saving ||
                            deletingId ===
                              quest.id ||
                            togglingId ===
                              quest.id ||
                            loadingQuestions
                          }
                          className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-2.5 text-sm font-semibold text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          ✏️ Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleToggleQuest(
                              quest
                            )
                          }
                          disabled={
                            togglingId ===
                              quest.id ||
                            deletingId ===
                              quest.id ||
                            saving ||
                            loadingQuestions
                          }
                          className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            quest.is_active
                              ? "border-amber-400/20 bg-amber-400/5 text-amber-300 hover:border-amber-400/40 hover:bg-amber-400/10"
                              : "border-emerald-400/20 bg-emerald-400/5 text-emerald-300 hover:border-emerald-400/40 hover:bg-emerald-400/10"
                          }`}
                        >
                          {togglingId ===
                          quest.id
                            ? "Updating..."
                            : quest.is_active
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteQuest(
                              quest
                            )
                          }
                          disabled={
                            deletingId ===
                              quest.id ||
                            togglingId ===
                              quest.id ||
                            saving ||
                            loadingQuestions
                          }
                          className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:border-red-400/40 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId ===
                          quest.id
                            ? "Deleting..."
                            : "🗑️ Delete"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}