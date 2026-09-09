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
        className="rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold transition hover:bg-white/20"
      >
        {address.slice(0, 6)}...{address.slice(-4)}
      </button>
    );
  }

  return (
    <button
      onClick={connectWallet}
      className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
    >
      Connect Wallet
    </button>
  );
}