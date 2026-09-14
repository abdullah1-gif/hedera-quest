"use client";

import { useEffect, useState } from "react";
import {
  hederaDAppConnector,
} from "@/lib/reown";
import { supabase } from "@/lib/supabase";

export default function MobileConnectWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  async function saveUser(walletAddress: string) {
    setAddress(walletAddress);

    localStorage.setItem(
      "hedera_wallet_address",
      walletAddress,
    );

    const { data: existingUser, error: fetchError } =
      await supabase
        .from("users")
        .select("*")
        .eq("wallet_address", walletAddress)
        .maybeSingle();

    if (fetchError) {
      console.error(
        "Error finding user:",
        fetchError,
      );
      return;
    }

    if (!existingUser) {
      const { error: insertError } =
        await supabase.from("users").insert({
          wallet_address: walletAddress,
          username: `Pengu_${walletAddress.slice(-4)}`,
          xp: 0,
          level: 1,
          reputation: 0,
        });

      if (insertError) {
        console.error(
          "FULL SUPABASE ERROR:",
          {
            message: insertError.message,
            details: insertError.details,
            hint: insertError.hint,
            code: insertError.code,
          },
        );

        return;
      }

      console.log(
        "New Hedera Quest user created!",
      );
    } else {
      console.log(
        "Existing Hedera Quest user found:",
        existingUser,
      );
    }
  }

  useEffect(() => {
    const existingSigner =
      hederaDAppConnector.signers.find(
        (signer) => signer.getAccountId(),
      );

    if (existingSigner) {
      const existingAddress =
        existingSigner
          .getAccountId()
          .toString();

      console.log(
        "Existing native Hedera WalletConnect session:",
        existingAddress,
      );

      saveUser(existingAddress);
    }
  }, []);

  async function connectWallet() {
    if (connecting) return;

    setConnecting(true);

    try {
      console.log(
        "Opening native Hedera WalletConnect modal...",
      );

      /*
       * IMPORTANT:
       *
       * Use DAppConnector.openModal().
       *
       * This lets the official WalletConnect modal
       * handle the HashPack deeplink internally.
       *
       * DO NOT use:
       * window.open(uri)
       * window.location.href = uri
       * hashpack://
       * wc:
       */

      const session =
        await hederaDAppConnector.openModal(
          undefined,
          true,
        );

      console.log(
        "Native Hedera WalletConnect session:",
        session,
      );

      const signer =
        hederaDAppConnector.signers.find(
          (item) =>
            item
              .getAccountId()
              .toString(),
        );

      if (!signer) {
        throw new Error(
          "HashPack connected, but no native Hedera signer was found.",
        );
      }

      const walletAddress =
        signer
          .getAccountId()
          .toString();

      console.log(
        "Connected native HashPack account:",
        walletAddress,
      );

      await saveUser(walletAddress);
    } catch (error) {
      console.error(
        "Mobile native Hedera WalletConnect error:",
        error,
      );

      alert(
        error instanceof Error
          ? error.message
          : "Unable to connect HashPack.",
      );
    } finally {
      setConnecting(false);
    }
  }

  async function disconnectWallet() {
    try {
      await hederaDAppConnector.disconnectAll();
    } catch (error) {
      console.log(
        "Mobile Hedera disconnect:",
        error,
      );
    }

    localStorage.removeItem(
      "hedera_wallet_address",
    );

    setAddress(null);
  }

  if (address) {
    return (
      <button
        onClick={disconnectWallet}
        className="group relative overflow-hidden rounded-xl border border-cyan-400/25 bg-gradient-to-r from-cyan-400/[0.10] to-blue-500/[0.08] px-4 py-2.5 text-[12px] font-black text-cyan-200 shadow-lg shadow-cyan-500/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/45 hover:from-cyan-400/[0.16] hover:to-blue-500/[0.12] hover:text-white"
      >
        <span className="relative z-10 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)]" />

          {address.slice(0, 6)}...
          {address.slice(-4)}
        </span>

        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      </button>
    );
  }

  return (
    <button
      onClick={connectWallet}
      disabled={connecting}
      className="group relative overflow-hidden rounded-xl border border-cyan-400/25 bg-gradient-to-r from-cyan-400/[0.10] to-blue-500/[0.08] px-4 py-2.5 text-[12px] font-black text-cyan-200 shadow-lg shadow-cyan-500/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/45 hover:from-cyan-400/[0.16] hover:to-blue-500/[0.12] hover:text-white disabled:cursor-wait disabled:opacity-70"
    >
      <span className="relative z-10 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)]" />

        {connecting
          ? "Connecting..."
          : "Connect Wallet"}
      </span>

      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent transition-transform duration-700 group-hover:translate-x-full" />
    </button>
  );
}