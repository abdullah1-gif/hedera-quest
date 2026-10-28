
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const MIRROR_BASE = "https://mainnet.mirrornode.hedera.com/api/v1";

const isValidAccountId = (value: string) =>
  /^0\.0\.\d+$/.test(value);

const isValidTokenId = (value: string) =>
  /^0\.0\.\d+$/.test(value);

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const questId =
      typeof body.questId === "string" ? body.questId.trim() : "";

    const walletAddress =
      typeof body.walletAddress === "string"
        ? body.walletAddress.trim()
        : "";

    if (!questId) {
      return NextResponse.json(
        { success: false, message: "Quest ID is required." },
        { status: 400 }
      );
    }

    if (!isValidAccountId(walletAddress)) {
      return NextResponse.json(
        { success: false, message: "Invalid Hedera wallet address." },
        { status: 400 }
      );
    }

    const { data: quest, error } = await supabaseAdmin
      .from("quests")
      .select(
  "id, title, is_active, verification_type, nft_token_id, required_token_id, nft_any_collection"
)
      .eq("id", questId)
      .single();

    if (error || !quest) {
      console.error("NFT quest lookup error:", error);

      return NextResponse.json(
        { success: false, message: "Quest not found." },
        { status: 404 }
      );
    }

    if (!quest.is_active) {
      return NextResponse.json(
        { success: false, message: "Quest is not currently active." },
        { status: 400 }
      );
    }

    if (quest.verification_type !== "nft") {
      return NextResponse.json(
        {
          success: false,
          message: "This quest is not configured as an NFT quest.",
        },
        { status: 400 }
      );
    }

    const nftTokenId =
      typeof quest.nft_token_id === "string"
        ? quest.nft_token_id.trim()
        : "";

    const legacyTokenId =
      typeof quest.required_token_id === "string"
        ? quest.required_token_id.trim()
        : "";

    const tokenId = nftTokenId || legacyTokenId;
const anyCollection = quest.nft_any_collection === true;

if (!anyCollection && !tokenId) {
  return NextResponse.json(
    {
      success: false,
      message:
        "This NFT quest does not have a required collection configured.",
    },
    { status: 400 }
  );
}

if (!anyCollection && !isValidTokenId(tokenId)) {
  return NextResponse.json(
    {
      success: false,
      message: "The configured NFT Token ID is invalid.",
    },
    { status: 400 }
  );
}

    let ownedNfts: Array<{
      token_id: string;
      serial_number: number;
      account_id?: string;
      deleted?: boolean;
    }> = [];

    let collectionName = "Hedera NFT Collection";

    if (anyCollection) {
      // Fetch NFTs owned by the account across all collections.
      // Follow Mirror Node pagination links to avoid missing NFTs.
     let nextUrl: string | null =
  `${MIRROR_BASE}/accounts/${walletAddress}/nfts?limit=100`;

      let pages = 0;
      const maxPages = 100;

      while (nextUrl && pages < maxPages) {
        const response = await fetch(nextUrl, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (!response.ok) {
          console.error(
            "Any-collection NFT lookup failed:",
            response.status
          );

          return NextResponse.json(
            {
              success: false,
              message: "Unable to check NFT ownership right now.",
            },
            { status: 500 }
          );
        }

        const data = await response.json();

        if (Array.isArray(data?.nfts)) {
          ownedNfts.push(
            ...data.nfts.filter(
              (nft: {
                token_id?: string;
                serial_number?: number;
                account_id?: string;
                deleted?: boolean;
              }) =>
                typeof nft.token_id === "string" &&
                nft.token_id.length > 0 &&
                typeof nft.serial_number === "number" &&
                nft.deleted !== true &&
                (!nft.account_id ||
                  nft.account_id === walletAddress)
            )
          );
        }

        const next: unknown = data?.links?.next;

        nextUrl =
          typeof next === "string" && next.length > 0
            ? new URL(next, MIRROR_BASE).toString()
            : null;

        // Only follow trusted Hedera Mirror Node URLs.
        if (
          nextUrl &&
          new URL(nextUrl).origin !== new URL(MIRROR_BASE).origin
        ) {
          return NextResponse.json(
            {
              success: false,
              message: "Invalid NFT pagination response.",
            },
            { status: 500 }
          );
        }

        pages++;
      }

      if (nextUrl) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This wallet has too many NFT records to check in one request. Please try again later.",
          },
          { status: 503 }
        );
      }

      collectionName = "Any Hedera NFT Collection";
    } else {
      const tokenResponse = await fetch(
        `${MIRROR_BASE}/tokens/${tokenId}`,
        {
          headers: { Accept: "application/json" },
          cache: "no-store",
        }
      );

      if (!tokenResponse.ok) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The required NFT collection could not be found on Hedera Mainnet.",
          },
          { status: 400 }
        );
      }

      const token = await tokenResponse.json();

      if (token?.token_id !== tokenId) {
        return NextResponse.json(
          {
            success: false,
            message: "The required NFT collection could not be verified.",
          },
          { status: 400 }
        );
      }

      if (token.type !== "NON_FUNGIBLE_UNIQUE") {
        return NextResponse.json(
          {
            success: false,
            message:
              "The configured collection is not a Hedera NFT collection.",
          },
          { status: 400 }
        );
      }

      const ownershipUrl =
        `${MIRROR_BASE}/accounts/${walletAddress}/nfts` +
        `?token.id=${encodeURIComponent(tokenId)}&limit=100`;

      const ownershipResponse = await fetch(ownershipUrl, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (!ownershipResponse.ok) {
        return NextResponse.json(
          {
            success: false,
            message: "Unable to check NFT ownership right now.",
          },
          { status: 500 }
        );
      }

      const ownershipData = await ownershipResponse.json();

      ownedNfts = Array.isArray(ownershipData?.nfts)
        ? ownershipData.nfts.filter(
            (nft: {
              token_id?: string;
              serial_number?: number;
              account_id?: string;
              deleted?: boolean;
            }) =>
              nft.token_id === tokenId &&
              typeof nft.serial_number === "number" &&
              (!nft.account_id ||
                nft.account_id === walletAddress) &&
              nft.deleted !== true
          )
        : [];

      collectionName = token.name || "Unnamed NFT Collection";
    }

    const nftBalance = ownedNfts.length;

    if (nftBalance === 0) {
      return NextResponse.json(
        {
          success: false,
          eligible: false,
          message: anyCollection
            ? "You do not hold any NFTs in your connected wallet."
            : "You do not own an NFT from the required collection in your connected wallet.",
          questId,
          walletAddress,
          tokenId: anyCollection ? null : tokenId,
          collectionName,
          nftBalance: 0,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      eligible: true,
      message: "NFT ownership verified successfully.",
      questId,
      walletAddress,
      tokenId: anyCollection ? null : tokenId,
      collectionName,
      anyCollection,
      nftBalance,
      ownedSerialNumbers: ownedNfts.map(
        (nft) => nft.serial_number
      ),
    });
  } catch (error) {
    console.error("NFT ownership verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to verify NFT ownership right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
