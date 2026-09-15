"use client";

import { FormEvent, useEffect, useState } from "react";

type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string | null;
  requirement_type: string;
  requirement_value: number;
  created_at: string;
};

type AchievementForm = {
  name: string;
  description: string;
  icon: string;
  requirement_type: string;
  requirement_value: string;
};

const initialForm: AchievementForm = {
  name: "",
  description: "",
  icon: "🏆",
  requirement_type: "quests_completed",
  requirement_value: "1",
};

const requirementLabels: Record<string, string> = {
  quests_completed: "Quests Completed",
  xp: "Total XP",
  category_nft: "NFT Quest",
  category_defi: "DeFi Quest",
  category_exploration: "Exploration Quest",
};

export default function AdminAchievementsPage() {
  const [walletAddress, setWalletAddress] = useState("");

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [form, setForm] = useState<AchievementForm>(initialForm);

  const [editingAchievementId, setEditingAchievementId] = useState<
    string | null
  >(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const wallet = localStorage.getItem("hedera_wallet_address") || "";

    setWalletAddress(wallet);

    if (!wallet) {
      setLoading(false);
      setError("Please connect your admin wallet first.");
      return;
    }

    loadAchievements(wallet);
  }, []);

  async function loadAchievements(wallet = walletAddress) {
    if (!wallet) {
      setError("Admin wallet not connected.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/achievements?walletAddress=${encodeURIComponent(wallet)}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load achievements.");
      }

      setAchievements((result.achievements || []) as Achievement[]);
    } catch (err) {
      console.error("Load achievements error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load achievements."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateForm<K extends keyof AchievementForm>(
    field: K,
    value: AchievementForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingAchievementId(null);
    setError("");
  }

  function startEditing(achievement: Achievement) {
    setError("");
    setSuccess("");

    setEditingAchievementId(achievement.id);

    setForm({
      name: achievement.name || "",
      description: achievement.description || "",
      icon: achievement.icon || "🏆",
      requirement_type:
        achievement.requirement_type || "quests_completed",
      requirement_value: String(achievement.requirement_value ?? 1),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function validateForm() {
    if (!form.name.trim()) {
      return "Achievement name is required.";
    }

    if (!form.description.trim()) {
      return "Achievement description is required.";
    }

    const requirementValue = Number(form.requirement_value);

    if (!Number.isFinite(requirementValue) || requirementValue < 1) {
      return "Requirement value must be at least 1.";
    }

    return "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!walletAddress) {
      setError("Please connect your admin wallet first.");
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingAchievementId);

      const payload = {
        walletAddress,
        ...(isEditing ? { id: editingAchievementId } : {}),
        name: form.name.trim(),
        description: form.description.trim(),
        icon: form.icon.trim() || null,
        requirement_type: form.requirement_type,
        requirement_value: Number(form.requirement_value),
      };

      const response = await fetch("/api/admin/achievements", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            `Failed to ${isEditing ? "update" : "create"} achievement.`
        );
      }

      setSuccess(
        isEditing
          ? "Achievement updated successfully."
          : "Achievement created successfully."
      );

      resetForm();

      await loadAchievements(walletAddress);
    } catch (err) {
      console.error("Save achievement error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save achievement."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAchievement(achievement: Achievement) {
    if (!walletAddress) {
      setError("Admin wallet not connected.");
      return;
    }

    const confirmed = window.confirm(
      `Delete "${achievement.name}"?\n\nThis will also remove achievement records associated with users.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(achievement.id);
      setError("");
      setSuccess("");

      const response = await fetch("/api/admin/achievements", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          walletAddress,
          id: achievement.id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete achievement."
        );
      }

      if (editingAchievementId === achievement.id) {
        resetForm();
      }

      setSuccess("Achievement deleted successfully.");

      await loadAchievements(walletAddress);
    } catch (err) {
      console.error("Delete achievement error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete achievement."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
      {/* Premium Background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 top-[-120px] h-[420px] w-[420px] rounded-full bg-blue-600/[0.10] blur-[130px]" />
        <div className="absolute right-[-160px] top-[12%] h-[480px] w-[480px] rounded-full bg-purple-600/[0.08] blur-[150px]" />
        <div className="absolute bottom-[-180px] left-[30%] h-[420px] w-[420px] rounded-full bg-cyan-400/[0.06] blur-[140px]" />

        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.35)_55%,rgba(8,9,12,0.9)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <a
              href="/admin"
              className="group rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-sm font-medium text-slate-300 backdrop-blur-xl transition hover:border-cyan-400/20 hover:bg-white/[0.07] hover:text-white"
            >
              <span className="mr-1 transition-transform group-hover:-translate-x-0.5">
                ←
              </span>
              Admin Dashboard
            </a>

            <a
              href="/admin/quests"
              className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-sm font-medium text-slate-300 backdrop-blur-xl transition hover:border-blue-400/20 hover:bg-white/[0.07] hover:text-white"
            >
              Quest Management
            </a>

            <div className="ml-auto rounded-full border border-purple-400/20 bg-purple-400/[0.07] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-purple-300">
              Admin Only
            </div>
          </div>

          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.05] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]" />
              Achievement System
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              <span className="bg-gradient-to-r from-white via-cyan-100 to-blue-300 bg-clip-text text-transparent">
                Achievements Management
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Create and manage achievements that players can unlock through
              their quest progress.
            </p>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/[0.07] px-4 py-4 text-sm text-red-300 shadow-lg shadow-red-950/10">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-500/10">
              !
            </div>
            <div className="pt-1">{error}</div>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-4 text-sm text-emerald-300 shadow-lg shadow-emerald-950/10">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10">
              ✓
            </div>
            <div className="pt-1">{success}</div>
          </div>
        )}

        {/* Create / Edit Form */}
        <section className="relative mb-12 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0b0d11]/90 shadow-2xl shadow-black/20 backdrop-blur-xl">
          <div className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full bg-cyan-500/[0.055] blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 left-[20%] h-72 w-72 rounded-full bg-purple-500/[0.035] blur-[100px]" />

          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="mb-7 flex flex-wrap items-start justify-between gap-5">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.06] text-lg">
                    🏆
                  </span>

                  <h2 className="text-xl font-semibold text-white">
                    {editingAchievementId
                      ? "Edit Achievement"
                      : "Create Achievement"}
                  </h2>
                </div>

                <p className="text-sm text-slate-500">
                  Configure the achievement requirement.
                </p>
              </div>

              {editingAchievementId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-white/15 hover:bg-white/[0.07] hover:text-white"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-5 md:grid-cols-2">
                {/* Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Achievement Name
                  </label>

                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateForm("name", event.target.value)
                    }
                    placeholder="First Quest"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:bg-[#080a0f] focus:ring-2 focus:ring-cyan-400/[0.06]"
                  />

                  <p className="mt-2 text-xs text-slate-600">
                    Example: First Quest, Quest Master, NFT Explorer.
                  </p>
                </div>

                {/* Icon */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Icon
                  </label>

                  <input
                    type="text"
                    value={form.icon}
                    onChange={(event) =>
                      updateForm("icon", event.target.value)
                    }
                    placeholder="🏆"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-2.5 text-center text-2xl text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:bg-[#080a0f] focus:ring-2 focus:ring-cyan-400/[0.06]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateForm("description", event.target.value)
                  }
                  rows={3}
                  placeholder="Complete your first quest."
                  className="w-full resize-none rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:bg-[#080a0f] focus:ring-2 focus:ring-cyan-400/[0.06]"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {/* Requirement Type */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Requirement Type
                  </label>

                  <select
                    value={form.requirement_type}
                    onChange={(event) =>
                      updateForm(
                        "requirement_type",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-white outline-none transition focus:border-cyan-400/40 focus:bg-[#080a0f] focus:ring-2 focus:ring-cyan-400/[0.06]"
                  >
                    <option value="quests_completed">
                      Quests Completed
                    </option>

                    <option value="xp">Total XP</option>

                    <option value="category_nft">
                      NFT Quest
                    </option>

                    <option value="category_defi">
                      DeFi Quest
                    </option>

                    <option value="category_exploration">
                      Exploration Quest
                    </option>
                  </select>
                </div>

                {/* Requirement Value */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Requirement Value
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={form.requirement_value}
                    onChange={(event) =>
                      updateForm(
                        "requirement_value",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-white/[0.08] bg-[#06080c] px-4 py-3 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:bg-[#080a0f] focus:ring-2 focus:ring-cyan-400/[0.06]"
                  />

                  <p className="mt-2 text-xs text-slate-600">
                    Example: 1, 5, 10, 100, 500.
                  </p>
                </div>
              </div>

              {/* Requirement Preview */}
              <div className="relative overflow-hidden rounded-2xl border border-cyan-400/15 bg-gradient-to-r from-cyan-400/[0.06] via-blue-500/[0.035] to-purple-500/[0.04] p-4">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-cyan-400/[0.06] blur-2xl" />

                <div className="relative">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-400/70">
                    Requirement Preview
                  </div>

                  <div className="mt-2 text-sm text-slate-300">
                    {requirementLabels[form.requirement_type] ||
                      form.requirement_type}{" "}
                    <span className="font-bold text-cyan-300">
                      {form.requirement_value || "0"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3.5 font-semibold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:-translate-y-0.5 hover:from-cyan-300 hover:to-blue-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                <span className="relative z-10">
                  {saving
                    ? editingAchievementId
                      ? "Updating..."
                      : "Creating..."
                    : editingAchievementId
                    ? "Update Achievement"
                    : "Create Achievement"}
                </span>
              </button>
            </form>
          </div>
        </section>

        {/* Achievement List */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <h2 className="text-2xl font-semibold text-white sm:text-3xl">
                  Existing Achievements
                </h2>

                <span className="rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-2.5 py-1 text-xs font-semibold text-cyan-300">
                  {achievements.length}
                </span>
              </div>

              <p className="text-sm text-slate-500">
                {achievements.length} achievement
                {achievements.length === 1 ? "" : "s"} configured.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadAchievements()}
              disabled={loading}
              className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-cyan-400/20 hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="rounded-3xl border border-white/[0.08] bg-[#0b0d11]/80 p-12 text-center shadow-xl backdrop-blur-xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.05] text-2xl">
                ⏳
              </div>

              <p className="mt-4 text-sm text-slate-400">
                Loading achievements...
              </p>
            </div>
          ) : achievements.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/[0.10] bg-[#0b0d11]/70 p-12 text-center backdrop-blur-xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.035] text-3xl">
                🏆
              </div>

              <h3 className="mt-5 text-lg font-semibold text-white">
                No achievements yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Create your first achievement using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {achievements.map((achievement) => (
                <article
                  key={achievement.id}
                  className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0b0d11]/80 p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-cyan-400/[0.18] hover:bg-[#0d1015]/90 sm:p-6"
                >
                  <div className="pointer-events-none absolute -right-24 -top-24 h-48 w-48 rounded-full bg-cyan-400/[0.045] blur-[70px] transition group-hover:bg-cyan-400/[0.07]" />

                  <div className="relative flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/10 bg-gradient-to-br from-cyan-400/[0.08] to-blue-500/[0.05] text-2xl shadow-lg shadow-cyan-950/10">
                        {achievement.icon || "🏆"}
                      </div>

                      <div className="min-w-0 pt-1">
                        <h3 className="truncate text-lg font-semibold text-white">
                          {achievement.name}
                        </h3>

                        <p className="mt-1 truncate font-mono text-[11px] text-slate-600">
                          {achievement.id}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 rounded-full border border-emerald-400/10 bg-emerald-400/[0.045] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                      Active
                    </div>
                  </div>

                  <p className="relative mt-5 text-sm leading-6 text-slate-400">
                    {achievement.description}
                  </p>

                  <div className="relative mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/[0.07] bg-[#06080c]/80 p-4">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                        Requirement
                      </div>

                      <div className="mt-2 text-sm font-medium text-slate-200">
                        {requirementLabels[
                          achievement.requirement_type
                        ] || achievement.requirement_type}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] p-4">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                        Required Value
                      </div>

                      <div className="mt-2 text-xl font-bold text-cyan-300">
                        {achievement.requirement_value}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="relative mt-5 flex flex-wrap gap-2 border-t border-white/[0.06] pt-5">
                    <button
                      type="button"
                      onClick={() => startEditing(achievement)}
                      disabled={
                        saving ||
                        deletingId === achievement.id
                      }
                      className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.06] px-4 py-2.5 text-sm font-medium text-cyan-300 transition hover:border-cyan-400/25 hover:bg-cyan-400/[0.12] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteAchievement(achievement)
                      }
                      disabled={
                        deletingId === achievement.id ||
                        saving
                      }
                      className="rounded-xl border border-red-500/15 bg-red-500/[0.055] px-4 py-2.5 text-sm font-medium text-red-300 transition hover:border-red-500/25 hover:bg-red-500/[0.10] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingId === achievement.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}