
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AccountId } from "@hiero-ledger/sdk";
import { hederaDAppConnector } from "@/lib/reown";

function DiscordVerifyContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  async function startVerification() {
    if (loading) return;

    if (!token) {
      setStatus("Verification link invalid hai. Discord mein !verify dobara run karo.");
      return;
    }

    setLoading(true);
    setStatus("Verification session check ho raha hai...");

    try {
      // 1. Validate the Discord verification session.
      const sessionResponse = await fetch(
        "/api/discord/session-info",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
          cache: "no-store",
        }
      );

      const sessionResult = await sessionResponse.json();

      if (!sessionResponse.ok) {
        setStatus(
          sessionResult.error ||
            "Discord session invalid ya expire ho gaya hai. !verify dobara run karo."
        );
        return;
      }

      // 2. Get the wallet already connected to Hedera Quest.
      const walletAddress =
        localStorage.getItem("hedera_wallet_address")?.trim();

      if (!walletAddress) {
        setStatus(
          "HashPack wallet connected nahi hai. Pehle Hedera Quest par wallet connect karo, phir is link ko dobara kholo."
        );
        return;
      }

      let accountId: AccountId;

      try {
        accountId = AccountId.fromString(walletAddress);
      } catch {
        setStatus(
          "Saved wallet address invalid hai. Hedera Quest par wallet dobara connect karo."
        );
        return;
      }

      const normalizedWalletAddress = accountId.toString();

      // 3. Request a challenge bound to this Discord session.
      setStatus("Wallet verification challenge create ho raha hai...");

      const challengeResponse = await fetch(
        "/api/discord/challenge",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token,
            walletAddress: normalizedWalletAddress,
          }),
          cache: "no-store",
        }
      );

      const challengeResult = await challengeResponse.json();

      if (!challengeResponse.ok || !challengeResult.challenge) {
        setStatus(
          challengeResult.error ||
            "Verification challenge create nahi ho saka."
        );
        return;
      }

      const challenge = challengeResult.challenge;

      // 4. Request a signature from the existing HashPack session.
      setStatus("HashPack mein signature request approve karo...");

      const signatureResult =
        await hederaDAppConnector.signMessage({
          signerAccountId: `hedera:mainnet:${normalizedWalletAddress}`,
          message: challenge,
        });

      const signatureMap = (
        signatureResult as { signatureMap?: Record<string, unknown> } | undefined
      )?.signatureMap;

      if (!signatureMap) {
        setStatus(
          "Wallet signature receive nahi hui. HashPack mein request approve karke dobara try karo."
        );
        return;
      }

      // 5. Verify the signature on the server and link Discord.
      setStatus("Wallet signature verify ho rahi hai...");

      const verifyResponse = await fetch(
        "/api/discord/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletAddress: normalizedWalletAddress,
            challenge,
            signatureMap,
          }),
          cache: "no-store",
        }
      );

      const verifyResult = await verifyResponse.json();

      if (!verifyResponse.ok || !verifyResult.success) {
        setStatus(
          verifyResult.error ||
            "Wallet verification fail ho gayi. Discord mein !verify dobara run karo."
        );
        return;
      }

      setStatus(
        `Verification successful! Wallet ${verifyResult.walletAddress} tumhare Discord account se link ho gaya hai. Ab Discord par XP earn kar sakte ho.`
      );
    } catch (error) {
      console.error("Discord wallet verification error:", error);

      setStatus(
        "Verification complete nahi ho saki. HashPack session check karo aur dobara try karo."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl">
        <div className="mb-4 text-4xl">🐧</div>

        <h1 className="mb-3 text-2xl font-bold">
          Hedera Quest
        </h1>

        <p className="mb-6 text-sm leading-6 text-slate-300">
          Apna Discord account link karne ke liye registered
          Hedera wallet se signature approve karo. Is process
          mein koi HBAR transfer nahi hoga.
        </p>

        <button
          onClick={startVerification}
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Verify with HashPack"}
        </button>

        {status && (
          <p
            aria-live="polite"
            className="mt-5 break-words text-sm leading-6 text-slate-300"
          >
            {status}
          </p>
        )}
      </section>
    </main>
  );
}

export default function DiscordVerifyPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
          Loading...
        </main>
      }
    >
      <DiscordVerifyContent />
    </Suspense>
  );
}
