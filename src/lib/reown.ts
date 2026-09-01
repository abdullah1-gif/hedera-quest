"use client";

import type UniversalProvider from "@walletconnect/universal-provider";

import {
  HederaProvider,
  HederaAdapter,
  HederaChainDefinition,
  hederaNamespace,
} from "@hashgraph/hedera-wallet-connect";

import { createAppKit } from "@reown/appkit";

const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID;

if (!projectId) {
  throw new Error("Missing NEXT_PUBLIC_REOWN_PROJECT_ID");
}

const metadata = {
  name: "Hedera Quest",
  description: "Learn Hedera. Complete quests. Earn XP.",
  url: "http://localhost:3000",
  icons: ["http://localhost:3000/icon.png"],
};

export const hederaNativeAdapter = new HederaAdapter({
  projectId,
  networks: [
    HederaChainDefinition.Native.Testnet,
    HederaChainDefinition.Native.Mainnet,
  ],
  namespace: hederaNamespace,
});

const universalProvider =
  (await HederaProvider.init({
    projectId,
    metadata,
  })) as unknown as UniversalProvider;

export const appKit = createAppKit({
  adapters: [hederaNativeAdapter],

  // Hedera package ka current example yahan
  // type mismatch ko suppress karta hai.
  // @ts-expect-error expected type mismatch
  universalProvider,

  projectId,
  metadata,

  networks: [
    HederaChainDefinition.Native.Testnet,
    HederaChainDefinition.Native.Mainnet,
  ],

  defaultChain: HederaChainDefinition.Native.Testnet,

  features: {
    analytics: false,
  },
});