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
    typeof params.playerId === "string" ? params.playerId : "";

  const [walletAddress, setWalletAddress] = useState("");

  const [player, setPlayer] = useState<Player | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [xpAmount, setXpAmount] = useState("");

  const [reputationAmount, setReputationAmount] = useState("");

  const [actionLoading, setActionLoading] = useState("");

  const [actionMessage, setActionMessage] = useState("");

  const [actionError, setActionError] = useState("");

  const [questHistory, setQuestHistory] = useState<QuestHistoryItem[]>([]);

  const [questHistoryLoading, setQuestHistoryLoading] = useState(false);

  const [questHistoryError, setQuestHistoryError] = useState("");

  const [questHistoryTotal, setQuestHistoryTotal] = useState(0);

  useEffect(() => {
    const wallet =
      localStorage.getItem("hedera_wallet_address")?.trim() || "";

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
          )}?walletAddress=${encodeURIComponent(walletAddress)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: ApiResponse =
          await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load player."
          );
        }

        if (!data.success || !data.player) {
          throw new Error(
            data.message || "Player not found."
          );
        }

        setPlayer(data.player);
      } catch (err) {
        console.error("Player details error:", err);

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
          )}/quests?walletAddress=${encodeURIComponent(walletAddress)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: QuestHistoryApiResponse =
          await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load quest history."
          );
        }

        if (!data.success) {
          throw new Error(
            data.message || "Failed to load quest history."
          );
        }

        setQuestHistory(
          Array.isArray(data.quests) ? data.quests : []
        );

        setQuestHistoryTotal(Number(data.total || 0));
      } catch (err) {
        console.error("Quest history error:", err);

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
    action: "update_xp" | "update_reputation",
    amountValue: string,
    clearInput: () => void
  ) {
    const amount = Number(amountValue);

    if (!Number.isFinite(amount)) {
      setActionError("Please enter a valid amount.");
      setActionMessage("");
      return;
    }

    if (!Number.isInteger(amount)) {
      setActionError("Amount must be a whole number.");
      setActionMessage("");
      return;
    }

    if (amount === 0) {
      setActionError("Amount cannot be zero.");
      setActionMessage("");
      return;
    }

    if (!walletAddress || !playerId) {
      setActionError("Admin wallet or player ID is missing.");
      setActionMessage("");
      return;
    }

    const actionKey = `${action}-${amount}`;

    setActionLoading(actionKey);
    setActionError("");
    setActionMessage("");

    try {
      const response = await fetch(
        `/api/admin/players/${encodeURIComponent(playerId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            action,
            amount,
          }),
        }
      );

      const data: ApiResponse =
        await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update player."
        );
      }

      if (!data.success || !data.player) {
        throw new Error(
          data.message || "Player update failed."
        );
      }

      setPlayer(data.player);
      clearInput();

      setActionMessage(
        data.message || "Player updated successfully."
      );
    } catch (err) {
      console.error("Player action error:", err);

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

  function handleQuickReputation(amount: number) {
    handlePlayerAction(
      "update_reputation",
      String(amount),
      () => setReputationAmount("")
    );
  }

  if (loading) {
    return (
      <main style={pageStyle}>
        <BackgroundAtmosphere />

        <div style={containerStyle}>
          <div style={loadingStyle}>
            <div style={loadingOrb}>
              <div style={loadingDot} />
            </div>

            <div
              style={{
                color: "#94a3b8",
                fontSize: "14px",
                fontWeight: 700,
              }}
            >
              Loading player...
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !player) {
    return (
      <main style={pageStyle}>
        <BackgroundAtmosphere />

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
              padding: "22px",
              borderRadius: "16px",
              border: "1px solid rgba(239,68,68,0.22)",
              background:
                "linear-gradient(135deg, rgba(239,68,68,0.09), rgba(127,29,29,0.04))",
              color: "#fca5a5",
              fontSize: "14px",
            }}
          >
            <div
              style={{
                color: "#fecaca",
                fontWeight: 900,
                marginBottom: "5px",
              }}
            >
              Unable to load player
            </div>

            {error || "Player not found."}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={pageStyle}>
      <BackgroundAtmosphere />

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
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 12px",
              borderRadius: "999px",
              background: "rgba(10,12,17,0.72)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "#64748b",
              fontSize: "11px",
              fontWeight: 800,
              letterSpacing: "0.7px",
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "#22c55e",
                boxShadow: "0 0 10px rgba(34,197,94,0.65)",
              }}
            />
            Player Details
          </div>
        </div>

        {/* Hero */}
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "32px",
            borderRadius: "24px",
            background:
              "linear-gradient(135deg, rgba(13,16,24,0.94), rgba(8,10,15,0.82))",
            border: "1px solid rgba(96,165,250,0.13)",
            boxShadow:
              "0 30px 90px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.025)",
            marginBottom: "18px",
            backdropFilter: "blur(24px)",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: "360px",
              height: "360px",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(37,99,235,0.15), transparent 68%)",
              filter: "blur(25px)",
              top: "-180px",
              right: "-90px",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "absolute",
              width: "250px",
              height: "250px",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(124,58,237,0.08), transparent 68%)",
              filter: "blur(30px)",
              bottom: "-160px",
              left: "20%",
              pointerEvents: "none",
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
                alt={player.username || "Player avatar"}
                style={{
                  width: "104px",
                  height: "104px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "3px solid rgba(96,165,250,0.42)",
                  boxShadow:
                    "0 0 0 7px rgba(37,99,235,0.05), 0 18px 45px rgba(0,0,0,0.35)",
                }}
              />
            ) : (
              <div
                style={{
                  width: "104px",
                  height: "104px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "48px",
                  background:
                    "linear-gradient(135deg, rgba(37,99,235,0.17), rgba(6,182,212,0.05))",
                  border: "3px solid rgba(96,165,250,0.25)",
                  boxShadow:
                    "0 0 0 7px rgba(37,99,235,0.035), 0 18px 45px rgba(0,0,0,0.3)",
                }}
              >
                🐧
              </div>
            )}

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  color: "#60b5ff",
                  fontSize: "11px",
                  fontWeight: 900,
                  letterSpacing: "2px",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}
              >
                Hedera Quest Player
              </div>

              <h1
                style={{
                  margin: 0,
                  fontSize: "clamp(30px, 5vw, 42px)",
                  lineHeight: 1,
                  fontWeight: 900,
                  letterSpacing: "-1.5px",
                  background:
                    "linear-gradient(90deg, #f8fafc, #dbeafe 45%, #67c7ff)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                {player.username || "Anonymous Player"}
              </h1>

              <div
                style={{
                  marginTop: "11px",
                  color: "#64748b",
                  fontFamily: "monospace",
                  fontSize: "12px",
                  wordBreak: "break-all",
                  maxWidth: "760px",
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
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <StatCard
            icon="⚡"
            label="Total XP"
            value={Number(player.xp || 0).toLocaleString()}
            accent="blue"
          />

          <StatCard
            icon="🏆"
            label="Current Level"
            value={`Level ${player.level || 1}`}
            accent="purple"
          />

          <StatCard
            icon="⭐"
            label="Reputation"
            value={Number(
              player.reputation || 0
            ).toLocaleString()}
            accent="gold"
          />

          <StatCard
            icon="📅"
            label="Joined"
            value={formatDate(player.created_at)}
            accent="cyan"
          />
        </div>

        {/* Account / Progress */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "18px",
          }}
        >
          {/* Account Information */}
          <section style={cardStyle}>
            <SectionHeader
              eyebrow="Identity"
              title="Account Information"
            />

            <InfoRow
              label="Username"
              value={player.username || "Anonymous Player"}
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
              value={formatDateTime(player.created_at)}
              last
            />
          </section>

          {/* Progress */}
          <section style={cardStyle}>
            <SectionHeader
              eyebrow="Progress"
              title="Player Progress"
            />

            <InfoRow
              label="XP"
              value={`${Number(
                player.xp || 0
              ).toLocaleString()} XP`}
            />

            <InfoRow
              label="Level"
              value={`Level ${player.level || 1}`}
            />

            <InfoRow
              label="Reputation"
              value={Number(
                player.reputation || 0
              ).toLocaleString()}
              last
            />

            <div
              style={{
                marginTop: "17px",
                padding: "14px",
                borderRadius: "13px",
                background:
                  "linear-gradient(135deg, rgba(37,99,235,0.08), rgba(6,182,212,0.035))",
                border:
                  "1px solid rgba(96,165,250,0.1)",
                color: "#64748b",
                fontSize: "12px",
                lineHeight: 1.65,
              }}
            >
              Player progression is controlled through the admin actions
              below. XP updates automatically recalculate the player level.
            </div>
          </section>
        </div>

        {/* Player Actions */}
        <section
          style={{
            ...cardStyle,
            marginTop: "18px",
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
            <SectionHeader
              eyebrow="Controls"
              title="Player Actions"
              description="Manage player XP and reputation."
            />

            <div
              style={{
                padding: "7px 11px",
                borderRadius: "999px",
                background: "rgba(34,197,94,0.07)",
                border: "1px solid rgba(34,197,94,0.15)",
                color: "#86efac",
                fontSize: "10px",
                fontWeight: 900,
                textTransform: "uppercase",
                letterSpacing: "0.8px",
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
                  "linear-gradient(135deg, rgba(34,197,94,0.09), rgba(34,197,94,0.035))",
                border:
                  "1px solid rgba(34,197,94,0.16)",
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
                  "linear-gradient(135deg, rgba(239,68,68,0.09), rgba(127,29,29,0.035))",
                border:
                  "1px solid rgba(239,68,68,0.16)",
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
              gap: "14px",
            }}
          >
            {/* XP Management */}
            <ActionCard
              icon="⚡"
              title="Manage XP"
              description={`Current XP: ${Number(
                player.xp || 0
              ).toLocaleString()}`}
              accent="blue"
            >
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginBottom: "10px",
                }}
              >
                {[100, 250, 500].map((amount) => (
                  <button
                    key={`xp-add-${amount}`}
                    type="button"
                    onClick={() => handleQuickXp(amount)}
                    disabled={actionLoading !== ""}
                    style={smallAddButtonStyle}
                  >
                    +{amount} XP
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginBottom: "14px",
                }}
              >
                {[100, 250, 500].map((amount) => (
                  <button
                    key={`xp-remove-${amount}`}
                    type="button"
                    onClick={() => handleQuickXp(-amount)}
                    disabled={actionLoading !== ""}
                    style={smallRemoveButtonStyle}
                  >
                    −{amount} XP
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                }}
              >
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={xpAmount}
                  onChange={(event) =>
                    setXpAmount(event.target.value)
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
                  disabled={actionLoading !== "" || !xpAmount}
                  style={{
                    ...primaryButtonStyle,
                    opacity:
                      actionLoading !== "" || !xpAmount
                        ? 0.5
                        : 1,
                  }}
                >
                  {actionLoading.startsWith("update_xp-")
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
                  disabled={actionLoading !== "" || !xpAmount}
                  style={{
                    ...dangerButtonStyle,
                    opacity:
                      actionLoading !== "" || !xpAmount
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
              accent="gold"
            >
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginBottom: "10px",
                }}
              >
                {[1, 5, 10].map((amount) => (
                  <button
                    key={`rep-add-${amount}`}
                    type="button"
                    onClick={() =>
                      handleQuickReputation(amount)
                    }
                    disabled={actionLoading !== ""}
                    style={smallAddButtonStyle}
                  >
                    +{amount}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginBottom: "14px",
                }}
              >
                {[1, 5, 10].map((amount) => (
                  <button
                    key={`rep-remove-${amount}`}
                    type="button"
                    onClick={() =>
                      handleQuickReputation(-amount)
                    }
                    disabled={actionLoading !== ""}
                    style={smallRemoveButtonStyle}
                  >
                    −{amount}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                }}
              >
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={reputationAmount}
                  onChange={(event) =>
                    setReputationAmount(event.target.value)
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
                      () => setReputationAmount("")
                    )
                  }
                  disabled={
                    actionLoading !== "" || !reputationAmount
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
                      () => setReputationAmount("")
                    )
                  }
                  disabled={
                    actionLoading !== "" || !reputationAmount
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
              marginTop: "16px",
              padding: "12px 14px",
              borderRadius: "11px",
              background: "rgba(255,255,255,0.018)",
              border: "1px solid rgba(255,255,255,0.05)",
              color: "#475569",
              fontSize: "11px",
              lineHeight: 1.6,
            }}
          >
            XP changes automatically recalculate the player's level. XP and
            reputation cannot be reduced below zero.
          </div>
        </section>

        {/* Quest History */}
        <section
          style={{
            ...cardStyle,
            marginTop: "18px",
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
            <SectionHeader
              eyebrow="Activity"
              title="Quest History"
              description="Complete record of quests finished by this player."
            />

            <div
              style={{
                padding: "8px 13px",
                borderRadius: "999px",
                background:
                  "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(6,182,212,0.05))",
                border: "1px solid rgba(96,165,250,0.13)",
                color: "#7cc4ff",
                fontSize: "11px",
                fontWeight: 900,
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
                padding: "42px 20px",
                textAlign: "center",
                color: "#94a3b8",
                fontSize: "14px",
              }}
            >
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  margin: "0 auto 14px",
                  borderRadius: "50%",
                  border: "3px solid rgba(96,165,250,0.1)",
                  borderTopColor: "#3fa7ff",
                  animation: "spin 0.9s linear infinite",
                }}
              />

              Loading quest history...
            </div>
          )}

          {!questHistoryLoading && questHistoryError && (
            <div
              style={{
                padding: "15px",
                borderRadius: "12px",
                background:
                  "rgba(239,68,68,0.07)",
                border:
                  "1px solid rgba(239,68,68,0.16)",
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
                  padding: "48px 20px",
                  textAlign: "center",
                  borderRadius: "15px",
                  background: "rgba(2,5,12,0.36)",
                  border:
                    "1px solid rgba(255,255,255,0.055)",
                }}
              >
                <div
                  style={{
                    width: "64px",
                    height: "64px",
                    margin: "0 auto 15px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "18px",
                    background:
                      "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(124,58,237,0.07))",
                    border:
                      "1px solid rgba(255,255,255,0.06)",
                    fontSize: "30px",
                  }}
                >
                  📜
                </div>

                <div
                  style={{
                    color: "#e2e8f0",
                    fontSize: "16px",
                    fontWeight: 900,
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
                  gap: "11px",
                }}
              >
                {questHistory.map((completion, index) => {
                  const quest = completion.quest;

                  const difficultyStyle = getDifficultyStyle(
                    quest?.difficulty || null
                  );

                  return (
                    <div
                      key={completion.id}
                      style={{
                        padding: "18px",
                        borderRadius: "16px",
                        background:
                          "linear-gradient(145deg, rgba(10,13,20,0.7), rgba(5,7,12,0.55))",
                        border:
                          "1px solid rgba(255,255,255,0.06)",
                        boxShadow:
                          "inset 0 1px 0 rgba(255,255,255,0.018)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: "14px",
                          flexWrap: "wrap",
                        }}
                      >
                        {/* Quest Main Info */}
                        <div
                          style={{
                            display: "flex",
                            gap: "13px",
                            alignItems: "flex-start",
                            minWidth: 0,
                            flex: 1,
                          }}
                        >
                          <div
                            style={{
                              width: "44px",
                              height: "44px",
                              flexShrink: 0,
                              borderRadius: "13px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background:
                                "linear-gradient(135deg, rgba(37,99,235,0.11), rgba(6,182,212,0.04))",
                              border:
                                "1px solid rgba(96,165,250,0.12)",
                              fontSize: "20px",
                            }}
                          >
                            {quest?.quest_type
                              ?.toLowerCase()
                              .includes("quiz")
                              ? "🧠"
                              : quest?.category
                                  ?.toLowerCase()
                                  .includes("nft")
                              ? "🎨"
                              : quest?.category
                                  ?.toLowerCase()
                                  .includes("defi")
                              ? "💰"
                              : "⚔️"}
                          </div>

                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                flexWrap: "wrap",
                                marginBottom: "6px",
                              }}
                            >
                              <h3
                                style={{
                                  margin: 0,
                                  color: "#f8fafc",
                                  fontSize: "15px",
                                  fontWeight: 900,
                                }}
                              >
                                {quest?.title || "Deleted Quest"}
                              </h3>

                              {quest?.difficulty && (
                                <span
                                  style={{
                                    ...difficultyStyle,
                                    padding: "4px 8px",
                                    borderRadius: "999px",
                                    fontSize: "9px",
                                    fontWeight: 900,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.6px",
                                  }}
                                >
                                  {quest.difficulty}
                                </span>
                              )}
                            </div>

                            <div
                              style={{
                                display: "flex",
                                gap: "8px",
                                flexWrap: "wrap",
                                color: "#64748b",
                                fontSize: "11px",
                              }}
                            >
                              <span>
                                {formatCategory(
                                  quest?.category || null
                                )}
                              </span>

                              <span>•</span>

                              <span>
                                {formatQuestType(
                                  quest?.quest_type || null
                                )}
                              </span>

                              {quest?.xp_reward !== null &&
                                quest?.xp_reward !== undefined && (
                                  <>
                                    <span>•</span>

                                    <span
                                      style={{
                                        color: "#86efac",
                                        fontWeight: 800,
                                      }}
                                    >
                                      +{quest.xp_reward} XP
                                    </span>
                                  </>
                                )}
                            </div>
                          </div>
                        </div>

                        <div
                          style={{
                            padding: "5px 8px",
                            borderRadius: "7px",
                            background:
                              "rgba(255,255,255,0.025)",
                            color: "#475569",
                            fontSize: "10px",
                            fontWeight: 900,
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
                          gap: "8px",
                          marginTop: "15px",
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
                            completion.completion_period || "N/A"
                          }
                        />

                        {completion.quiz_total !== null &&
                          completion.quiz_total !== undefined && (
                            <HistoryDetail
                              label="Quiz Score"
                              value={
                                completion.quiz_score !== null &&
                                completion.quiz_score !== undefined
                                  ? `${completion.quiz_score} / ${completion.quiz_total}`
                                  : `— / ${completion.quiz_total}`
                              }
                            />
                          )}

                        <HistoryDetail
                          label="Quest ID"
                          value={completion.quest_id || "Unknown"}
                          mono
                        />
                      </div>

                      {/* Transaction */}
                      {completion.transaction_id && (
                        <div
                          style={{
                            marginTop: "10px",
                            padding: "11px 12px",
                            borderRadius: "10px",
                            background:
                              "rgba(37,99,235,0.045)",
                            border:
                              "1px solid rgba(96,165,250,0.075)",
                          }}
                        >
                          <div
                            style={{
                              color: "#475569",
                              fontSize: "9px",
                              fontWeight: 900,
                              textTransform: "uppercase",
                              letterSpacing: "0.8px",
                              marginBottom: "5px",
                            }}
                          >
                            Transaction ID
                          </div>

                          <div
                            style={{
                              color: "#7cc4ff",
                              fontFamily: "monospace",
                              fontSize: "11px",
                              wordBreak: "break-all",
                            }}
                          >
                            {completion.transaction_id}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
        </section>
      </div>

      <style>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </main>
  );
}

function BackgroundAtmosphere() {
  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          background:
            "radial-gradient(circle at 12% 5%, rgba(37,99,235,0.13), transparent 27%), radial-gradient(circle at 88% 20%, rgba(124,58,237,0.09), transparent 25%), radial-gradient(circle at 52% 90%, rgba(6,182,212,0.06), transparent 28%)",
        }}
      />

      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          opacity: 0.024,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />
    </>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div>
      <div
        style={{
          color: "#60b5ff",
          fontSize: "9px",
          fontWeight: 900,
          letterSpacing: "1.6px",
          textTransform: "uppercase",
          marginBottom: "5px",
        }}
      >
        {eyebrow}
      </div>

      <h2
        style={{
          margin: 0,
          color: "#f8fafc",
          fontSize: "18px",
          fontWeight: 900,
          letterSpacing: "-0.3px",
        }}
      >
        {title}
      </h2>

      {description && (
        <div
          style={{
            marginTop: "4px",
            color: "#64748b",
            fontSize: "12px",
          }}
        >
          {description}
        </div>
      )}
    </div>
  );
}

function ActionCard({
  icon,
  title,
  description,
  accent,
  children,
}: {
  icon: string;
  title: string;
  description: string;
  accent: "blue" | "gold";
  children: React.ReactNode;
}) {
  const accentColor =
    accent === "gold" ? "#fcd34d" : "#67c7ff";

  const accentGlow =
    accent === "gold"
      ? "rgba(245,158,11,0.08)"
      : "rgba(37,99,235,0.08)";

  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "20px",
        borderRadius: "17px",
        background:
          "linear-gradient(145deg, rgba(9,12,18,0.78), rgba(4,6,11,0.62))",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "130px",
          height: "130px",
          right: "-65px",
          top: "-65px",
          borderRadius: "50%",
          background: accentGlow,
          filter: "blur(25px)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "5px",
        }}
      >
        <span
          style={{
            width: "32px",
            height: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "10px",
            background: accentGlow,
            border: `1px solid ${
              accent === "gold"
                ? "rgba(252,211,77,0.12)"
                : "rgba(96,165,250,0.12)"
            }`,
            fontSize: "16px",
          }}
        >
          {icon}
        </span>

        <h3
          style={{
            margin: 0,
            color: "#f8fafc",
            fontSize: "15px",
            fontWeight: 900,
          }}
        >
          {title}
        </h3>
      </div>

      <div
        style={{
          position: "relative",
          color: accentColor,
          fontSize: "11px",
          fontWeight: 700,
          marginBottom: "17px",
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
  accent,
}: {
  icon: string;
  label: string;
  value: string;
  accent: "blue" | "purple" | "gold" | "cyan";
}) {
  const accentMap = {
    blue: {
      color: "#67c7ff",
      glow: "rgba(37,99,235,0.12)",
      border: "rgba(96,165,250,0.13)",
    },
    purple: {
      color: "#c4b5fd",
      glow: "rgba(124,58,237,0.12)",
      border: "rgba(196,181,253,0.13)",
    },
    gold: {
      color: "#fcd34d",
      glow: "rgba(245,158,11,0.1)",
      border: "rgba(252,211,77,0.12)",
    },
    cyan: {
      color: "#67e8f9",
      glow: "rgba(6,182,212,0.1)",
      border: "rgba(103,232,249,0.12)",
    },
  };

  const current = accentMap[accent];

  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "18px",
        borderRadius: "17px",
        background:
          "linear-gradient(145deg, rgba(13,16,24,0.86), rgba(8,10,15,0.74))",
        border: "1px solid rgba(255,255,255,0.06)",
        boxShadow:
          "0 15px 40px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.02)",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "120px",
          height: "120px",
          right: "-50px",
          top: "-55px",
          borderRadius: "50%",
          background: current.glow,
          filter: "blur(25px)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "13px",
        }}
      >
        <span
          style={{
            color: "#64748b",
            fontSize: "10px",
            fontWeight: 900,
            letterSpacing: "0.8px",
            textTransform: "uppercase",
          }}
        >
          {label}
        </span>

        <span
          style={{
            width: "31px",
            height: "31px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "9px",
            background: current.glow,
            border: `1px solid ${current.border}`,
            fontSize: "15px",
          }}
        >
          {icon}
        </span>
      </div>

      <div
        style={{
          position: "relative",
          color: "#f8fafc",
          fontSize: "24px",
          fontWeight: 900,
          letterSpacing: "-0.5px",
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
  last = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  last?: boolean;
}) {
  return (
    <div
      style={{
        padding: "13px 0",
        borderBottom: last
          ? "none"
          : "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div
        style={{
          color: "#475569",
          fontSize: "9px",
          fontWeight: 900,
          marginBottom: "6px",
          textTransform: "uppercase",
          letterSpacing: "0.8px",
        }}
      >
        {label}
      </div>

      <div
        style={{
          color: "#cbd5e1",
          fontSize: "13px",
          fontFamily: mono ? "monospace" : "inherit",
          wordBreak: mono ? "break-all" : "normal",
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
        padding: "10px 11px",
        borderRadius: "10px",
        background: "rgba(255,255,255,0.018)",
        border: "1px solid rgba(255,255,255,0.045)",
      }}
    >
      <div
        style={{
          color: "#475569",
          fontSize: "9px",
          fontWeight: 900,
          textTransform: "uppercase",
          letterSpacing: "0.6px",
          marginBottom: "5px",
        }}
      >
        {label}
      </div>

      <div
        style={{
          color: "#aebdce",
          fontSize: "11px",
          fontFamily: mono ? "monospace" : "inherit",
          wordBreak: mono ? "break-all" : "normal",
        }}
      >
        {value}
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "#08090c",
  color: "#f8fafc",
  padding: "28px 20px 60px",
  position: "relative",
  overflow: "hidden",
};

const containerStyle: React.CSSProperties = {
  position: "relative",
  zIndex: 1,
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

const loadingOrb: React.CSSProperties = {
  width: "42px",
  height: "42px",
  marginBottom: "17px",
  borderRadius: "50%",
  border: "3px solid rgba(96,165,250,0.1)",
  borderTopColor: "#3fa7ff",
  animation: "spin 0.9s linear infinite",
};

const loadingDot: React.CSSProperties = {
  width: "7px",
  height: "7px",
  margin: "15px auto",
  borderRadius: "50%",
  background: "#60b5ff",
  boxShadow: "0 0 15px rgba(96,181,255,0.7)",
};

const backLinkStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  textDecoration: "none",
  color: "#60b5ff",
  fontSize: "13px",
  fontWeight: 800,
};

const cardStyle: React.CSSProperties = {
  padding: "22px",
  borderRadius: "19px",
  background:
    "linear-gradient(145deg, rgba(13,16,24,0.86), rgba(8,10,15,0.74))",
  border: "1px solid rgba(255,255,255,0.06)",
  boxShadow:
    "0 18px 55px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.02)",
  backdropFilter: "blur(20px)",
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  minWidth: "140px",
  padding: "11px 12px",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.08)",
  background: "rgba(2,5,12,0.85)",
  color: "#f8fafc",
  outline: "none",
  fontSize: "12px",
};

const primaryButtonStyle: React.CSSProperties = {
  padding: "11px 15px",
  borderRadius: "10px",
  border: "1px solid rgba(63,167,255,0.28)",
  background:
    "linear-gradient(135deg, rgba(30,136,255,0.16), rgba(6,182,212,0.07))",
  color: "#7cc4ff",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 900,
};

const dangerButtonStyle: React.CSSProperties = {
  padding: "11px 15px",
  borderRadius: "10px",
  border: "1px solid rgba(239,68,68,0.2)",
  background: "rgba(239,68,68,0.065)",
  color: "#fca5a5",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 900,
};

const smallAddButtonStyle: React.CSSProperties = {
  padding: "8px 11px",
  borderRadius: "9px",
  border: "1px solid rgba(34,197,94,0.15)",
  background: "rgba(34,197,94,0.06)",
  color: "#86efac",
  cursor: "pointer",
  fontSize: "11px",
  fontWeight: 800,
};

const smallRemoveButtonStyle: React.CSSProperties = {
  padding: "8px 11px",
  borderRadius: "9px",
  border: "1px solid rgba(239,68,68,0.15)",
  background: "rgba(239,68,68,0.05)",
  color: "#fca5a5",
  cursor: "pointer",
  fontSize: "11px",
  fontWeight: 800,
};