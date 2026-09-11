"use client";

import type UniversalProvider from "@walletconnect/universal-provider";

import {
  HederaProvider,
  HederaAdapter,
  HederaChainDefinition,
  hederaNamespace,
  DAppConnector,
} from "@hashgraph/hedera-wallet-connect";

import { createAppKit } from "@reown/appkit";
import { LedgerId } from "@hiero-ledger/sdk";

const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID;

if (!projectId) {
  throw new Error("Missing NEXT_PUBLIC_REOWN_PROJECT_ID");
}

const metadata = {
  name: "Pengu Rebels",
  description: "Learn Hedera. Complete quests. Earn XP.",
  url: "http://localhost:3000",
  icons: ["http://localhost:3000/icon.png"],
};

export const hederaNativeAdapter = new HederaAdapter({
  projectId,
  networks: [
    HederaChainDefinition.Native.Mainnet,
    HederaChainDefinition.Native.Testnet,
  ],
  namespace: hederaNamespace,
});

export const universalProvider =
  (await HederaProvider.init({
    projectId,
    metadata,
  })) as unknown as UniversalProvider;

export const appKit = createAppKit({
  adapters: [hederaNativeAdapter],

  universalProvider,

  projectId,
  metadata,

  networks: [
    HederaChainDefinition.Native.Mainnet,
    HederaChainDefinition.Native.Testnet,
  ],

  features: {
    analytics: false,
  },
});

/*
 * Native Hedera WalletConnect extension connector.
 *
 * Mainnet is now the active network for the native
 * HashPack transaction flow.
 */
export const hederaDAppConnector = new DAppConnector(
  metadata,
  LedgerId.MAINNET,
  projectId,
);

await hederaDAppConnector.init({
  logger: "error",
});