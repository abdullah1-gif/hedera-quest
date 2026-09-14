"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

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

type ApiResponse = {
  success?: boolean;
  players?: Player[];
  player?: Player;
  total?: number;
  message?: string;
};

function PlayerAvatar({
  player,
  size = 46,
}: {
  player: Player;
  size?: number;
}) {
  if (player.avatar_url) {
    return (
      <img
        src={player.avatar_url}
        alt={player.username || "Player"}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          objectFit: "cover",
          border: "2px solid rgba(63,167,255,0.35)",
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(135deg, rgba(30,136,255,0.18), rgba(63,167,255,0.06))",
        border: "2px solid rgba(63,167,255,0.22)",
        fontSize: size * 0.45,
      }}
    >
      🐧
    </div>
  );
}

function shortenWallet(wallet: string) {
  if (!wallet) return "Unknown";

  if (wallet.length <= 16) return wallet;

  return `${wallet.slice(0, 10)}...${wallet.slice(-6)}`;
}

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Unknown";
  }

  return value.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminPlayersPage() {
  const [walletAddress, setWalletAddress] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<
    "xp" | "level" | "reputation" | "newest"
  >("xp");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const wallet =
      localStorage.getItem("hedera_wallet_address")?.trim() || "";

    setWalletAddress(wallet);
  }, []);

  async function loadPlayers(isRefresh = false) {
    if (!walletAddress) {
      setLoading(false);
      setError("Admin wallet is not connected.");
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch(
        `/api/admin/players?walletAddress=${encodeURIComponent(
          walletAddress
        )}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data: ApiResponse = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to load players.");
      }

      if (!data.success) {
        throw new Error(data.message || "Failed to load players.");
      }

      setPlayers(data.players || []);
    } catch (err) {
      console.error("Players loading error:", err);

      setPlayers([]);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load players."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    if (walletAddress) {
      loadPlayers();
    }
  }, [walletAddress]);

  const filteredPlayers = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = [...players];

    if (query) {
      result = result.filter((player) => {
        const username =
          player.username?.toLowerCase() || "";

        const wallet =
          player.wallet_address?.toLowerCase() || "";

        return (
          username.includes(query) ||
          wallet.includes(query)
        );
      });
    }

    result.sort((a, b) => {
      if (sortBy === "xp") {
        return b.xp - a.xp;
      }

      if (sortBy === "level") {
        return b.level - a.level || b.xp - a.xp;
      }

      if (sortBy === "reputation") {
        return b.reputation - a.reputation;
      }

      return (
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
      );
    });

    return result;
  }, [players, search, sortBy]);

  const totalXP = players.reduce(
    (sum, player) => sum + Number(player.xp || 0),
    0
  );

  const averageXP =
    players.length > 0
      ? Math.round(totalXP / players.length)
      : 0;

  const highestLevel =
    players.length > 0
      ? Math.max(
          ...players.map((player) =>
            Number(player.level || 1)
          )
        )
      : 0;

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top, rgba(30,136,255,0.12), transparent 35%), #020617",
        color: "#f8fafc",
        padding: "32px",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "20px",
            flexWrap: "wrap",
            marginBottom: "30px",
          }}
        >
          <div>
            <div
              style={{
                color: "#3fa7ff",
                fontSize: "12px",
                fontWeight: 800,
                letterSpacing: "1.6px",
                textTransform: "uppercase",
                marginBottom: "8px",
              }}
            >
              Admin Panel
            </div>

            <h1
              style={{
                margin: 0,
                fontSize: "36px",
                fontWeight: 800,
                letterSpacing: "-1px",
              }}
            >
              Players Management
            </h1>

            <p
              style={{
                margin: "8px 0 0",
                color: "#94a3b8",
                fontSize: "15px",
              }}
            >
              View all Hedera Quest players and their progress.
            </p>
          </div>

          <Link
            href="/admin"
            style={{
              textDecoration: "none",
              color: "#cbd5e1",
              background: "rgba(15,23,42,0.8)",
              border: "1px solid rgba(148,163,184,0.18)",
              padding: "11px 16px",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: 700,
            }}
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <StatCard
            label="Total Players"
            value={players.length.toLocaleString()}
            icon="👥"
          />

          <StatCard
            label="Total XP"
            value={totalXP.toLocaleString()}
            icon="⚡"
          />

          <StatCard
            label="Average XP"
            value={averageXP.toLocaleString()}
            icon="📊"
          />

          <StatCard
            label="Highest Level"
            value={highestLevel.toString()}
            icon="🏆"
          />
        </div>

        {/* Players Card */}
        <section
          style={{
            background: "rgba(15,23,42,0.74)",
            border:
              "1px solid rgba(148,163,184,0.14)",
            borderRadius: "18px",
            overflow: "hidden",
            boxShadow:
              "0 20px 60px rgba(0,0,0,0.25)",
          }}
        >
          {/* Toolbar */}
          <div
            style={{
              padding: "20px",
              borderBottom:
                "1px solid rgba(148,163,184,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                flex: 1,
                minWidth: "280px",
                flexWrap: "wrap",
              }}
            >
              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search username or wallet..."
                style={{
                  flex: 1,
                  minWidth: "240px",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  border:
                    "1px solid rgba(148,163,184,0.2)",
                  outline: "none",
                  background: "#020617",
                  color: "#f8fafc",
                  fontSize: "14px",
                }}
              />

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "xp"
                      | "level"
                      | "reputation"
                      | "newest"
                  )
                }
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  border:
                    "1px solid rgba(148,163,184,0.2)",
                  outline: "none",
                  background: "#020617",
                  color: "#f8fafc",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                <option value="xp">
                  Sort by XP
                </option>

                <option value="level">
                  Sort by Level
                </option>

                <option value="reputation">
                  Sort by Reputation
                </option>

                <option value="newest">
                  Newest Players
                </option>
              </select>
            </div>

            <button
              onClick={() => loadPlayers(true)}
              disabled={refreshing || loading}
              style={{
                padding: "12px 17px",
                borderRadius: "10px",
                border:
                  "1px solid rgba(63,167,255,0.3)",
                background:
                  "rgba(30,136,255,0.12)",
                color: "#60b5ff",
                fontWeight: 800,
                cursor:
                  refreshing || loading
                    ? "not-allowed"
                    : "pointer",
                opacity:
                  refreshing || loading ? 0.6 : 1,
              }}
            >
              {refreshing
                ? "Refreshing..."
                : "↻ Refresh"}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                margin: "20px",
                padding: "14px 16px",
                borderRadius: "10px",
                border:
                  "1px solid rgba(239,68,68,0.25)",
                background:
                  "rgba(239,68,68,0.08)",
                color: "#fca5a5",
                fontSize: "14px",
              }}
            >
              {error}
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div
              style={{
                padding: "80px 20px",
                textAlign: "center",
                color: "#94a3b8",
              }}
            >
              <div
                style={{
                  fontSize: "32px",
                  marginBottom: "12px",
                }}
              >
                ⏳
              </div>

              Loading players...
            </div>
          ) : filteredPlayers.length === 0 ? (
            <div
              style={{
                padding: "80px 20px",
                textAlign: "center",
                color: "#94a3b8",
              }}
            >
              <div
                style={{
                  fontSize: "42px",
                  marginBottom: "12px",
                }}
              >
                👥
              </div>

              <div
                style={{
                  color: "#e2e8f0",
                  fontWeight: 800,
                  fontSize: "16px",
                  marginBottom: "6px",
                }}
              >
                {search
                  ? "No players found"
                  : "No players yet"}
              </div>

              <div style={{ fontSize: "14px" }}>
                {search
                  ? "Try another username or wallet address."
                  : "Players will appear here once they join Hedera Quest."}
              </div>
            </div>
          ) : (
            <>
              {/* Table */}
              <div
                style={{
                  overflowX: "auto",
                }}
              >
                <table
                  style={{
                    width: "100%",
                    minWidth: "900px",
                    borderCollapse: "collapse",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background:
                          "rgba(2,6,23,0.65)",
                      }}
                    >
                      <TableHeader>
                        Player
                      </TableHeader>

                      <TableHeader>
                        Wallet
                      </TableHeader>

                      <TableHeader>
                        XP
                      </TableHeader>

                      <TableHeader>
                        Level
                      </TableHeader>

                      <TableHeader>
                        Reputation
                      </TableHeader>

                      <TableHeader>
                        Joined
                      </TableHeader>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPlayers.map(
                      (player) => (
                        <tr
                          key={player.id}
                          style={{
                            borderTop:
                              "1px solid rgba(148,163,184,0.09)",
                          }}
                        >
                          <td style={cellStyle}>
                            <Link
                              href={`/admin/players/${encodeURIComponent(
                                player.id
                              )}`}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "12px",
                                textDecoration: "none",
                                color: "inherit",
                                borderRadius: "10px",
                                padding: "4px",
                                margin: "-4px",
                              }}
                            >
                              <PlayerAvatar
                                player={player}
                              />

                              <div>
                                <div
                                  style={{
                                    fontWeight: 800,
                                    color: "#f8fafc",
                                  }}
                                >
                                  {player.username ||
                                    "Anonymous Player"}
                                </div>

                                <div
                                  style={{
                                    color: "#64748b",
                                    fontSize: "12px",
                                    marginTop: "3px",
                                  }}
                                >
                                  ID:{" "}
                                  {player.id.slice(
                                    0,
                                    8
                                  )}
                                  ...
                                </div>
                              </div>
                            </Link>
                          </td>

                          <td style={cellStyle}>
                            <span
                              style={{
                                fontFamily:
                                  "monospace",
                                fontSize: "13px",
                                color: "#94a3b8",
                              }}
                              title={
                                player.wallet_address
                              }
                            >
                              {shortenWallet(
                                player.wallet_address
                              )}
                            </span>
                          </td>

                          <td style={cellStyle}>
                            <span
                              style={{
                                color: "#60b5ff",
                                fontWeight: 800,
                              }}
                            >
                              {Number(
                                player.xp || 0
                              ).toLocaleString()}
                            </span>
                          </td>

                          <td style={cellStyle}>
                            <span
                              style={{
                                display:
                                  "inline-flex",
                                padding:
                                  "5px 10px",
                                borderRadius:
                                  "999px",
                                background:
                                  "rgba(168,85,247,0.12)",
                                border:
                                  "1px solid rgba(168,85,247,0.2)",
                                color: "#d8b4fe",
                                fontSize: "12px",
                                fontWeight: 800,
                              }}
                            >
                              Level{" "}
                              {player.level || 1}
                            </span>
                          </td>

                          <td style={cellStyle}>
                            <span
                              style={{
                                color: "#fbbf24",
                                fontWeight: 800,
                              }}
                            >
                              {Number(
                                player.reputation ||
                                  0
                              ).toLocaleString()}
                            </span>
                          </td>

                          <td
                            style={{
                              ...cellStyle,
                              color: "#94a3b8",
                            }}
                          >
                            {formatDate(
                              player.created_at
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div
                style={{
                  padding: "16px 20px",
                  borderTop:
                    "1px solid rgba(148,163,184,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  flexWrap: "wrap",
                  color: "#64748b",
                  fontSize: "13px",
                }}
              >
                <span>
                  Showing{" "}
                  {filteredPlayers.length} of{" "}
                  {players.length} players
                </span>

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    style={{
                      border: "none",
                      background:
                        "transparent",
                      color: "#60b5ff",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: 700,
                    }}
                  >
                    Clear search
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: string;
}) {
  return (
    <div
      style={{
        padding: "20px",
        borderRadius: "16px",
        background:
          "rgba(15,23,42,0.72)",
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
          marginBottom: "14px",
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

        <span style={{ fontSize: "20px" }}>
          {icon}
        </span>
      </div>

      <div
        style={{
          fontSize: "28px",
          fontWeight: 900,
          color: "#f8fafc",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function TableHeader({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <th
      style={{
        padding: "14px 20px",
        textAlign: "left",
        color: "#64748b",
        fontSize: "11px",
        fontWeight: 900,
        textTransform: "uppercase",
        letterSpacing: "0.8px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </th>
  );
}

const cellStyle: React.CSSProperties = {
  padding: "17px 20px",
  verticalAlign: "middle",
  fontSize: "14px",
};