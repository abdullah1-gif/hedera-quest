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
  nft_token_id: string | null;

  project_name: string | null;
  project_logo_url: string | null;
  project_banner_url: string | null;
  project_background_url: string | null;
  project_accent_color: string | null;
  project_gallery_urls: string[] | null;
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
  nft_token_id: "",
  quest_type: "permanent",
  is_active: false,
  available_from: "",
  available_until: "",

  // Project Branding
  project_name: "",
  project_logo_url: "",
  project_banner_url: "",
  project_background_url: "",
  project_accent_color: "#63a8ff",
  project_gallery_urls: "",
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

function parseGalleryUrls(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(/\r?\n/)
        .map((url) => url.trim())
        .filter(Boolean)
    )
  );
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
  nft_token_id: quest.nft_token_id || "",
  quest_type: quest.quest_type,
  is_active: quest.is_active,
  available_from: toDateTimeLocal(quest.available_from),
  available_until: toDateTimeLocal(quest.available_until),
  project_name: quest.project_name || "",
project_logo_url: quest.project_logo_url || "",
project_banner_url: quest.project_banner_url || "",
project_background_url:
  quest.project_background_url || "",
project_accent_color:
  quest.project_accent_color || "#63a8ff",
project_gallery_urls: Array.isArray(
  quest.project_gallery_urls
)
  ? quest.project_gallery_urls.join("\n")
  : "",
});

    if (quest.verification_type === "quiz") {
      setLoadingQuestions(true);
      setQuizQuestions([]);

      try {
        const wallet =
          walletAddress ||
          window.localStorage.getItem("hedera_wallet_address") ||
          "";

        if (!wallet) {
          setError("Please connect your Hedera wallet first.");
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
            result.message || "Could not load quiz questions."
          );

          setQuizQuestions([createEmptyQuestion()]);
          return;
        }

        const loadedQuestions = Array.isArray(result.questions)
          ? (result.questions as QuizQuestion[])
          : [];

        if (loadedQuestions.length > 0) {
          setQuizQuestions(loadedQuestions);
        } else {
          setQuizQuestions([createEmptyQuestion()]);
        }
      } catch (err) {
        console.error("Quiz questions loading error:", err);

        setError("Could not load the existing quiz questions.");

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
      setError("Please add at least one quiz question.");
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
      const fromDate = new Date(form.available_from);
      const untilDate = new Date(form.available_until);

      if (
        Number.isNaN(fromDate.getTime()) ||
        Number.isNaN(untilDate.getTime())
      ) {
        setError("Please enter valid availability dates.");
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

if (form.verification_type === "nft") {
  const nftTokenId = form.nft_token_id.trim();

  if (!nftTokenId) {
    setError(
      "NFT Collection Token ID is required for NFT quests."
    );
    return false;
  }

  if (!/^0\.0\.\d+$/.test(nftTokenId)) {
    setError(
      "NFT Collection Token ID must use Hedera format 0.0.xxxxxx."
    );
    return false;
  }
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
      const response = await fetch("/api/admin/quests", {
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
          verification_type: form.verification_type,
nft_token_id:
  form.verification_type === "nft"
    ? form.nft_token_id.trim()
    : null,
quest_type: form.quest_type,
          is_active: form.is_active,
          available_from: form.available_from
            ? new Date(form.available_from).toISOString()
            : null,
          available_until: form.available_until
            ? new Date(form.available_until).toISOString()
            : null,
            project_name: form.project_name.trim() || null,
            project_logo_url: form.project_logo_url.trim() || null,
            project_banner_url: form.project_banner_url.trim() || null,
            project_background_url:
              form.project_background_url.trim() || null,
            project_accent_color:
              form.project_accent_color.trim() || "#63a8ff",
            project_gallery_urls: parseGalleryUrls(
              form.project_gallery_urls
            ),
          quiz_questions:
            form.verification_type === "quiz"
              ? quizQuestions.map((question) => ({
                  question: question.question.trim(),
                  option_a: question.option_a.trim(),
                  option_b: question.option_b.trim(),
                  option_c: question.option_c.trim(),
                  option_d: question.option_d.trim(),
                  correct_option: question.correct_option,
                }))
              : [],
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Failed to create quest.");
        return;
      }

      setMessage(
        result.message || "Quest created successfully."
      );

      resetForm();

      await loadQuests(walletAddress);
    } catch (err) {
      console.error("Admin quest creation error:", err);

      setError("Could not connect to the admin API.");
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
      const response = await fetch("/api/admin/quests", {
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
          verification_type: form.verification_type,
          nft_token_id:
            form.verification_type === "nft"
              ? form.nft_token_id.trim()
              : null,
          quest_type: form.quest_type,
          is_active: form.is_active,
          available_from: form.available_from
            ? new Date(form.available_from).toISOString()
            : null,
          available_until: form.available_until
            ? new Date(form.available_until).toISOString()
            : null,
            project_name: form.project_name.trim() || null,
            project_logo_url: form.project_logo_url.trim() || null,
            project_banner_url: form.project_banner_url.trim() || null,
            project_background_url:
              form.project_background_url.trim() || null,
            project_accent_color:
              form.project_accent_color.trim() || "#63a8ff",
            project_gallery_urls: parseGalleryUrls(
              form.project_gallery_urls
            ),
          quiz_questions:
            form.verification_type === "quiz"
              ? quizQuestions.map((question) => ({
                  id: question.id,
                  question: question.question.trim(),
                  option_a: question.option_a.trim(),
                  option_b: question.option_b.trim(),
                  option_c: question.option_c.trim(),
                  option_d: question.option_d.trim(),
                  correct_option: question.correct_option,
                }))
              : [],
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Failed to update quest.");
        return;
      }

      setMessage(
        result.message || "Quest updated successfully."
      );

      resetForm();

      await loadQuests(walletAddress);
    } catch (err) {
      console.error("Admin quest update error:", err);

      setError("Could not connect to the admin API.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleQuest(quest: Quest) {
    setMessage("");
    setError("");

    if (!walletAddress) {
      setError("Please connect your Hedera wallet first.");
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
      const response = await fetch("/api/admin/quests", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          walletAddress,
          questId: quest.id,
          is_active: !quest.is_active,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message || `Failed to ${action} quest.`
        );
        return;
      }

      setMessage(
        result.message || `Quest ${action}d successfully.`
      );

      await loadQuests(walletAddress);
    } catch (err) {
      console.error("Admin quest toggle error:", err);

      setError("Could not connect to the admin API.");
    } finally {
      setTogglingId("");
    }
  }

  async function handleDeleteQuest(quest: Quest) {
    setMessage("");
    setError("");

    if (!walletAddress) {
      setError("Please connect your Hedera wallet first.");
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
      const response = await fetch("/api/admin/quests", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          walletAddress,
          questId: quest.id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Failed to delete quest.");
        return;
      }

      if (editingQuestId === quest.id) {
        resetForm();
      }

      setMessage(
        result.message || "Quest deleted successfully."
      );

      await loadQuests(walletAddress);
    } catch (err) {
      console.error("Admin quest deletion error:", err);

      setError("Could not connect to the admin API.");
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
    <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-cyan-500/[0.07] blur-[150px]" />

        <div className="absolute right-[-180px] top-[18%] h-[560px] w-[560px] rounded-full bg-purple-500/[0.055] blur-[160px]" />

        <div className="absolute bottom-[-220px] left-[28%] h-[520px] w-[520px] rounded-full bg-blue-500/[0.045] blur-[150px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.25)_55%,rgba(8,9,12,0.8)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        {/* ========================================= */}
        {/* TOP BAR */}
        {/* ========================================= */}

        <div className="mb-8 flex flex-col gap-5 border-b border-white/[0.07] pb-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06]">
              <img
                src="/hedera-quest/logo.png"
                alt="Pengu Rebels"
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <div className="text-sm font-black tracking-tight text-white">
                Pengu Rebels
              </div>

              <div className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.22em] text-slate-600">
                Admin Control Center
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/admin"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-slate-400 transition hover:border-cyan-400/20 hover:bg-white/[0.06] hover:text-white"
            >
              Admin Home
            </a>

            <a
              href="/quests"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-slate-400 transition hover:border-cyan-400/20 hover:bg-white/[0.06] hover:text-white"
            >
              View Quests
            </a>

            <a
              href="/"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-slate-400 transition hover:border-cyan-400/20 hover:bg-white/[0.06] hover:text-white"
            >
              Website
            </a>
          </div>
        </div>

        {/* ========================================= */}
        {/* HERO */}
        {/* ========================================= */}

        <section className="mb-8">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
            Quest Management
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-black tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                Build the{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Quest System
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
                Create, edit and control the quests that power
                the Pengu Rebels Hedera Quest experience.
              </p>
            </div>

            {/* Wallet */}
            <div className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 backdrop-blur-xl lg:max-w-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/[0.06] text-sm text-cyan-300">
                  ◉
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
                    Connected Wallet
                  </div>

                  <div className="mt-1 truncate font-mono text-xs text-slate-300">
                    {walletAddress || "No wallet connected"}
                  </div>
                </div>

                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    walletAddress
                      ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
                      : "bg-amber-400"
                  }`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ========================================= */}
        {/* MESSAGES */}
        {/* ========================================= */}

        {message && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.05] px-4 py-3.5 text-sm text-emerald-300">
            <span className="mt-0.5">✓</span>
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.05] px-4 py-3.5 text-sm text-red-300">
            <span className="mt-0.5">!</span>
            <span>{error}</span>
          </div>
        )}

        {/* ========================================= */}
        {/* MAIN CONTENT */}
        {/* ========================================= */}

        <div className="grid gap-8 lg:grid-cols-[420px_minmax(0,1fr)]">
          {/* ========================================= */}
          {/* CREATE / EDIT */}
          {/* ========================================= */}

          <section className="h-fit overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0b0d11]/90 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="border-b border-white/[0.07] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />

                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                      {editingQuestId
                        ? "Editing"
                        : "New Quest"}
                    </span>
                  </div>

                  <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                    {editingQuestId
                      ? "Edit Quest"
                      : "Create Quest"}
                  </h2>

                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    {editingQuestId
                      ? "Update the selected quest and save your changes."
                      : "Add a new quest to your Hedera Quest system."}
                  </p>
                </div>

                {editingQuestId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-slate-400 transition hover:border-white/20 hover:text-white"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <form
              onSubmit={
                editingQuestId
                  ? handleUpdateQuest
                  : handleCreateQuest
              }
              className="space-y-6 p-5 sm:p-6"
            >
              {/* Basic Info */}
              <div>
                <div className="mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                    Basic Information
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-300">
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
                      className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:bg-[#080b10]"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-300">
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
                      className="w-full resize-none rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:bg-[#080b10]"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-300">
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
                      className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40"
                    />
                  </div>
                </div>
              </div>


                {/* Project Branding */}
                <div className="overflow-hidden rounded-2xl border border-purple-400/15 bg-purple-400/[0.025]">
                  <div className="border-b border-purple-400/10 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-300">
                      Project Branding
                    </p>

                    <p className="mt-2 text-[11px] leading-5 text-slate-500">
                      Customize this quest for a specific NFT collection
                      or collaborating project. Leave fields empty when
                      custom branding is not needed.
                    </p>
                  </div>

                  <div className="space-y-4 p-4">
                    {/* Project Name */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-300">
                        Project Name
                      </label>

                      <input
                        type="text"
                        value={form.project_name}
                        onChange={(event) =>
                          updateField("project_name", event.target.value)
                        }
                        placeholder="e.g. HashHogs, Pengu Rebels"
                        className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-700 focus:border-purple-400/40"
                      />
                    </div>

                    {/* Logo URL */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-300">
                        Project Logo URL
                      </label>

                      <input
                        type="url"
                        value={form.project_logo_url}
                        onChange={(event) =>
                          updateField("project_logo_url", event.target.value)
                        }
                        placeholder="https://example.com/logo.png"
                        className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-xs text-white outline-none placeholder:text-slate-700 focus:border-purple-400/40"
                      />
                    </div>

                    {/* Banner URL */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-300">
                        Project Banner URL
                      </label>

                      <input
                        type="url"
                        value={form.project_banner_url}
                        onChange={(event) =>
                          updateField("project_banner_url", event.target.value)
                        }
                        placeholder="https://example.com/banner.jpg"
                        className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-xs text-white outline-none placeholder:text-slate-700 focus:border-purple-400/40"
                      />
                    </div>

                    {/* Background URL */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-300">
                        Background Image URL
                      </label>

                      <input
                        type="url"
                        value={form.project_background_url}
                        onChange={(event) =>
                          updateField(
                            "project_background_url",
                            event.target.value
                          )
                        }
                        placeholder="https://example.com/background.jpg"
                        className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-xs text-white outline-none placeholder:text-slate-700 focus:border-purple-400/40"
                      />
                    </div>

                    {/* Accent Color */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-300">
                        Project Accent Color
                      </label>

                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={
                            /^#[0-9a-fA-F]{6}$/.test(
                              form.project_accent_color
                            )
                              ? form.project_accent_color
                              : "#63a8ff"
                          }
                          onChange={(event) =>
                            updateField(
                              "project_accent_color",
                              event.target.value
                            )
                          }
                          className="h-11 w-14 cursor-pointer rounded-lg border border-white/10 bg-[#06080c] p-1"
                          aria-label="Choose project accent color"
                        />

                        <input
                          type="text"
                          value={form.project_accent_color}
                          onChange={(event) =>
                            updateField(
                              "project_accent_color",
                              event.target.value
                            )
                          }
                          placeholder="#63a8ff"
                          maxLength={7}
                          className="min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 font-mono text-sm text-white outline-none placeholder:text-slate-700 focus:border-purple-400/40"
                        />
                      </div>

                      <p className="mt-2 text-[10px] text-slate-600">
                        Use a six-digit hex color, such as #63a8ff.
                      </p>
                    </div>

                    {/* NFT Gallery */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-300">
                        NFT Gallery Image URLs
                      </label>

                      <textarea
                        value={form.project_gallery_urls}
                        onChange={(event) =>
                          updateField(
                            "project_gallery_urls",
                            event.target.value
                          )
                        }
                        placeholder={
                          "https://example.com/nft-1.png\nhttps://example.com/nft-2.png\nhttps://example.com/nft-3.png"
                        }
                        rows={5}
                        className="w-full resize-y rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 font-mono text-xs leading-6 text-white outline-none placeholder:text-slate-700 focus:border-purple-400/40"
                      />

                      <p className="mt-2 text-[10px] leading-5 text-slate-600">
                        Add one image URL per line. Leave empty if this
                        quest does not need an NFT gallery.
                      </p>
                    </div>

                    {/* Branding Preview */}
                    <div
                      className="overflow-hidden rounded-xl border p-4"
                      style={{
                        borderColor: /^#[0-9a-fA-F]{6}$/.test(
                          form.project_accent_color
                        )
                          ? `${form.project_accent_color}55`
                          : "#63a8ff55",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        {form.project_logo_url.trim() ? (
                          <img
                            src={form.project_logo_url.trim()}
                            alt="Project logo preview"
                            className="h-12 w-12 rounded-xl border border-white/10 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.04] text-xl">
                            🖼️
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
                            Branding Preview
                          </p>

                          <p
                            className="mt-1 truncate text-sm font-black"
                            style={{
                              color: /^#[0-9a-fA-F]{6}$/.test(
                                form.project_accent_color
                              )
                                ? form.project_accent_color
                                : "#63a8ff",
                            }}
                          >
                            {form.project_name.trim() || "Your Project"}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-600">
                            {parseGalleryUrls(form.project_gallery_urls).length} gallery image(s)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>


              {/* Reward Settings */}
              <div>
                <div className="mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                    Reward & Verification
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Difficulty + XP */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-300">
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
                        className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-3 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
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
                      <label className="mb-2 block text-xs font-semibold text-slate-300">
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
                        className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-3 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                      />
                    </div>
                  </div>

                  {/* Verification */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-300">
                      Verification Type
                    </label>

                    <select
                      value={form.verification_type}
                      onChange={(event) => {
  const value = event.target.value;

  updateField("verification_type", value);

  if (value !== "nft") {
    updateField("nft_token_id", "");
  }

  if (value === "quiz") {
    setQuizQuestions((current) =>
      current.length > 0
        ? current
        : [createEmptyQuestion()]
    );
  } else {
    setQuizQuestions([]);
  }
}}
                      className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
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

{/* NFT Collection Token ID */}
{form.verification_type === "nft" && (
  <div className="mt-4 rounded-2xl border border-purple-400/15 bg-purple-400/[0.025] p-4">
    <label className="mb-2 block text-xs font-semibold text-slate-300">
      NFT Collection Token ID
    </label>

    <input
      type="text"
      value={form.nft_token_id}
      onChange={(event) =>
        updateField(
          "nft_token_id",
          event.target.value
        )
      }
      placeholder="e.g. 0.0.123456"
      className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 font-mono text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-purple-400/40 focus:bg-[#080b10]"
    />

    <p className="mt-2 text-[11px] leading-5 text-slate-600">
      Enter the Hedera Token ID of the NFT collection
      required to complete this quest.
    </p>

    <p className="mt-1 text-[10px] font-medium text-purple-300/70">
      Format: 0.0.xxxxxx
    </p>
  </div>
)}

                  </div>
                </div>
              </div>



              {/* Quiz Builder */}
              {form.verification_type === "quiz" && (
                <div className="overflow-hidden rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.025]">
                  <div className="border-b border-cyan-400/10 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/10 text-sm">
                            ?
                          </div>

                          <h3 className="text-sm font-bold text-white">
                            Quiz Questions
                          </h3>
                        </div>

                        <p className="mt-2 text-[11px] leading-5 text-slate-600">
                          Add questions and choose the correct
                          answer for each one.
                        </p>
                      </div>

                      <span className="rounded-full border border-cyan-400/10 bg-cyan-400/[0.06] px-2.5 py-1 text-[10px] font-bold text-cyan-300">
                        {quizQuestions.length}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    {loadingQuestions ? (
                      <div className="rounded-xl border border-white/[0.07] bg-[#06080c] p-7 text-center">
                        <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />

                        <p className="text-xs text-slate-500">
                          Loading saved questions...
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {quizQuestions.map(
                          (question, index) => (
                            <div
                              key={
                                question.id ||
                                `new-question-${index}`
                              }
                              className="rounded-2xl border border-white/[0.07] bg-[#06080c] p-4"
                            >
                              <div className="mb-4 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-400/10 text-[10px] font-black text-cyan-300">
                                    {String(
                                      index + 1
                                    ).padStart(2, "0")}
                                  </span>

                                  <span className="text-xs font-bold text-slate-300">
                                    Question {index + 1}
                                  </span>
                                </div>

                                {quizQuestions.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeQuizQuestion(
                                        index
                                      )
                                    }
                                    className="rounded-lg border border-red-400/10 bg-red-400/[0.03] px-2.5 py-1.5 text-[10px] font-bold text-red-300 transition hover:border-red-400/25 hover:bg-red-400/[0.07]"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>

                              {/* Question */}
                              <div className="mb-4">
                                <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-600">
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
                                  className="w-full resize-none rounded-xl border border-white/[0.07] bg-[#0a0c11] px-3 py-3 text-xs leading-5 text-white outline-none placeholder:text-slate-700 focus:border-cyan-400/35"
                                />
                              </div>

                              {/* Options */}
                              <div className="grid gap-3 sm:grid-cols-2">
                                {[
                                  {
                                    key: "option_a",
                                    label: "A",
                                    value:
                                      question.option_a,
                                  },
                                  {
                                    key: "option_b",
                                    label: "B",
                                    value:
                                      question.option_b,
                                  },
                                  {
                                    key: "option_c",
                                    label: "C",
                                    value:
                                      question.option_c,
                                  },
                                  {
                                    key: "option_d",
                                    label: "D",
                                    value:
                                      question.option_d,
                                  },
                                ].map((option) => (
                                  <div key={option.key}>
                                    <label className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-600">
                                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/[0.05] text-[9px] text-slate-400">
                                        {option.label}
                                      </span>
                                      Option
                                    </label>

                                    <input
                                      type="text"
                                      value={option.value}
                                      onChange={(event) =>
                                        updateQuizQuestion(
                                          index,
                                          option.key as keyof QuizQuestion,
                                          event.target.value
                                        )
                                      }
                                      placeholder={`Answer option ${option.label}`}
                                      className="w-full rounded-xl border border-white/[0.07] bg-[#0a0c11] px-3 py-2.5 text-xs text-white outline-none placeholder:text-slate-700 focus:border-cyan-400/35"
                                    />
                                  </div>
                                ))}
                              </div>

                              {/* Correct */}
                              <div className="mt-4">
                                <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-600">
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
                                  className="w-full rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] px-3 py-3 text-xs font-bold text-cyan-300 outline-none focus:border-cyan-400/40"
                                >
                                  <option value="A">
                                    Option A
                                  </option>

                                  <option value="B">
                                    Option B
                                  </option>

                                  <option value="C">
                                    Option C
                                  </option>

                                  <option value="D">
                                    Option D
                                  </option>
                                </select>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={addQuizQuestion}
                      disabled={loadingQuestions}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-400/20 bg-cyan-400/[0.025] px-4 py-3 text-xs font-bold text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="text-base">+</span>
                      Add Another Question
                    </button>
                  </div>
                </div>
              )}

              {/* Quest Type */}
              <div>
                <div className="mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                    Scheduling
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-300">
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
                      className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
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
                      <label className="block text-xs font-semibold text-slate-300">
                        Availability
                      </label>

                      <p className="mt-1 text-[11px] text-slate-600">
                        Leave empty for no date limit.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-slate-600">
                          From
                        </label>

                        <input
                          type="datetime-local"
                          value={form.available_from}
                          onChange={(event) =>
                            updateField(
                              "available_from",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-3 py-3 text-xs text-white outline-none focus:border-cyan-400/40"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-slate-600">
                          Until
                        </label>

                        <input
                          type="datetime-local"
                          value={form.available_until}
                          onChange={(event) =>
                            updateField(
                              "available_until",
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-3 py-3 text-xs text-white outline-none focus:border-cyan-400/40"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Active */}
              <label className="group flex cursor-pointer items-start gap-3 rounded-2xl border border-white/[0.07] bg-[#06080c] p-4 transition hover:border-cyan-400/15">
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
                  <span className="block text-xs font-bold text-white">
                    {editingQuestId
                      ? "Quest is active"
                      : "Publish immediately"}
                  </span>

                  <span className="mt-1.5 block text-[11px] leading-5 text-slate-600">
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
                className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3.5 text-sm font-black text-[#031018] shadow-lg shadow-cyan-500/10 transition hover:from-cyan-300 hover:to-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="relative">
                  {creating
                    ? "Creating Quest..."
                    : saving
                    ? "Saving Changes..."
                    : editingQuestId
                    ? "Save Quest Changes"
                    : "Create Quest"}
                </span>
              </button>
            </form>
          </section>

          {/* ========================================= */}
          {/* QUEST LIST */}
          {/* ========================================= */}

          <section className="min-w-0">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.8)]" />

                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                    Quest Library
                  </span>
                </div>

                <h2 className="text-2xl font-black tracking-tight text-white">
                  All Quests
                </h2>

                <p className="mt-1 text-xs text-slate-600">
                  {quests.length} quest
                  {quests.length === 1 ? "" : "s"} in the
                  database
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  loadQuests(walletAddress)
                }
                disabled={loadingQuests}
                className="self-start rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-xs font-bold text-slate-400 transition hover:border-cyan-400/20 hover:text-cyan-300 disabled:opacity-50 sm:self-auto"
              >
                {loadingQuests
                  ? "Loading..."
                  : "↻ Refresh"}
              </button>
            </div>

            {loadingQuests ? (
              <div className="rounded-3xl border border-white/[0.08] bg-[#0b0d11]/80 p-12 text-center backdrop-blur-xl">
                <div className="mx-auto mb-4 h-7 w-7 animate-spin rounded-full border-2 border-cyan-400/15 border-t-cyan-400" />

                <p className="text-sm text-slate-600">
                  Loading quests...
                </p>
              </div>
            ) : quests.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/[0.09] bg-[#0b0d11]/70 p-12 text-center backdrop-blur-xl">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.04]">
                  <img
                    src="/hedera-quest/logo.png"
                    alt="Pengu Rebels"
                    className="h-11 w-11 rounded-xl object-cover"
                  />
                </div>

                <h3 className="mt-5 text-lg font-bold text-white">
                  No quests found
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-600">
                  Create your first quest using the
                  management panel.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {quests.map((quest) => (
                  <article
                    key={quest.id}
                    className={`group relative overflow-hidden rounded-3xl border bg-[#0b0d11]/85 p-5 backdrop-blur-xl transition duration-300 sm:p-6 ${
                      editingQuestId === quest.id
                        ? "border-cyan-400/35 shadow-lg shadow-cyan-950/20"
                        : "border-white/[0.08] hover:-translate-y-0.5 hover:border-white/[0.14]"
                    }`}
                  >
                    <div
                      className={`pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full blur-3xl transition duration-500 ${
                        quest.is_active
                          ? "bg-cyan-400/[0.045] group-hover:bg-cyan-400/[0.08]"
                          : "bg-purple-400/[0.025]"
                      }`}
                    />

                    <div className="relative">
                      {/* Top */}
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="mb-3 flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] ${
                                quest.is_active
                                  ? "border-emerald-400/15 bg-emerald-400/[0.06] text-emerald-300"
                                  : "border-white/[0.07] bg-white/[0.03] text-slate-600"
                              }`}
                            >
                              {quest.is_active
                                ? "Active"
                                : "Inactive"}
                            </span>

                            <span className="rounded-full border border-cyan-400/10 bg-cyan-400/[0.05] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-cyan-300">
                              {quest.category}
                            </span>

                            <span className="rounded-full border border-purple-400/10 bg-purple-400/[0.05] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-purple-300">
                              {quest.difficulty}
                            </span>

                            <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-500">
                              {quest.quest_type}
                            </span>

                            {quest.verification_type ===
                              "quiz" && (
                              <span className="rounded-full border border-yellow-400/10 bg-yellow-400/[0.04] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-yellow-300">
                                Quiz
                              </span>
                            )}
                          </div>

                          <h3 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                            {quest.title}
                          </h3>

                          <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-500 sm:text-sm">
                            {quest.description}
                          </p>
                        </div>

                        {/* XP */}
                        <div className="shrink-0 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] px-5 py-3 text-center">
                          <div className="text-2xl font-black tracking-tight text-cyan-300">
                            {quest.xp_reward}
                          </div>

                          <div className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
                            XP Reward
                          </div>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="mt-5 grid gap-3 border-t border-white/[0.06] pt-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl bg-white/[0.018] p-3">
                          <div className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-700">
                            Verification
                          </div>

                          <div className="mt-1.5 text-xs font-semibold text-slate-400">
                            {quest.verification_type}
                          </div>
                        </div>

                        <div className="rounded-xl bg-white/[0.018] p-3">
                          <div className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-700">
                            Quest Type
                          </div>

                          <div className="mt-1.5 text-xs font-semibold capitalize text-slate-400">
                            {quest.quest_type}
                          </div>
                        </div>

                        <div className="rounded-xl bg-white/[0.018] p-3">
                          <div className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-700">
                            Available From
                          </div>

                          <div className="mt-1.5 text-xs font-semibold text-slate-400">
                            {formatDate(
                              quest.available_from
                            )}
                          </div>
                        </div>

                        <div className="rounded-xl bg-white/[0.018] p-3">
                          <div className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-700">
                            Available Until
                          </div>

                          <div className="mt-1.5 text-xs font-semibold text-slate-400">
                            {formatDate(
                              quest.available_until
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-5 flex flex-col gap-2 border-t border-white/[0.06] pt-5 sm:flex-row">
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
                          className="flex-1 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] px-4 py-2.5 text-xs font-bold text-cyan-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Edit Quest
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
                          className={`flex-1 rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            quest.is_active
                              ? "border-amber-400/15 bg-amber-400/[0.04] text-amber-300 hover:border-amber-400/30 hover:bg-amber-400/[0.08]"
                              : "border-emerald-400/15 bg-emerald-400/[0.04] text-emerald-300 hover:border-emerald-400/30 hover:bg-emerald-400/[0.08]"
                          }`}
                        >
                          {togglingId === quest.id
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
                          className="flex-1 rounded-xl border border-red-400/10 bg-red-400/[0.03] px-4 py-2.5 text-xs font-bold text-red-300 transition hover:border-red-400/25 hover:bg-red-400/[0.07] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === quest.id
                            ? "Deleting..."
                            : "Delete Quest"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-12 border-t border-white/[0.06] pt-6 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-700">
            Pengu Rebels · Hedera Quest · Admin
          </p>
        </footer>
      </div>
    </main>
  );
}