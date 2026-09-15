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
          minWidth: size,
          borderRadius: "50%",
          objectFit: "cover",
          border: "2px solid rgba(63,167,255,0.45)",
          boxShadow:
            "0 0 0 4px rgba(30,136,255,0.05), 0 8px 25px rgba(0,0,0,0.3)",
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
          "linear-gradient(135deg, rgba(37,99,235,0.2), rgba(6,182,212,0.08))",
        border: "2px solid rgba(63,167,255,0.25)",
        boxShadow: "0 8px 25px rgba(0,0,0,0.25)",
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
        err instanceof Error ? err.message : "Failed to load players."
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
        const username = player.username?.toLowerCase() || "";
        const wallet = player.wallet_address?.toLowerCase() || "";

        return username.includes(query) || wallet.includes(query);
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
    players.length > 0 ? Math.round(totalXP / players.length) : 0;

  const highestLevel =
    players.length > 0
      ? Math.max(
          ...players.map((player) => Number(player.level || 1))
        )
      : 0;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#08090c",
        color: "#f8fafc",
        padding: "28px 20px 60px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background atmosphere */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          background:
            "radial-gradient(circle at 12% 5%, rgba(37,99,235,0.13), transparent 27%), radial-gradient(circle at 88% 18%, rgba(124,58,237,0.1), transparent 25%), radial-gradient(circle at 52% 92%, rgba(6,182,212,0.07), transparent 28%)",
        }}
      />

      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          opacity: 0.025,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        {/* Top navigation */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            marginBottom: "34px",
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/admin"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "9px",
              textDecoration: "none",
              color: "#cbd5e1",
              background: "rgba(10,12,17,0.72)",
              border: "1px solid rgba(255,255,255,0.08)",
              padding: "10px 14px",
              borderRadius: "12px",
              fontSize: "13px",
              fontWeight: 800,
              backdropFilter: "blur(18px)",
              transition: "all 0.2s ease",
            }}
          >
            ← Admin Dashboard
          </Link>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              padding: "8px 12px",
              borderRadius: "999px",
              background: "rgba(10,12,17,0.7)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "#94a3b8",
              fontSize: "12px",
              fontWeight: 700,
              backdropFilter: "blur(18px)",
            }}
          >
            <span
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "50%",
                background: walletAddress ? "#22c55e" : "#ef4444",
                boxShadow: walletAddress
                  ? "0 0 12px rgba(34,197,94,0.7)"
                  : "0 0 12px rgba(239,68,68,0.6)",
              }}
            />

            {walletAddress
              ? `Admin • ${shortenWallet(walletAddress)}`
              : "Admin wallet disconnected"}
          </div>
        </div>

        {/* Header */}
        <div
          style={{
            marginBottom: "30px",
          }}
        >
          <div
            style={{
              color: "#60b5ff",
              fontSize: "11px",
              fontWeight: 900,
              letterSpacing: "2px",
              textTransform: "uppercase",
              marginBottom: "10px",
            }}
          >
            Admin / Players
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "20px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: "clamp(32px, 5vw, 48px)",
                  lineHeight: 1,
                  fontWeight: 900,
                  letterSpacing: "-2px",
                  background:
                    "linear-gradient(90deg, #f8fafc 0%, #dbeafe 42%, #60b5ff 75%, #a78bfa 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                Players Management
              </h1>

              <p
                style={{
                  margin: "12px 0 0",
                  maxWidth: "650px",
                  color: "#7f8da3",
                  fontSize: "14px",
                  lineHeight: 1.7,
                }}
              >
                Monitor every Pengu Rebel, track progression, and keep an eye
                on the Quest ecosystem.
              </p>
            </div>

            <div
              style={{
                padding: "12px 15px",
                borderRadius: "14px",
                background:
                  "linear-gradient(135deg, rgba(37,99,235,0.12), rgba(124,58,237,0.07))",
                border: "1px solid rgba(96,165,250,0.14)",
                color: "#93c5fd",
                fontSize: "12px",
                fontWeight: 800,
              }}
            >
              {filteredPlayers.length.toLocaleString()} visible players
            </div>
          </div>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "13px",
            marginBottom: "24px",
          }}
        >
          <StatCard
            label="Total Players"
            value={players.length.toLocaleString()}
            icon="👥"
            accent="blue"
          />

          <StatCard
            label="Total XP"
            value={totalXP.toLocaleString()}
            icon="⚡"
            accent="cyan"
          />

          <StatCard
            label="Average XP"
            value={averageXP.toLocaleString()}
            icon="📊"
            accent="purple"
          />

          <StatCard
            label="Highest Level"
            value={highestLevel.toString()}
            icon="🏆"
            accent="gold"
          />
        </div>

        {/* Main players panel */}
        <section
          style={{
            background:
              "linear-gradient(145deg, rgba(13,16,24,0.88), rgba(8,10,15,0.78))",
            border: "1px solid rgba(255,255,255,0.075)",
            borderRadius: "22px",
            overflow: "hidden",
            boxShadow:
              "0 30px 90px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.025)",
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Panel heading */}
          <div
            style={{
              padding: "20px 22px 17px",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 900,
                  color: "#f1f5f9",
                }}
              >
                All Players
              </div>

              <div
                style={{
                  marginTop: "4px",
                  fontSize: "12px",
                  color: "#64748b",
                }}
              >
                Search, sort, and inspect player progress.
              </div>
            </div>

            <div
              style={{
                fontSize: "11px",
                color: "#475569",
                fontWeight: 800,
                letterSpacing: "0.7px",
                textTransform: "uppercase",
              }}
            >
              Live data
            </div>
          </div>

          {/* Toolbar */}
          <div
            style={{
              padding: "18px 22px",
              borderBottom: "1px solid rgba(255,255,255,0.055)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
              background: "rgba(255,255,255,0.008)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                flex: 1,
                minWidth: "280px",
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  position: "relative",
                  flex: 1,
                  minWidth: "240px",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#475569",
                    fontSize: "15px",
                    pointerEvents: "none",
                  }}
                >
                  ⌕
                </span>

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search username or wallet..."
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px 14px 12px 38px",
                    borderRadius: "12px",
                    border: "1px solid rgba(255,255,255,0.08)",
                    outline: "none",
                    background: "rgba(2,5,12,0.82)",
                    color: "#f8fafc",
                    fontSize: "13px",
                    boxShadow:
                      "inset 0 1px 0 rgba(255,255,255,0.025)",
                  }}
                />
              </div>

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
                  borderRadius: "12px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  outline: "none",
                  background: "rgba(2,5,12,0.9)",
                  color: "#cbd5e1",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                <option value="xp">Sort by XP</option>
                <option value="level">Sort by Level</option>
                <option value="reputation">Sort by Reputation</option>
                <option value="newest">Newest Players</option>
              </select>
            </div>

            <button
              onClick={() => loadPlayers(true)}
              disabled={refreshing || loading}
              style={{
                padding: "12px 17px",
                borderRadius: "12px",
                border: "1px solid rgba(63,167,255,0.24)",
                background:
                  "linear-gradient(135deg, rgba(30,136,255,0.14), rgba(6,182,212,0.07))",
                color: "#7cc4ff",
                fontWeight: 900,
                fontSize: "13px",
                cursor:
                  refreshing || loading ? "not-allowed" : "pointer",
                opacity: refreshing || loading ? 0.55 : 1,
                boxShadow:
                  "0 8px 25px rgba(30,136,255,0.07)",
              }}
            >
              {refreshing ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                margin: "18px 22px",
                padding: "14px 16px",
                borderRadius: "13px",
                border: "1px solid rgba(239,68,68,0.2)",
                background:
                  "linear-gradient(135deg, rgba(239,68,68,0.09), rgba(127,29,29,0.05))",
                color: "#fca5a5",
                fontSize: "13px",
              }}
            >
              <div
                style={{
                  fontWeight: 900,
                  marginBottom: "3px",
                  color: "#fecaca",
                }}
              >
                Unable to load players
              </div>

              {error}
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div
              style={{
                padding: "90px 20px",
                textAlign: "center",
                color: "#64748b",
              }}
            >
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  margin: "0 auto 18px",
                  borderRadius: "50%",
                  border: "3px solid rgba(96,165,250,0.12)",
                  borderTopColor: "#3fa7ff",
                  animation: "spin 0.9s linear infinite",
                }}
              />

              <div
                style={{
                  color: "#94a3b8",
                  fontSize: "14px",
                  fontWeight: 700,
                }}
              >
                Loading player data...
              </div>
            </div>
          ) : filteredPlayers.length === 0 ? (
            <div
              style={{
                padding: "90px 20px",
                textAlign: "center",
                color: "#64748b",
              }}
            >
              <div
                style={{
                  width: "70px",
                  height: "70px",
                  margin: "0 auto 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "20px",
                  background:
                    "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(124,58,237,0.08))",
                  border: "1px solid rgba(255,255,255,0.07)",
                  fontSize: "32px",
                }}
              >
                👥
              </div>

              <div
                style={{
                  color: "#e2e8f0",
                  fontWeight: 900,
                  fontSize: "16px",
                  marginBottom: "7px",
                }}
              >
                {search ? "No players found" : "No players yet"}
              </div>

              <div style={{ fontSize: "13px", color: "#64748b" }}>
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
                        background: "rgba(2,5,12,0.52)",
                      }}
                    >
                      <TableHeader>Player</TableHeader>
                      <TableHeader>Wallet</TableHeader>
                      <TableHeader>XP</TableHeader>
                      <TableHeader>Level</TableHeader>
                      <TableHeader>Reputation</TableHeader>
                      <TableHeader>Joined</TableHeader>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPlayers.map((player) => (
                      <tr
                        key={player.id}
                        style={{
                          borderTop:
                            "1px solid rgba(255,255,255,0.045)",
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
                              borderRadius: "12px",
                              padding: "5px",
                              margin: "-5px",
                            }}
                          >
                            <PlayerAvatar player={player} />

                            <div>
                              <div
                                style={{
                                  fontWeight: 900,
                                  color: "#f8fafc",
                                  fontSize: "14px",
                                }}
                              >
                                {player.username ||
                                  "Anonymous Player"}
                              </div>

                              <div
                                style={{
                                  color: "#475569",
                                  fontSize: "11px",
                                  marginTop: "4px",
                                  fontFamily: "monospace",
                                }}
                              >
                                ID: {player.id.slice(0, 8)}...
                              </div>
                            </div>
                          </Link>
                        </td>

                        <td style={cellStyle}>
                          <span
                            style={{
                              display: "inline-flex",
                              padding: "7px 9px",
                              borderRadius: "8px",
                              background: "rgba(255,255,255,0.025)",
                              border:
                                "1px solid rgba(255,255,255,0.045)",
                              fontFamily: "monospace",
                              fontSize: "12px",
                              color: "#94a3b8",
                            }}
                            title={player.wallet_address}
                          >
                            {shortenWallet(player.wallet_address)}
                          </span>
                        </td>

                        <td style={cellStyle}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              color: "#67c7ff",
                              fontWeight: 900,
                            }}
                          >
                            <span style={{ fontSize: "11px" }}>⚡</span>
                            {Number(player.xp || 0).toLocaleString()}
                          </span>
                        </td>

                        <td style={cellStyle}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              padding: "6px 10px",
                              borderRadius: "999px",
                              background:
                                "linear-gradient(135deg, rgba(168,85,247,0.13), rgba(124,58,237,0.06))",
                              border:
                                "1px solid rgba(168,85,247,0.2)",
                              color: "#d8b4fe",
                              fontSize: "11px",
                              fontWeight: 900,
                            }}
                          >
                            LVL {player.level || 1}
                          </span>
                        </td>

                        <td style={cellStyle}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              color: "#fbbf24",
                              fontWeight: 900,
                            }}
                          >
                            <span style={{ fontSize: "11px" }}>◆</span>
                            {Number(
                              player.reputation || 0
                            ).toLocaleString()}
                          </span>
                        </td>

                        <td
                          style={{
                            ...cellStyle,
                            color: "#64748b",
                            fontSize: "13px",
                          }}
                        >
                          {formatDate(player.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div
                style={{
                  padding: "15px 22px",
                  borderTop: "1px solid rgba(255,255,255,0.055)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  flexWrap: "wrap",
                  color: "#475569",
                  fontSize: "12px",
                }}
              >
                <span>
                  Showing{" "}
                  <strong style={{ color: "#94a3b8" }}>
                    {filteredPlayers.length}
                  </strong>{" "}
                  of{" "}
                  <strong style={{ color: "#94a3b8" }}>
                    {players.length}
                  </strong>{" "}
                  players
                </span>

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "#60b5ff",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: 800,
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

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string;
  icon: string;
  accent: "blue" | "cyan" | "purple" | "gold";
}) {
  const accentMap = {
    blue: {
      color: "#60a5fa",
      glow: "rgba(37,99,235,0.14)",
      border: "rgba(96,165,250,0.15)",
    },
    cyan: {
      color: "#67e8f9",
      glow: "rgba(6,182,212,0.12)",
      border: "rgba(103,232,249,0.14)",
    },
    purple: {
      color: "#c4b5fd",
      glow: "rgba(124,58,237,0.13)",
      border: "rgba(196,181,253,0.14)",
    },
    gold: {
      color: "#fcd34d",
      glow: "rgba(245,158,11,0.11)",
      border: "rgba(252,211,77,0.13)",
    },
  };

  const current = accentMap[accent];

  return (
    <div
      style={{
        position: "relative",
        padding: "18px",
        borderRadius: "17px",
        background:
          "linear-gradient(145deg, rgba(13,16,24,0.86), rgba(8,10,15,0.74))",
        border: "1px solid rgba(255,255,255,0.065)",
        boxShadow:
          "0 15px 45px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.02)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "120px",
          height: "120px",
          right: "-45px",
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
          marginBottom: "14px",
        }}
      >
        <span
          style={{
            color: "#64748b",
            fontSize: "11px",
            fontWeight: 900,
            letterSpacing: "0.7px",
            textTransform: "uppercase",
          }}
        >
          {label}
        </span>

        <span
          style={{
            width: "32px",
            height: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "10px",
            background: current.glow,
            border: `1px solid ${current.border}`,
            fontSize: "16px",
          }}
        >
          {icon}
        </span>
      </div>

      <div
        style={{
          position: "relative",
          fontSize: "27px",
          lineHeight: 1,
          fontWeight: 900,
          letterSpacing: "-0.7px",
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
        padding: "13px 20px",
        textAlign: "left",
        color: "#475569",
        fontSize: "10px",
        fontWeight: 900,
        textTransform: "uppercase",
        letterSpacing: "1px",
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
  fontSize: "13px",
};