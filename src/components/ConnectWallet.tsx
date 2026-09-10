"use client";

import { useEffect, useState } from "react";
import { appKit } from "@/lib/reown";
import { supabase } from "@/lib/supabase";

export default function ConnectWallet() {
  const [address, setAddress] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = appKit.subscribeAccount(async (account) => {
      console.log("Wallet account:", account);

      if (!account?.address) {
        setAddress(null);
        return;
      }

      const walletAddress = account.address;

      setAddress(walletAddress);

      localStorage.setItem("hedera_wallet_address", walletAddress);

      // Check if user already exists
      const { data: existingUser, error: fetchError } = await supabase
        .from("users")
        .select("*")
        .eq("wallet_address", walletAddress)
        .maybeSingle();

      if (fetchError) {
        console.error("Error finding user:", fetchError);
        return;
      }

      // Create new user
      if (!existingUser) {
        const { error: insertError } = await supabase
          .from("users")
          .insert({
            wallet_address: walletAddress,
            username: `Pengu_${walletAddress.slice(-4)}`,
            xp: 0,
            level: 1,
            reputation: 0,
          });

        if (insertError) {
          console.error("FULL SUPABASE ERROR:", {
            message: insertError.message,
            details: insertError.details,
            hint: insertError.hint,
            code: insertError.code,
          });
          return;
        }

        console.log("New Hedera Quest user created!");
      } else {
        console.log("Existing Hedera Quest user found:", existingUser);
      }
    });

    return unsubscribe;
  }, []);

  async function connectWallet() {
    await appKit.open({
      view: "Connect",
    });
  }

  async function disconnectWallet() {
    await appKit.disconnect();
    localStorage.removeItem("hedera_wallet_address");
    setAddress(null);
  }

  if (address) {
    return (
      <button
        onClick={disconnectWallet}
        className="group relative overflow-hidden rounded-xl border border-cyan-400/25 bg-gradient-to-r from-cyan-400/[0.10] to-blue-500/[0.08] px-5 py-3 text-[13px] font-black text-cyan-200 shadow-lg shadow-cyan-500/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/45 hover:from-cyan-400/[0.16] hover:to-blue-500/[0.12] hover:text-white hover:shadow-cyan-500/10"
      >
        <span className="relative z-10 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)]" />
          {address.slice(0, 6)}...{address.slice(-4)}
        </span>

        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      </button>
    );
  }

  return (
    <button
      onClick={connectWallet}
      className="group relative overflow-hidden rounded-xl border border-cyan-400/25 bg-gradient-to-r from-cyan-400/[0.10] to-blue-500/[0.08] px-5 py-3 text-[13px] font-black text-cyan-200 shadow-lg shadow-cyan-500/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/45 hover:from-cyan-400/[0.16] hover:to-blue-500/[0.12] hover:text-white hover:shadow-cyan-500/10"
    >
      <span className="relative z-10 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)]" />
        Connect Wallet
      </span>

      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent transition-transform duration-700 group-hover:translate-x-full" />
    </button>
  );
}