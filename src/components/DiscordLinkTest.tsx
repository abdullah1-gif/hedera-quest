"use client";

import { useState } from "react";
import { hederaDAppConnector } from "@/lib/reown";

export default function DiscordLinkTest() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [linkCode, setLinkCode] = useState<string>("");
  const [expiresAt, setExpiresAt] = useState<string>("");

  async function testSigning() {
    if (loading) return;

    setLoading(true);
    setStatus("");
    setLinkCode("");
    setExpiresAt("");

    try {
      const walletAddress = localStorage.getItem(
        "hedera_wallet_address",
      );

      if (!walletAddress) {
        throw new Error(
          "Please connect your HashPack wallet first.",
        );
      }

      // 1. Ask the server for a challenge
      //    specifically bound to this wallet.
      const challengeResponse = await fetch(
        "/api/discord/challenge",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
          }),
        },
      );

      const challengeData =
        await challengeResponse.json();

      if (
        !challengeResponse.ok ||
        !challengeData?.challenge
      ) {
        throw new Error(
          challengeData?.error ||
            "Unable to create verification challenge.",
        );
      }

      const challenge =
        challengeData.challenge;

      console.log(
        "Discord verification challenge:",
        challenge,
      );

      // 2. Ask the connected HashPack wallet to sign it.
      const result =
        await hederaDAppConnector.signMessage({
          signerAccountId: `hedera:mainnet:${walletAddress}`,
          message: challenge,
        });

      console.log(
        "HashPack signature result:",
        result,
      );

      const signatureMap = (
        result as unknown as {
          signatureMap?: unknown;
        }
      ).signatureMap;

      if (
        !result ||
        !signatureMap
      ) {
        throw new Error(
          "HashPack did not return a signature.",
        );
      }

      console.log(
        "HashPack signatureMap received successfully.",
      );

      // 3. Send the wallet address,
      //    challenge and signature to the server.
      const verifyResponse = await fetch(
        "/api/discord/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            walletAddress,
            challenge,
            signatureMap,
          }),
        },
      );

      const verifyData =
        await verifyResponse.json();

      console.log(
        "Discord verification response:",
        verifyData,
      );

      if (!verifyResponse.ok) {
        throw new Error(
          verifyData?.error ||
            "Wallet verification failed.",
        );
      }

      if (!verifyData?.success) {
        throw new Error(
          "Wallet verification was not successful.",
        );
      }

      if (!verifyData?.verified) {
        throw new Error(
          "Wallet signature was not cryptographically verified.",
        );
      }

      if (!verifyData?.code) {
        throw new Error(
          "Wallet verified, but no Discord linking code was generated.",
        );
      }

      console.log(
        "Hedera account public key:",
        verifyData.publicKey,
      );

      console.log(
        "Discord linking code:",
        verifyData.code,
      );

      setLinkCode(verifyData.code);
      setExpiresAt(
        verifyData.expiresAt || "",
      );

      setStatus(
        `Wallet verified successfully: ${verifyData.walletAddress}`,
      );
    } catch (error) {
      console.error(
        "Discord wallet signing test failed:",
        error,
      );

      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to verify wallet signature.",
      );
    } finally {
      setLoading(false);
    }
  }

  function formatExpiry(value: string) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <div className="relative overflow-hidden rounded-[1.5rem] border border-cyan-400/10 bg-cyan-400/[0.025] p-5">
      <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-cyan-400/[0.06] blur-3xl" />

      <div className="relative">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-300/70">
          Discord Linking Test
        </p>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Verify your HashPack wallet and generate a
          Discord linking code.
        </p>

        <button
          type="button"
          onClick={testSigning}
          disabled={loading}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.08] px-4 py-2.5 text-xs font-black text-cyan-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/35 hover:bg-cyan-400/[0.13] hover:text-white disabled:cursor-wait disabled:opacity-60"
        >
          {loading
            ? "Waiting for HashPack..."
            : "Generate Discord Link Code"}
        </button>

        {status && (
          <p className="mt-3 text-xs font-semibold text-slate-400">
            {status}
          </p>
        )}

        {linkCode && (
          <div className="mt-5 rounded-2xl border border-cyan-400/15 bg-slate-950/50 p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-300/70">
              Your Discord Link Code
            </p>

            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="font-mono text-2xl font-black tracking-[0.25em] text-cyan-200">
                {linkCode}
              </span>
            </div>

            {expiresAt && (
              <p className="mt-2 text-[11px] font-semibold text-slate-500">
                Expires at {formatExpiry(expiresAt)}
              </p>
            )}

            <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
              <p className="text-xs font-semibold leading-5 text-slate-400">
                Discord mein{" "}
                <span className="font-mono font-black text-cyan-300">
                  !link {linkCode}
                </span>{" "}
                send karo to connect your Discord account.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}