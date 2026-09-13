const adminWalletAddress =
  process.env.ADMIN_WALLET_ADDRESS?.trim() || "";

export function isAdminWallet(
  walletAddress: string | null | undefined
): boolean {
  if (!adminWalletAddress || !walletAddress) {
    return false;
  }

  return (
    walletAddress.trim() === adminWalletAddress
  );
}