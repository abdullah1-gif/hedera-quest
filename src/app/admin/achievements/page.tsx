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
    <main className="min-h-screen bg-[#020617] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <a
              href="/admin"
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              ← Admin Dashboard
            </a>

            <a
              href="/admin/quests"
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              Quest Management
            </a>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Achievements Management
          </h1>

          <p className="mt-2 max-w-2xl text-slate-400">
            Create and manage achievements that players can unlock through
            their quest progress.
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {success}
          </div>
        )}

        {/* Create / Edit Form */}
        <section className="mb-10 rounded-2xl border border-white/10 bg-[#0f172a] p-5 shadow-xl sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                {editingAchievementId
                  ? "Edit Achievement"
                  : "Create Achievement"}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Configure the achievement requirement.
              </p>
            </div>

            {editingAchievementId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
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
                  className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
                />

                <p className="mt-1 text-xs text-slate-500">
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
                  className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-center text-2xl text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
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
                className="w-full resize-none rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60"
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
                  className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition focus:border-cyan-400/60"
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
                  className="w-full rounded-xl border border-white/10 bg-[#020617] px-4 py-3 text-white outline-none transition focus:border-cyan-400/60"
                />

                <p className="mt-1 text-xs text-slate-500">
                  Example: 1, 5, 10, 100, 500.
                </p>
              </div>
            </div>

            {/* Requirement Preview */}
            <div className="rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4">
              <div className="text-xs uppercase tracking-wide text-cyan-400/70">
                Requirement Preview
              </div>

              <div className="mt-2 text-sm text-slate-300">
                {requirementLabels[form.requirement_type] ||
                  form.requirement_type}{" "}
                <span className="font-semibold text-cyan-300">
                  {form.requirement_value || "0"}
                </span>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-cyan-500 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {saving
                ? editingAchievementId
                  ? "Updating..."
                  : "Creating..."
                : editingAchievementId
                ? "Update Achievement"
                : "Create Achievement"}
            </button>
          </form>
        </section>

        {/* Achievement List */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold">
                Existing Achievements
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {achievements.length} achievement
                {achievements.length === 1 ? "" : "s"} configured.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadAchievements()}
              disabled={loading}
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-10 text-center text-slate-400">
              Loading achievements...
            </div>
          ) : achievements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#0f172a] p-10 text-center">
              <div className="text-4xl">🏆</div>

              <h3 className="mt-4 text-lg font-semibold">
                No achievements yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Create your first achievement using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {achievements.map((achievement) => (
                <article
                  key={achievement.id}
                  className="rounded-2xl border border-white/10 bg-[#0f172a] p-5 shadow-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#020617] text-2xl">
                        {achievement.icon || "🏆"}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-semibold text-white">
                          {achievement.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {achievement.id}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-slate-400">
                    {achievement.description}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-[#020617] p-3">
                      <div className="text-xs text-slate-500">
                        Requirement
                      </div>

                      <div className="mt-1 text-sm font-medium text-white">
                        {requirementLabels[
                          achievement.requirement_type
                        ] || achievement.requirement_type}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#020617] p-3">
                      <div className="text-xs text-slate-500">
                        Required Value
                      </div>

                      <div className="mt-1 text-sm font-medium text-cyan-300">
                        {achievement.requirement_value}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEditing(achievement)}
                      disabled={
                        saving ||
                        deletingId === achievement.id
                      }
                      className="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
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
                      className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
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