import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const walletAddress =
      typeof body.walletAddress === "string"
        ? body.walletAddress.trim()
        : "";

    const questId =
      typeof body.questId === "string"
        ? body.questId.trim()
        : "";

    const transactionId =
      typeof body.transactionId === "string"
        ? body.transactionId.trim()
        : "";

    console.log("========== COMPLETE QUEST API ==========");
    console.log("walletAddress:", walletAddress);
    console.log("questId:", questId);
    console.log("transactionId:", transactionId);
    console.log("========================================");

    if (!walletAddress || !questId) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet address and quest ID are required.",
        },
        { status: 400 }
      );
    }

    /*
     * Get user
     */
    const { data: user, error: userError } =
      await supabaseAdmin
        .from("users")
        .select("id, level")
        .eq("wallet_address", walletAddress)
        .single();

    if (userError || !user) {
      console.error("User lookup error:", userError);

      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    const previousLevel = user.level ?? 1;

    /*
     * Get quest information.
     *
     * target_value is the NFT collection
     * configured for this specific quest.
     */
    const { data: quest, error: questError } =
  await supabaseAdmin
    .from("quests")
    .select(
  "id, title, is_active, verification_type, required_token_id, nft_token_id, nft_any_collection"
)
    .eq("id", questId)
    .maybeSingle();

if (questError) {
  return NextResponse.json(
    {
      success: false,
      message: "Quest database lookup failed.",
      debug: questError.message,
      questId,
    },
    { status: 500 }
  );
}

if (!quest) {
  return NextResponse.json(
    {
      success: false,
      message: "Quest not found.",
      questId,
    },
    { status: 404 }
  );
}

    /*
     * Quest must be active.
     */
    if (!quest.is_active) {
      return NextResponse.json(
        {
          success: false,
          message: "Quest is not currently active.",
        },
        { status: 400 }
      );
    }

    /*
     * =========================================================
     * TRANSACTION QUEST
     * =========================================================
     */
    if (quest.verification_type === "transaction") {
      if (!transactionId) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A transaction ID is required for this quest.",
          },
          { status: 400 }
        );
      }

      const match = transactionId.match(
        /^(0\.0\.\d+)@(\d+)\.(\d+)$/
      );

      if (!match) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid Hedera Transaction ID.",
          },
          { status: 400 }
        );
      }

      const accountId = match[1];
      const seconds = match[2];
      const nanos = match[3];

      const mirrorTransactionId =
        `${accountId}-${seconds}-${nanos}`;

      const mirrorNodeUrl =
        `https://mainnet.mirrornode.hedera.com/api/v1/transactions/${mirrorTransactionId}`;

      console.log(
        "Verifying transaction:",
        mirrorNodeUrl
      );

      const mirrorResponse = await fetch(
        mirrorNodeUrl,
        {
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const mirrorData = await mirrorResponse.json();

      if (!mirrorResponse.ok) {
        console.error(
          "Mainnet Mirror Node error:",
          mirrorResponse.status,
          mirrorData
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Transaction could not be found on Hedera Mainnet.",
          },
          { status: 400 }
        );
      }

      const transaction =
        mirrorData?.transactions?.[0];

      if (!transaction) {
        return NextResponse.json(
          {
            success: false,
            message:
              "No transaction was found with this Transaction ID on Hedera Mainnet.",
          },
          { status: 400 }
        );
      }

      if (transaction.result !== "SUCCESS") {
        return NextResponse.json(
          {
            success: false,
            message:
              "The Hedera transaction was not successful.",
          },
          { status: 400 }
        );
      }

      /*
       * Required quest receiver.
       */
      const receiverAccountId = "0.0.4331270";

      /*
       * 0.01 HBAR = 1,000,000 tinybars
       */
      const requiredTinybars = 1_000_000;

      const transfers =
        transaction.transfers || [];

      const senderTransfer = transfers.find(
        (transfer: any) =>
          transfer.account === walletAddress &&
          Number(transfer.amount) <=
            -requiredTinybars
      );

      const receiverTransfer = transfers.find(
        (transfer: any) =>
          transfer.account ===
            receiverAccountId &&
          Number(transfer.amount) ===
            requiredTinybars
      );

      if (
        walletAddress === receiverAccountId
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The connected wallet cannot be the quest receiver account.",
          },
          { status: 400 }
        );
      }

      if (!senderTransfer) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The transaction does not contain a 0.01 HBAR transfer from your connected wallet.",
          },
          { status: 400 }
        );
      }

      if (!receiverTransfer) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The transaction was not sent to the quest receiver account.",
          },
          { status: 400 }
        );
      }

      console.log(
        "Transaction verification passed."
      );
    }

    /*
     * =========================================================
     * NFT QUEST
     * =========================================================
     *
     * IMPORTANT:
     *
     * We DO NOT trust a Token ID coming from the frontend.
     *
     * The required NFT collection comes directly
     * from the quest database record:
     *
     * quest.target_value
     *
     * This allows you to create different NFT quests:
     *
     * Quest 1 -> Collection A
     * Quest 2 -> Collection B
     * Quest 3 -> Collection C
     */
    
