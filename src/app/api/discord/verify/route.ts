
import { NextResponse } from "next/server";
import { AccountId, PublicKey } from "@hiero-ledger/sdk";
import { proto } from "@hiero-ledger/proto";
import crypto from "crypto";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const MIRROR_NODE_URL = "https://mainnet.mirrornode.hedera.com";

function buildHederaSignedMessage(message: string) {
  const messageLength = Buffer.byteLength(message, "utf8");

  return Buffer.from(
    `\x19Hedera Signed Message:\n${messageLength}${message}`,
    "utf8",
  );
}

function generateLinkCode(length = 32) {
  return crypto.randomBytes(length).toString("hex");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const walletAddress = body?.walletAddress;
    const challenge = body?.challenge;
    const signatureMap = body?.signatureMap;

    if (
      typeof walletAddress !== "string" ||
      typeof challenge !== "string" ||
      typeof signatureMap !== "string" ||
      !walletAddress ||
      !challenge ||
      !signatureMap
    ) {
      return NextResponse.json(
        { error: "Wallet address, challenge, and signature are required." },
        { status: 400 },
      );
    }

    let accountId: AccountId;

    try {
      accountId = AccountId.fromString(walletAddress);
    } catch {
      return NextResponse.json(
        { error: "Invalid Hedera wallet address." },
        { status: 400 },
      );
    }

    const normalizedWalletAddress = accountId.toString();

    // 1. Find the unused challenge and its Discord session.
    const { data: challengeRecord, error: challengeError } =
      await supabaseAdmin
        .from("discord_link_challenges")
        .select(
          "id, challenge, wallet_address, used, expires_at, verification_session_id",
        )
        .eq("challenge", challenge)
        .eq("used", false)
        .maybeSingle();

    if (challengeError) {
      console.error("Challenge lookup error:", challengeError);
      return NextResponse.json(
        { error: "Unable to verify the challenge." },
        { status: 500 },
      );
    }

    if (
      !challengeRecord ||
      !challengeRecord.verification_session_id
    ) {
      return NextResponse.json(
        { error: "Challenge is invalid, expired, or not linked to a Discord session." },
        { status: 400 },
      );
    }

    if (
      challengeRecord.wallet_address !== normalizedWalletAddress
    ) {
      return NextResponse.json(
        { error: "This challenge does not belong to this wallet." },
        { status: 401 },
      );
    }

    if (new Date(challengeRecord.expires_at).getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "This verification challenge has expired." },
        { status: 400 },
      );
    }

    // 2. Confirm that the Discord session is still valid.
    const { data: session, error: sessionError } =
      await supabaseAdmin
        .from("discord_verification_sessions")
        .select(
          "id, discord_user_id, discord_username, used, expires_at",
        )
        .eq("id", challengeRecord.verification_session_id)
        .eq("used", false)
        .maybeSingle();

    if (sessionError) {
      console.error("Verification session lookup error:", sessionError);
      return NextResponse.json(
        { error: "Unable to validate the Discord verification session." },
        { status: 500 },
      );
    }

    if (!session) {
      return NextResponse.json(
        { error: "This Discord verification session is invalid or already used." },
        { status: 400 },
      );
    }

    if (new Date(session.expires_at).getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "Your Discord verification session has expired. Run !verify again." },
        { status: 400 },
      );
    }

    // 3. Ensure this wallet belongs to a registered Hedera Quest user.
    const { data: registeredUser, error: userError } =
      await supabaseAdmin
        .from("users")
        .select("wallet_address")
        .eq("wallet_address", normalizedWalletAddress)
        .maybeSingle();

    if (userError) {
      console.error("Registered wallet lookup error:", userError);
      return NextResponse.json(
        { error: "Unable to validate the registered wallet." },
        { status: 500 },
      );
    }

    if (!registeredUser) {
      return NextResponse.json(
        { error: "Connect this wallet to Hedera Quest and register it before verifying Discord." },
        { status: 403 },
      );
    }

    // 4. Get the Hedera account's public key from Mirror Node.
    const response = await fetch(
      `${MIRROR_NODE_URL}/api/v1/accounts/${normalizedWalletAddress}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      console.error("Mirror Node lookup failed:", response.status);
      return NextResponse.json(
        { error: "Unable to retrieve the Hedera account public key." },
        { status: 502 },
      );
    }

    const accountData = await response.json();

    const publicKeyString =
      accountData?.key?._type === "ED25519"
        ? accountData.key.key
        : null;

    if (!publicKeyString) {
      return NextResponse.json(
        { error: "This account does not expose a supported ED25519 public key." },
        { status: 400 },
      );
    }

    // 5. Decode the signature map returned by HashPack.
    let decodedSignatureMap: proto.ISignatureMap;

    try {
      const encoded = signatureMap.trim();

      if (
        !encoded ||
        encoded.length > 20000 ||
        !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)
      ) {
        throw new Error("Invalid base64 signature map.");
      }

      decodedSignatureMap = proto.SignatureMap.decode(
        Buffer.from(encoded, "base64"),
      );
    } catch (error) {
      console.error("SignatureMap decoding error:", error);
      return NextResponse.json(
        { error: "The wallet signature has an invalid format." },
        { status: 400 },
      );
    }

    const signaturePairs = decodedSignatureMap.sigPair ?? [];

    if (signaturePairs.length !== 1) {
      return NextResponse.json(
        { error: "Expected exactly one wallet signature." },
        { status: 400 },
      );
    }

    const signaturePair = signaturePairs[0];
    const signatureBytes = signaturePair.ed25519;

    if (!signatureBytes || signatureBytes.length === 0) {
      return NextResponse.json(
        { error: "No ED25519 signature was found." },
        { status: 400 },
      );
    }

    // 6. Check the signature's public-key prefix.
    const publicKeyBytes = Buffer.from(publicKeyString, "hex");
    const pubKeyPrefix = signaturePair.pubKeyPrefix;

    if (
      pubKeyPrefix &&
      pubKeyPrefix.length > 0 &&
      !publicKeyBytes
        .subarray(0, pubKeyPrefix.length)
        .equals(Buffer.from(pubKeyPrefix))
    ) {
      return NextResponse.json(
        { error: "The signature does not match the account public key." },
        { status: 401 },
      );
    }

    let publicKey: PublicKey;

    try {
      publicKey = PublicKey.fromString(publicKeyString);
    } catch (error) {
      console.error("Public key parsing error:", error);
      return NextResponse.json(
        { error: "Unable to parse the Hedera account public key." },
        { status: 500 },
      );
    }

    // 7. Verify the signature over the exact challenge.
    const signatureIsValid = publicKey.verify(
      buildHederaSignedMessage(challenge),
      Buffer.from(signatureBytes),
    );

    if (!signatureIsValid) {
      return NextResponse.json(
        { error: "Wallet signature verification failed." },
        { status: 401 },
      );
    }

    // 8. Prevent a wallet already linked to another Discord account.
    const { data: walletLinks, error: walletLinksError } =
      await supabaseAdmin
        .from("discord_wallet_links")
        .select("discord_user_id, wallet_address")
        .eq("wallet_address", normalizedWalletAddress)
        .eq("used", true);

    if (walletLinksError) {
      console.error("Wallet link lookup error:", walletLinksError);
      return NextResponse.json(
        { error: "Unable to check existing Discord wallet links." },
        { status: 500 },
      );
    }

    const linkedToAnotherDiscord = (walletLinks ?? []).some(
      (link) =>
        link.discord_user_id &&
        link.discord_user_id !== session.discord_user_id,
    );

    if (linkedToAnotherDiscord) {
      return NextResponse.json(
        { error: "This wallet is already linked to another Discord account." },
        { status: 409 },
      );
    }

    // 9. Consume the challenge once. Only one concurrent request can win.
    const { data: consumedChallenge, error: consumeError } =
      await supabaseAdmin
        .from("discord_link_challenges")
        .update({ used: true })
        .eq("id", challengeRecord.id)
        .eq("used", false)
        .select("id")
        .maybeSingle();

    if (consumeError) {
      console.error("Challenge consume error:", consumeError);
      return NextResponse.json(
        { error: "Unable to complete verification." },
        { status: 500 },
      );
    }

    if (!consumedChallenge) {
      return NextResponse.json(
        { error: "This verification challenge was already consumed." },
        { status: 409 },
      );
    }

    // 10. Consume the Discord session.
    const { data: consumedSession, error: consumeSessionError } =
      await supabaseAdmin
        .from("discord_verification_sessions")
        .update({ used: true })
        .eq("id", session.id)
        .eq("used", false)
        .gt("expires_at", new Date().toISOString())
        .select("id")
        .maybeSingle();

    if (consumeSessionError || !consumedSession) {
      console.error("Discord session consume error:", consumeSessionError);
      return NextResponse.json(
        { error: "The Discord verification session expired or was already used. Run !verify again." },
        { status: 409 },
      );
    }

    // 11. Deactivate the same Discord user's previous active link.
    // The XP system continues using used=true for the active link.
    const { error: deactivateError } = await supabaseAdmin
      .from("discord_wallet_links")
      .update({ used: false })
      .eq("discord_user_id", session.discord_user_id)
      .eq("used", true);

    if (deactivateError) {
      console.error("Previous Discord link cleanup error:", deactivateError);
      return NextResponse.json(
        { error: "Verification succeeded, but the previous link could not be updated." },
        { status: 500 },
      );
    }

    // 12. Insert the verified, active Discord-wallet link.
    const { error: linkInsertError } = await supabaseAdmin
      .from("discord_wallet_links")
      .insert({
        code: generateLinkCode(),
        wallet_address: normalizedWalletAddress,
        discord_user_id: session.discord_user_id,
        discord_username: session.discord_username,
        used: true,
        expires_at: new Date(
          Date.now() + 10 * 60 * 1000,
        ).toISOString(),
      });

    if (linkInsertError) {
      console.error("Active Discord link insert error:", linkInsertError);
      return NextResponse.json(
        { error: "Wallet verified, but the Discord link could not be saved." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      verified: true,
      walletAddress: normalizedWalletAddress,
      discordUsername: session.discord_username,
      message: "Wallet verified and linked to your Discord account.",
    });
  } catch (error) {
    console.error("Discord verification API error:", error);

    return NextResponse.json(
      { error: "Unable to verify wallet signature." },
      { status: 500 },
    );
  }
}
