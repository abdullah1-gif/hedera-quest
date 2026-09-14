"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Player = {
  id: string;
  wallet_address: string;
  username: string | null;
  xp: number;
  level: number;
  reputation: number;
  avatar_url: string | null;
  created_at: string;
};

type Quest = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  difficulty: string | null;
  xp_reward: number | null;
  verification_type: string | null;
  quest_type: string | null;
  is_active: boolean;
  available_from: string | null;
  available_until: string | null;
};

type QuestHistoryItem = {
  id: string;
  quest_id: string;
  completion_period: string | null;
  quiz_score: number | null;
  quiz_total: number | null;
  transaction_id: string | null;
  completed_at: string | null;
  quest: Quest | null;
};

type ApiResponse = {
  success?: boolean;
  player?: Player;
  message?: string;
};

type QuestHistoryApiResponse = {
  success?: boolean;
  player?: {
    id: string;
    wallet_address: string;
    username: string | null;
  };
  quests?: QuestHistoryItem[];
  total?: number;
  message?: string;
};

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Unknown";
  }

  return value.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDateTime(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Unknown";
  }

  return value.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCategory(category: string | null) {
  if (!category) {
    return "Unknown";
  }

  return category
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatQuestType(questType: string | null) {
  if (!questType) {
    return "Quest";
  }

  return questType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getDifficultyStyle(difficulty: string | null) {
  const value = (difficulty || "").toLowerCase();

  if (value === "easy") {
    return {
      background: "rgba(34,197,94,0.08)",
      border: "1px solid rgba(34,197,94,0.18)",
      color: "#86efac",
    };
  }

  if (value === "medium") {
    return {
      background: "rgba(234,179,8,0.08)",
      border: "1px solid rgba(234,179,8,0.18)",
      color: "#fde047",
    };
  }

  if (value === "hard") {
    return {
      background: "rgba(239,68,68,0.08)",
      border: "1px solid rgba(239,68,68,0.18)",
      color: "#fca5a5",
    };
  }

  return {
    background: "rgba(148,163,184,0.07)",
    border: "1px solid rgba(148,163,184,0.14)",
    color: "#cbd5e1",
  };
}

export default function PlayerDetailsPage() {
  const params = useParams();

  const playerId =
    typeof params.playerId === "string"
      ? params.playerId
      : "";

  const [walletAddress, setWalletAddress] = useState("");

  const [player, setPlayer] =
    useState<Player | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [xpAmount, setXpAmount] =
    useState("");

  const [reputationAmount, setReputationAmount] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState("");

  const [actionMessage, setActionMessage] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [questHistory, setQuestHistory] =
    useState<QuestHistoryItem[]>([]);

  const [questHistoryLoading, setQuestHistoryLoading] =
    useState(false);

  const [questHistoryError, setQuestHistoryError] =
    useState("");

  const [questHistoryTotal, setQuestHistoryTotal] =
    useState(0);

  useEffect(() => {
    const wallet =
      localStorage.getItem(
        "hedera_wallet_address"
      )?.trim() || "";

    setWalletAddress(wallet);
  }, []);

  useEffect(() => {
    if (!walletAddress || !playerId) {
      return;
    }

    async function loadPlayer() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/admin/players/${encodeURIComponent(
            playerId
          )}?walletAddress=${encodeURIComponent(
            walletAddress
          )}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: ApiResponse =
          await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to load player."
          );
        }

        if (!data.success || !data.player) {
          throw new Error(
            data.message ||
              "Player not found."
          );
        }

        setPlayer(data.player);
      } catch (err) {
        console.error(
          "Player details error:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load player."
        );
      } finally {
        setLoading(false);
      }
    }

    loadPlayer();
  }, [walletAddress, playerId]);

  useEffect(() => {
    if (!walletAddress || !playerId) {
      return;
    }

    async function loadQuestHistory() {
      setQuestHistoryLoading(true);
      setQuestHistoryError("");

      try {
        const response = await fetch(
          `/api/admin/players/${encodeURIComponent(
            playerId
          )}/quests?walletAddress=${encodeURIComponent(
            walletAddress
          )}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: QuestHistoryApiResponse =
          await response
            .json()
            .catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to load quest history."
          );
        }

        if (!data.success) {
          throw new Error(
            data.message ||
              "Failed to load quest history."
          );
        }

        setQuestHistory(
          Array.isArray(data.quests)
            ? data.quests
            : []
        );

        setQuestHistoryTotal(
          Number(data.total || 0)
        );
      } catch (err) {
        console.error(
          "Quest history error:",
          err
        );

        setQuestHistoryError(
          err instanceof Error
            ? err.message
            : "Failed to load quest history."
        );
      } finally {
        setQuestHistoryLoading(false);
      }
    }

    loadQuestHistory();
  }, [walletAddress, playerId]);

  async function handlePlayerAction(
    action:
      | "update_xp"
      | "update_reputation",
    amountValue: string,
    clearInput: () => void
  ) {
    const amount = Number(amountValue);

    if (!Number.isFinite(amount)) {
      setActionError(
        "Please enter a valid amount."
      );
      setActionMessage("");
      return;
    }

    if (!Number.isInteger(amount)) {
      setActionError(
        "Amount must be a whole number."
      );
      setActionMessage("");
      return;
    }

    if (amount === 0) {
      setActionError(
        "Amount cannot be zero."
      );
      setActionMessage("");
      return;
    }

    if (!walletAddress || !playerId) {
      setActionError(
        "Admin wallet or player ID is missing."
      );
      setActionMessage("");
      return;
    }

    const actionKey =
      `${action}-${amount}`;

    setActionLoading(actionKey);
    setActionError("");
    setActionMessage("");

    try {
      const response = await fetch(
        `/api/admin/players/${encodeURIComponent(
          playerId
        )}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            action,
            amount,
          }),
        }
      );

      const data: ApiResponse =
        await response
          .json()
          .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update player."
        );
      }

      if (!data.success || !data.player) {
        throw new Error(
          data.message ||
            "Player update failed."
        );
      }

      setPlayer(data.player);
      clearInput();

      setActionMessage(
        data.message ||
          "Player updated successfully."
      );
    } catch (err) {
      console.error(
        "Player action error:",
        err
      );

      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to update player."
      );
    } finally {
      setActionLoading("");
    }
  }

  function handleQuickXp(amount: number) {
    handlePlayerAction(
      "update_xp",
      String(amount),
      () => setXpAmount("")
    );
  }

  function handleQuickReputation(
    amount: number
  ) {
    handlePlayerAction(
      "update_reputation",
      String(amount),
      () => setReputationAmount("")
    );
  }

  if (loading) {
    return (
      <main style={pageStyle}>
        <div style={containerStyle}>
          <div style={loadingStyle}>
            <div
              style={{
                fontSize: "34px",
                marginBottom: "12px",
              }}
            >
              ⏳
            </div>

            Loading player...
          </div>
        </div>
      </main>
    );
  }

  if (error || !player) {
    return (
      <main style={pageStyle}>
        <div style={containerStyle}>
          <Link
            href="/admin/players"
            style={backLinkStyle}
          >
            ← Back to Players
          </Link>

          <div
            style={{
              marginTop: "24px",
              padding: "24px",
              borderRadius: "16px",
              border:
                "1px solid rgba(239,68,68,0.25)",
              background:
                "rgba(239,68,68,0.08)",
              color: "#fca5a5",
            }}
          >
            {error || "Player not found."}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={pageStyle}>
      <div style={containerStyle}>
        {/* Top Navigation */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            flexWrap: "wrap",
            marginBottom: "28px",
          }}
        >
          <Link
            href="/admin/players"
            style={backLinkStyle}
          >
            ← Back to Players
          </Link>

          <div
            style={{
              color: "#64748b",
              fontSize: "13px",
            }}
          >
            Player Details
          </div>
        </div>

        {/* Hero */}
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "32px",
            borderRadius: "20px",
            background:
              "linear-gradient(135deg, rgba(15,23,42,0.96), rgba(15,23,42,0.72))",
            border:
              "1px solid rgba(63,167,255,0.16)",
            boxShadow:
              "0 25px 70px rgba(0,0,0,0.28)",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: "260px",
              height: "260px",
              borderRadius: "50%",
              background:
                "rgba(30,136,255,0.09)",
              filter: "blur(70px)",
              top: "-130px",
              right: "-70px",
            }}
          />

          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "22px",
              flexWrap: "wrap",
            }}
          >
            {player.avatar_url ? (
              <img
                src={player.avatar_url}
                alt={
                  player.username ||
                  "Player avatar"
                }
                style={{
                  width: "100px",
                  height: "100px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border:
                    "3px solid rgba(63,167,255,0.4)",
                  boxShadow:
                    "0 10px 30px rgba(0,0,0,0.25)",
                }}
              />
            ) : (
              <div
                style={{
                  width: "100px",
                  height: "100px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "48px",
                  background:
                    "linear-gradient(135deg, rgba(30,136,255,0.2), rgba(63,167,255,0.05))",
                  border:
                    "3px solid rgba(63,167,255,0.25)",
                }}
              >
                🐧
              </div>
            )}

            <div>
              <div
                style={{
                  color: "#3fa7ff",
                  fontSize: "12px",
                  fontWeight: 800,
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  marginBottom: "7px",
                }}
              >
                Hedera Quest Player
              </div>

              <h1
                style={{
                  margin: 0,
                  fontSize: "34px",
                  fontWeight: 900,
                  letterSpacing: "-0.8px",
                }}
              >
                {player.username ||
                  "Anonymous Player"}
              </h1>

              <div
                style={{
                  marginTop: "8px",
                  color: "#94a3b8",
                  fontFamily: "monospace",
                  fontSize: "13px",
                  wordBreak: "break-all",
                }}
              >
                {player.wallet_address}
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
            marginBottom: "20px",
          }}
        >
          <StatCard
            icon="⚡"
            label="Total XP"
            value={Number(
              player.xp || 0
            ).toLocaleString()}
          />

          <StatCard
            icon="🏆"
            label="Current Level"
            value={`Level ${
              player.level || 1
            }`}
          />

          <StatCard
            icon="⭐"
            label="Reputation"
            value={Number(
              player.reputation || 0
            ).toLocaleString()}
          />

          <StatCard
            icon="📅"
            label="Joined"
            value={formatDate(
              player.created_at
            )}
          />
        </div>

        {/* Information */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {/* Account Information */}
          <section style={cardStyle}>
            <h2 style={sectionTitle}>
              Account Information
            </h2>

            <InfoRow
              label="Username"
              value={
                player.username ||
                "Anonymous Player"
              }
            />

            <InfoRow
              label="Wallet Address"
              value={player.wallet_address}
              mono
            />

            <InfoRow
              label="Player ID"
              value={player.id}
              mono
            />

            <InfoRow
              label="Joined"
              value={formatDateTime(
                player.created_at
              )}
            />
          </section>

          {/* Progress */}
          <section style={cardStyle}>
            <h2 style={sectionTitle}>
              Player Progress
            </h2>

            <InfoRow
              label="XP"
              value={`${Number(
                player.xp || 0
              ).toLocaleString()} XP`}
            />

            <InfoRow
              label="Level"
              value={`Level ${
                player.level || 1
              }`}
            />

            <InfoRow
              label="Reputation"
              value={Number(
                player.reputation || 0
              ).toLocaleString()}
            />

            <div
              style={{
                marginTop: "18px",
                padding: "14px",
                borderRadius: "12px",
                background:
                  "rgba(30,136,255,0.07)",
                border:
                  "1px solid rgba(30,136,255,0.12)",
                color: "#94a3b8",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              Player progress can now be
              managed by the admin using the
              Player Actions below.
            </div>
          </section>
        </div>

        {/* Player Actions */}
        <section
          style={{
            ...cardStyle,
            marginTop: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "20px",
            }}
          >
            <div>
              <h2
                style={{
                  ...sectionTitle,
                  marginBottom: "5px",
                }}
              >
                Player Actions
              </h2>

              <div
                style={{
                  color: "#64748b",
                  fontSize: "13px",
                }}
              >
                Manage player XP and reputation
              </div>
            </div>

            <div
              style={{
                padding: "7px 11px",
                borderRadius: "999px",
                background:
                  "rgba(34,197,94,0.08)",
                border:
                  "1px solid rgba(34,197,94,0.16)",
                color: "#86efac",
                fontSize: "11px",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.6px",
              }}
            >
              Admin Only
            </div>
          </div>

          {/* Action Messages */}
          {actionMessage && (
            <div
              style={{
                marginBottom: "18px",
                padding: "13px 15px",
                borderRadius: "12px",
                background:
                  "rgba(34,197,94,0.08)",
                border:
                  "1px solid rgba(34,197,94,0.18)",
                color: "#86efac",
                fontSize: "13px",
                lineHeight: 1.5,
              }}
            >
              ✓ {actionMessage}
            </div>
          )}

          {actionError && (
            <div
              style={{
                marginBottom: "18px",
                padding: "13px 15px",
                borderRadius: "12px",
                background:
                  "rgba(239,68,68,0.08)",
                border:
                  "1px solid rgba(239,68,68,0.18)",
                color: "#fca5a5",
                fontSize: "13px",
                lineHeight: 1.5,
              }}
            >
              ⚠ {actionError}
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "18px",
            }}
          >
            {/* XP Management */}
            <ActionCard
              icon="⚡"
              title="Manage XP"
              description={`Current XP: ${Number(
                player.xp || 0
              ).toLocaleString()}`}
            >
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginBottom: "12px",
                }}
              >
                {[100, 250, 500].map(
                  (amount) => (
                    <button
                      key={`xp-add-${amount}`}
                      type="button"
                      onClick={() =>
                        handleQuickXp(amount)
                      }
                      disabled={
                        actionLoading !== ""
                      }
                      style={smallAddButtonStyle}
                    >
                      +{amount} XP
                    </button>
                  )
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginBottom: "14px",
                }}
              >
                {[100, 250, 500].map(
                  (amount) => (
                    <button
                      key={`xp-remove-${amount}`}
                      type="button"
                      onClick={() =>
                        handleQuickXp(-amount)
                      }
                      disabled={
                        actionLoading !== ""
                      }
                      style={smallRemoveButtonStyle}
                    >
                      −{amount} XP
                    </button>
                  )
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                }}
              >
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={xpAmount}
                  onChange={(event) =>
                    setXpAmount(
                      event.target.value
                    )
                  }
                  placeholder="Custom XP amount"
                  style={inputStyle}
                />

                <button
                  type="button"
                  onClick={() =>
                    handlePlayerAction(
                      "update_xp",
                      xpAmount,
                      () => setXpAmount("")
                    )
                  }
                  disabled={
                    actionLoading !== "" ||
                    !xpAmount
                  }
                  style={{
                    ...primaryButtonStyle,
                    opacity:
                      actionLoading !== "" ||
                      !xpAmount
                        ? 0.5
                        : 1,
                  }}
                >
                  {actionLoading.startsWith(
                    "update_xp-"
                  )
                    ? "..."
                    : "Add"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePlayerAction(
                      "update_xp",
                      `-${xpAmount}`,
                      () => setXpAmount("")
                    )
                  }
                  disabled={
                    actionLoading !== "" ||
                    !xpAmount
                  }
                  style={{
                    ...dangerButtonStyle,
                    opacity:
                      actionLoading !== "" ||
                      !xpAmount
                        ? 0.5
                        : 1,
                  }}
                >
                  Remove
                </button>
              </div>
            </ActionCard>

            {/* Reputation Management */}
            <ActionCard
              icon="⭐"
              title="Manage Reputation"
              description={`Current reputation: ${Number(
                player.reputation || 0
              ).toLocaleString()}`}
            >
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginBottom: "12px",
                }}
              >
                {[1, 5, 10].map(
                  (amount) => (
                    <button
                      key={`rep-add-${amount}`}
                      type="button"
                      onClick={() =>
                        handleQuickReputation(
                          amount
                        )
                      }
                      disabled={
                        actionLoading !== ""
                      }
                      style={smallAddButtonStyle}
                    >
                      +{amount}
                    </button>
                  )
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginBottom: "14px",
                }}
              >
                {[1, 5, 10].map(
                  (amount) => (
                    <button
                      key={`rep-remove-${amount}`}
                      type="button"
                      onClick={() =>
                        handleQuickReputation(
                          -amount
                        )
                      }
                      disabled={
                        actionLoading !== ""
                      }
                      style={smallRemoveButtonStyle}
                    >
                      −{amount}
                    </button>
                  )
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                }}
              >
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={reputationAmount}
                  onChange={(event) =>
                    setReputationAmount(
                      event.target.value
                    )
                  }
                  placeholder="Custom reputation"
                  style={inputStyle}
                />

                <button
                  type="button"
                  onClick={() =>
                    handlePlayerAction(
                      "update_reputation",
                      reputationAmount,
                      () =>
                        setReputationAmount("")
                    )
                  }
                  disabled={
                    actionLoading !== "" ||
                    !reputationAmount
                  }
                  style={{
                    ...primaryButtonStyle,
                    opacity:
                      actionLoading !== "" ||
                      !reputationAmount
                        ? 0.5
                        : 1,
                  }}
                >
                  {actionLoading.startsWith(
                    "update_reputation-"
                  )
                    ? "..."
                    : "Add"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePlayerAction(
                      "update_reputation",
                      `-${reputationAmount}`,
                      () =>
                        setReputationAmount("")
                    )
                  }
                  disabled={
                    actionLoading !== "" ||
                    !reputationAmount
                  }
                  style={{
                    ...dangerButtonStyle,
                    opacity:
                      actionLoading !== "" ||
                      !reputationAmount
                        ? 0.5
                        : 1,
                  }}
                >
                  Remove
                </button>
              </div>
            </ActionCard>
          </div>

          <div
            style={{
              marginTop: "18px",
              padding: "13px 15px",
              borderRadius: "12px",
              background:
                "rgba(148,163,184,0.04)",
              border:
                "1px solid rgba(148,163,184,0.08)",
              color: "#64748b",
              fontSize: "12px",
              lineHeight: 1.6,
            }}
          >
            XP changes automatically recalculate
            the player's level. XP and reputation
            cannot be reduced below zero.
          </div>
        </section>

        {/* Quest History */}
        <section
          style={{
            ...cardStyle,
            marginTop: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "20px",
            }}
          >
            <div>
              <h2
                style={{
                  ...sectionTitle,
                  marginBottom: "5px",
                }}
              >
                Quest History
              </h2>

              <div
                style={{
                  color: "#64748b",
                  fontSize: "13px",
                }}
              >
                Complete record of quests finished by this player
              </div>
            </div>

            <div
              style={{
                padding: "8px 13px",
                borderRadius: "999px",
                background:
                  "rgba(30,136,255,0.08)",
                border:
                  "1px solid rgba(30,136,255,0.16)",
                color: "#7cc4ff",
                fontSize: "12px",
                fontWeight: 800,
              }}
            >
              {questHistoryTotal}{" "}
              {questHistoryTotal === 1
                ? "Completion"
                : "Completions"}
            </div>
          </div>

          {questHistoryLoading && (
            <div
              style={{
                padding: "36px 20px",
                textAlign: "center",
                color: "#94a3b8",
                fontSize: "14px",
              }}
            >
              <div
                style={{
                  fontSize: "28px",
                  marginBottom: "10px",
                }}
              >
                ⏳
              </div>

              Loading quest history...
            </div>
          )}

          {!questHistoryLoading &&
            questHistoryError && (
              <div
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  background:
                    "rgba(239,68,68,0.08)",
                  border:
                    "1px solid rgba(239,68,68,0.18)",
                  color: "#fca5a5",
                  fontSize: "13px",
                  lineHeight: 1.5,
                }}
              >
                ⚠ {questHistoryError}
              </div>
            )}

          {!questHistoryLoading &&
            !questHistoryError &&
            questHistory.length === 0 && (
              <div
                style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  borderRadius: "14px",
                  background:
                    "rgba(2,6,23,0.35)",
                  border:
                    "1px solid rgba(148,163,184,0.08)",
                }}
              >
                <div
                  style={{
                    fontSize: "38px",
                    marginBottom: "10px",
                  }}
                >
                  📜
                </div>

                <div
                  style={{
                    color: "#e2e8f0",
                    fontSize: "16px",
                    fontWeight: 800,
                    marginBottom: "6px",
                  }}
                >
                  No Quest History
                </div>

                <div
                  style={{
                    color: "#64748b",
                    fontSize: "13px",
                  }}
                >
                  This player has not completed any quests yet.
                </div>
              </div>
            )}

          {!questHistoryLoading &&
            !questHistoryError &&
            questHistory.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gap: "12px",
                }}
              >
                {questHistory.map(
                  (completion, index) => {
                    const quest =
                      completion.quest;

                    const difficultyStyle =
                      getDifficultyStyle(
                        quest?.difficulty || null
                      );

                    return (
                      <div
                        key={completion.id}
                        style={{
                          padding: "18px",
                          borderRadius: "15px",
                          background:
                            "rgba(2,6,23,0.42)",
                          border:
                            "1px solid rgba(148,163,184,0.1)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent:
                              "space-between",
                            alignItems: "flex-start",
                            gap: "14px",
                            flexWrap: "wrap",
                          }}
                        >
                          {/* Quest Main Info */}
                          <div
                            style={{
                              display: "flex",
                              gap: "14px",
                              alignItems:
                                "flex-start",
                              minWidth: 0,
                              flex: 1,
                            }}
                          >
                            <div
                              style={{
                                width: "42px",
                                height: "42px",
                                flexShrink: 0,
                                borderRadius:
                                  "12px",
                                display: "flex",
                                alignItems:
                                  "center",
                                justifyContent:
                                  "center",
                                background:
                                  "rgba(30,136,255,0.1)",
                                border:
                                  "1px solid rgba(30,136,255,0.16)",
                                fontSize: "20px",
                              }}
                            >
                              {quest?.quest_type
                                ?.toLowerCase()
                                .includes("quiz")
                                ? "🧠"
                                : quest?.category
                                    ?.toLowerCase()
                                    .includes(
                                      "nft"
                                    )
                                ? "🎨"
                                : quest?.category
                                    ?.toLowerCase()
                                    .includes(
                                      "defi"
                                    )
                                ? "💰"
                                : "⚔️"}
                            </div>

                            <div
                              style={{
                                minWidth: 0,
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems:
                                    "center",
                                  gap: "8px",
                                  flexWrap:
                                    "wrap",
                                  marginBottom:
                                    "6px",
                                }}
                              >
                                <h3
                                  style={{
                                    margin: 0,
                                    color:
                                      "#f8fafc",
                                    fontSize:
                                      "16px",
                                    fontWeight:
                                      800,
                                  }}
                                >
                                  {quest?.title ||
                                    "Deleted Quest"}
                                </h3>

                                {quest?.difficulty && (
                                  <span
                                    style={{
                                      ...difficultyStyle,
                                      padding:
                                        "4px 8px",
                                      borderRadius:
                                        "999px",
                                      fontSize:
                                        "10px",
                                      fontWeight:
                                        800,
                                      textTransform:
                                        "uppercase",
                                      letterSpacing:
                                        "0.5px",
                                    }}
                                  >
                                    {
                                      quest.difficulty
                                    }
                                  </span>
                                )}
                              </div>

                              <div
                                style={{
                                  display: "flex",
                                  gap: "8px",
                                  flexWrap:
                                    "wrap",
                                  color:
                                    "#64748b",
                                  fontSize:
                                    "12px",
                                }}
                              >
                                <span>
                                  {formatCategory(
                                    quest?.category ||
                                      null
                                  )}
                                </span>

                                <span>
                                  •
                                </span>

                                <span>
                                  {formatQuestType(
                                    quest?.quest_type ||
                                      null
                                  )}
                                </span>

                                {quest?.xp_reward !==
                                  null &&
                                  quest?.xp_reward !==
                                    undefined && (
                                    <>
                                      <span>
                                        •
                                      </span>

                                      <span
                                        style={{
                                          color:
                                            "#86efac",
                                          fontWeight:
                                            700,
                                        }}
                                      >
                                        +
                                        {
                                          quest.xp_reward
                                        }{" "}
                                        XP
                                      </span>
                                    </>
                                  )}
                              </div>
                            </div>
                          </div>

                          {/* Completion Number */}
                          <div
                            style={{
                              color: "#475569",
                              fontSize: "11px",
                              fontWeight: 700,
                            }}
                          >
                            #{index + 1}
                          </div>
                        </div>

                        {/* Completion Details */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "repeat(auto-fit, minmax(180px, 1fr))",
                            gap: "10px",
                            marginTop: "16px",
                          }}
                        >
                          <HistoryDetail
                            label="Completed"
                            value={
                              completion.completed_at
                                ? formatDateTime(
                                    completion.completed_at
                                  )
                                : "Unknown"
                            }
                          />

                          <HistoryDetail
                            label="Period"
                            value={
                              completion.completion_period ||
                              "N/A"
                            }
                          />

                          {completion.quiz_total !==
                            null &&
                            completion.quiz_total !==
                              undefined && (
                              <HistoryDetail
                                label="Quiz Score"
                                value={
                                  completion.quiz_score !==
                                    null &&
                                  completion.quiz_score !==
                                    undefined
                                    ? `${completion.quiz_score} / ${completion.quiz_total}`
                                    : `— / ${completion.quiz_total}`
                                }
                              />
                            )}

                          <HistoryDetail
                            label="Quest ID"
                            value={
                              completion.quest_id ||
                              "Unknown"
                            }
                            mono
                          />
                        </div>

                        {/* Transaction */}
                        {completion.transaction_id && (
                          <div
                            style={{
                              marginTop: "12px",
                              padding: "11px 12px",
                              borderRadius: "10px",
                              background:
                                "rgba(30,136,255,0.05)",
                              border:
                                "1px solid rgba(30,136,255,0.09)",
                            }}
                          >
                            <div
                              style={{
                                color:
                                  "#64748b",
                                fontSize:
                                  "10px",
                                fontWeight:
                                  800,
                                textTransform:
                                  "uppercase",
                                letterSpacing:
                                  "0.6px",
                                marginBottom:
                                  "5px",
                              }}
                            >
                              Transaction ID
                            </div>

                            <div
                              style={{
                                color:
                                  "#7cc4ff",
                                fontFamily:
                                  "monospace",
                                fontSize:
                                  "12px",
                                wordBreak:
                                  "break-all",
                              }}
                            >
                              {
                                completion.transaction_id
                              }
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            )}
        </section>
      </div>
    </main>
  );
}

function ActionCard({
  icon,
  title,
  description,
  children,
}: {
  icon: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        padding: "20px",
        borderRadius: "16px",
        background:
          "rgba(2,6,23,0.42)",
        border:
          "1px solid rgba(148,163,184,0.1)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "6px",
        }}
      >
        <span
          style={{
            fontSize: "20px",
          }}
        >
          {icon}
        </span>

        <h3
          style={{
            margin: 0,
            color: "#f8fafc",
            fontSize: "16px",
            fontWeight: 800,
          }}
        >
          {title}
        </h3>
      </div>

      <div
        style={{
          color: "#64748b",
          fontSize: "12px",
          marginBottom: "18px",
        }}
      >
        {description}
      </div>

      {children}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div
      style={{
        padding: "20px",
        borderRadius: "16px",
        background:
          "rgba(15,23,42,0.74)",
        border:
          "1px solid rgba(148,163,184,0.14)",
        boxShadow:
          "0 12px 35px rgba(0,0,0,0.18)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "13px",
        }}
      >
        <span
          style={{
            color: "#94a3b8",
            fontSize: "13px",
            fontWeight: 700,
          }}
        >
          {label}
        </span>

        <span style={{ fontSize: "21px" }}>
          {icon}
        </span>
      </div>

      <div
        style={{
          color: "#f8fafc",
          fontSize: "25px",
          fontWeight: 900,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function InfoRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div
      style={{
        padding: "14px 0",
        borderBottom:
          "1px solid rgba(148,163,184,0.08)",
      }}
    >
      <div
        style={{
          color: "#64748b",
          fontSize: "12px",
          fontWeight: 700,
          marginBottom: "6px",
          textTransform: "uppercase",
          letterSpacing: "0.6px",
        }}
      >
        {label}
      </div>

      <div
        style={{
          color: "#e2e8f0",
          fontSize: "14px",
          fontFamily: mono
            ? "monospace"
            : "inherit",
          wordBreak: mono
            ? "break-all"
            : "normal",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function HistoryDetail({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div
      style={{
        padding: "11px 12px",
        borderRadius: "10px",
        background:
          "rgba(148,163,184,0.035)",
        border:
          "1px solid rgba(148,163,184,0.07)",
      }}
    >
      <div
        style={{
          color: "#64748b",
          fontSize: "10px",
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: "0.5px",
          marginBottom: "5px",
        }}
      >
        {label}
      </div>

      <div
        style={{
          color: "#cbd5e1",
          fontSize: "12px",
          fontFamily: mono
            ? "monospace"
            : "inherit",
          wordBreak: mono
            ? "break-all"
            : "normal",
        }}
      >
        {value}
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background:
    "radial-gradient(circle at top, rgba(30,136,255,0.12), transparent 35%), #020617",
  color: "#f8fafc",
  padding: "32px",
};

const containerStyle: React.CSSProperties = {
  maxWidth: "1200px",
  margin: "0 auto",
};

const loadingStyle: React.CSSProperties = {
  minHeight: "70vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  color: "#94a3b8",
};

const backLinkStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  textDecoration: "none",
  color: "#60b5ff",
  fontSize: "14px",
  fontWeight: 700,
};

const cardStyle: React.CSSProperties = {
  padding: "24px",
  borderRadius: "18px",
  background:
    "rgba(15,23,42,0.74)",
  border:
    "1px solid rgba(148,163,184,0.14)",
  boxShadow:
    "0 15px 45px rgba(0,0,0,0.2)",
};

const sectionTitle: React.CSSProperties = {
  margin: "0 0 8px",
  fontSize: "18px",
  fontWeight: 800,
  color: "#f8fafc",
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  minWidth: "140px",
  padding: "11px 12px",
  borderRadius: "10px",
  border:
    "1px solid rgba(148,163,184,0.16)",
  background:
    "rgba(15,23,42,0.8)",
  color: "#f8fafc",
  outline: "none",
  fontSize: "13px",
};

const primaryButtonStyle: React.CSSProperties = {
  padding: "11px 15px",
  borderRadius: "10px",
  border:
    "1px solid rgba(63,167,255,0.35)",
  background:
    "rgba(30,136,255,0.15)",
  color: "#7cc4ff",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
};

const dangerButtonStyle: React.CSSProperties = {
  padding: "11px 15px",
  borderRadius: "10px",
  border:
    "1px solid rgba(239,68,68,0.25)",
  background:
    "rgba(239,68,68,0.08)",
  color: "#fca5a5",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
};

const smallAddButtonStyle: React.CSSProperties = {
  padding: "8px 11px",
  borderRadius: "9px",
  border:
    "1px solid rgba(34,197,94,0.18)",
  background:
    "rgba(34,197,94,0.07)",
  color: "#86efac",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 700,
};

const smallRemoveButtonStyle: React.CSSProperties = {
  padding: "8px 11px",
  borderRadius: "9px",
  border:
    "1px solid rgba(239,68,68,0.18)",
  background:
    "rgba(239,68,68,0.06)",
  color: "#fca5a5",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 700,
};