if (quest.verification_type === "nft") {
  const nftTokenId =
    typeof quest.nft_token_id === "string"
      ? quest.nft_token_id.trim()
      : "";

  const legacyTokenId =
    typeof quest.required_token_id === "string"
      ? quest.required_token_id.trim()
      : "";

  const requiredTokenId = nftTokenId || legacyTokenId;
  const anyCollection = quest.nft_any_collection === true;

  const mirrorBase =
    "https://mainnet.mirrornode.hedera.com/api/v1";

  if (!anyCollection && !requiredTokenId) {
    return NextResponse.json(
      {
        success: false,
        message:
          "This NFT quest does not have a required NFT collection configured.",
      },
      { status: 400 }
    );
  }

  if (
    !anyCollection &&
    !/^0\.0\.\d+$/.test(requiredTokenId)
  ) {
    return NextResponse.json(
      {
        success: false,
        message:
          "The NFT collection configured for this quest has an invalid Token ID.",
      },
      { status: 400 }
    );
  }

  let nftBalance = 0;
  let collectionName = "Any Hedera NFT Collection";

  if (anyCollection) {
    // Recheck NFT ownership directly against Hedera Mirror Node.
    // Do not rely on the frontend's previous verification result.
    let nextUrl: string | null =
      `${mirrorBase}/accounts/${encodeURIComponent(walletAddress)}/nfts?limit=100`;

    let pages = 0;
    const maxPages = 100;

    while (nextUrl && pages < maxPages) {
      const response = await fetch(nextUrl, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (!response.ok) {
        console.error(
          "Any-collection NFT verification failed:",
          response.status
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Unable to verify NFT ownership on Hedera Mainnet. Please try again.",
          },
          { status: 502 }
        );
      }

      const data = await response.json();

      if (Array.isArray(data?.nfts)) {
        nftBalance += data.nfts.filter(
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
        ).length;
      }

      const next: unknown = data?.links?.next;

      if (typeof next === "string" && next.length > 0) {
        const parsedNext = new URL(next, mirrorBase);

        if (parsedNext.origin !== new URL(mirrorBase).origin) {
          return NextResponse.json(
            {
              success: false,
              message: "Invalid NFT pagination response.",
            },
            { status: 502 }
          );
        }

        nextUrl = parsedNext.toString();
      } else {
        nextUrl = null;
      }

      pages++;
    }

    if (nextUrl) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many NFT records to verify in one request. Please try again later.",
        },
        { status: 503 }
      );
    }

    console.log("Any-collection NFT verification:", {
      walletAddress,
      nftBalance,
    });
  } else {
    // Specific-collection quests still require the configured Token ID.
    const tokenResponse = await fetch(
      `${mirrorBase}/tokens/${encodeURIComponent(requiredTokenId)}`,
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

    const tokenData = await tokenResponse.json();

    if (
      tokenData?.token_id !== requiredTokenId ||
      tokenData?.type !== "NON_FUNGIBLE_UNIQUE"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The configured collection is not a valid Hedera NFT collection.",
        },
        { status: 400 }
      );
    }

    collectionName = tokenData.name || "Unnamed NFT Collection";

    const ownershipUrl =
      `${mirrorBase}/accounts/${encodeURIComponent(walletAddress)}/nfts` +
      `?token.id=${encodeURIComponent(requiredTokenId)}&limit=100`;

    const ownershipResponse = await fetch(ownershipUrl, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!ownershipResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to check NFT ownership on Hedera Mainnet.",
        },
        { status: 502 }
      );
    }

    const ownershipData = await ownershipResponse.json();

    nftBalance = Array.isArray(ownershipData?.nfts)
  ? ownershipData.nfts.filter(
      (nft: {
        token_id?: string;
        serial_number?: number;
        account_id?: string;
        deleted?: boolean;
      }) =>
        nft.token_id === requiredTokenId &&
        typeof nft.serial_number === "number" &&
        nft.deleted !== true &&
        (!nft.account_id ||
          nft.account_id === walletAddress)
    ).length
  : 0;
       [];

    // Convert the result to a number in the normal count case.
    if (Array.isArray(nftBalance)) {
      nftBalance = nftBalance.length;
    }

    console.log("Specific NFT collection verification:", {
      walletAddress,
      requiredTokenId,
      nftBalance,
    });
  }

  if (nftBalance <= 0) {
    return NextResponse.json(
      {
        success: false,
        message: anyCollection
          ? "You do not hold any NFTs in your connected wallet."
          : `You do not hold an NFT from the required collection (${requiredTokenId}).`,
      },
      { status: 400 }
    );
  }

  console.log("NFT ownership verification passed:", {
    walletAddress,
    questId,
    collectionName,
    nftBalance,
    anyCollection,
  });
}

    /*
     * =========================================================
     * COMPLETE QUEST
     * =========================================================
     *
     * At this point all required verification has passed.
     *
     * XP is now awarded through the Supabase RPC.
     */
    const { data, error } =
      await supabaseAdmin.rpc(
        "complete_quest",
        {
          p_wallet_address:
            walletAddress,

          p_quest_id:
            questId,

          p_transaction_id:
            transactionId || null,
        }
      );

    if (error) {
      console.error(
        "Supabase RPC error:",
        error
      );

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    const result = data?.[0];

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No completion result returned.",
        },
        { status: 500 }
      );
    }

    /*
     * Database rejected completion.
     */
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: result.message,

          xp_earned:
            result.xp_earned,

          new_xp:
            result.new_xp,

          new_level:
            result.new_level,

          previous_level:
            previousLevel,

          level_up: false,
        },
        { status: 400 }
      );
    }

    /*
     * Determine level up.
     */
    const levelUp =
      Number(result.new_level) >
      Number(previousLevel);

    console.log(
      "========== QUEST COMPLETED =========="
    );

    console.log(
      "Wallet:",
      walletAddress
    );

    console.log(
      "Quest:",
      questId
    );

    console.log(
      "XP earned:",
      result.xp_earned
    );

    console.log(
      "New XP:",
      result.new_xp
    );

    console.log(
      "Previous level:",
      previousLevel
    );

    console.log(
      "New level:",
      result.new_level
    );

    console.log(
      "Level up:",
      levelUp
    );

    console.log(
      "====================================="
    );

    return NextResponse.json({
      success: true,

      message:
        result.message,

      xp_earned:
        result.xp_earned,

      new_xp:
        result.new_xp,

      new_level:
        result.new_level,

      previous_level:
        previousLevel,

      level_up:
        levelUp,
    });
  } catch (error) {
    console.error(
      "Complete quest API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong.",
      },
      { status: 500 }
    );
  }
}