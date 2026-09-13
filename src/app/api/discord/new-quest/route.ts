import { NextRequest, NextResponse } from "next/server";

type QuestRecord = {
  id?: string;
  title?: string;
  description?: string;
  category?: string;
  difficulty?: string;
  xp_reward?: number;
  is_active?: boolean;
};

type SupabaseWebhookPayload = {
  type?: string;
  table?: string;
  schema?: string;
  record?: QuestRecord | null;
  old_record?: QuestRecord | null;
};

export async function POST(request: NextRequest) {
  try {
    /*
     * ============================================================
     * 1. CHECK WEBHOOK SECRET
     * ============================================================
     */

    const webhookSecret =
      process.env.SUPABASE_QUEST_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error(
        "❌ SUPABASE_QUEST_WEBHOOK_SECRET is not configured."
      );

      return NextResponse.json(
        {
          success: false,
          message: "Webhook secret is not configured.",
        },
        { status: 500 }
      );
    }

    const authorization =
      request.headers.get("authorization");

    const expectedAuthorization =
      `Bearer ${webhookSecret}`;

    if (authorization !== expectedAuthorization) {
      console.error(
        "❌ Invalid Supabase webhook authorization."
      );

      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 401 }
      );
    }

    /*
     * ============================================================
     * 2. READ SUPABASE WEBHOOK PAYLOAD
     * ============================================================
     */

    const payload =
      (await request.json()) as SupabaseWebhookPayload;

    console.log(
      "========== DISCORD QUEST WEBHOOK =========="
    );

    console.log("Webhook type:", payload.type);
    console.log("Webhook table:", payload.table);

    /*
     * ============================================================
     * 3. MAKE SURE THIS IS FROM QUESTS TABLE
     * ============================================================
     */

    if (
      payload.table &&
      payload.table !== "quests"
    ) {
      console.log(
        "⚠️ Ignoring webhook from another table."
      );

      return NextResponse.json({
        success: true,
        ignored: true,
        message: "Webhook is not from quests table.",
      });
    }

    const quest = payload.record;

    if (!quest) {
      console.error(
        "❌ No quest record found in webhook payload."
      );

      return NextResponse.json(
        {
          success: false,
          message: "Quest record is missing.",
        },
        { status: 400 }
      );
    }

    /*
     * ============================================================
     * 4. ONLY NOTIFY FOR ACTIVE QUESTS
     * ============================================================
     */

    if (quest.is_active !== true) {
      console.log(
        "ℹ️ Quest is not active. Discord notification skipped."
      );

      return NextResponse.json({
        success: true,
        ignored: true,
        message:
          "Quest is not active. Notification skipped.",
      });
    }

    /*
     * ============================================================
     * 5. VALIDATE BASIC QUEST INFORMATION
     * ============================================================
     */

    if (!quest.id || !quest.title) {
      console.error(
        "❌ Quest ID or title is missing."
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Quest ID or title is missing.",
        },
        { status: 400 }
      );
    }

    /*
     * ============================================================
     * 6. DISCORD WEBHOOK
     * ============================================================
     */

    const discordWebhookUrl =
      process.env.DISCORD_QUEST_WEBHOOK_URL;

    if (!discordWebhookUrl) {
      console.error(
        "❌ DISCORD_QUEST_WEBHOOK_URL is not configured."
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Discord webhook URL is not configured.",
        },
        { status: 500 }
      );
    }

    /*
     * ============================================================
     * 7. PREPARE DISCORD MESSAGE
     * ============================================================
     */

    const description =
      quest.description ||
      "A new quest is now available on Hedera Quest.";

    const category =
      quest.category || "General";

    const difficulty =
      quest.difficulty || "Unknown";

    const xpReward =
      typeof quest.xp_reward === "number"
        ? quest.xp_reward
        : 0;

    const questUrl =
      process.env.NEXT_PUBLIC_SITE_URL
        ? `${process.env.NEXT_PUBLIC_SITE_URL}/quests/${quest.id}`
        : null;

    const discordPayload = {
      username: "Hedera Quest",
      embeds: [
        {
          title: "🚀 New Quest Available!",
          description:
            "A new quest has just been added to Hedera Quest. Go complete it and earn XP!",
          fields: [
            {
              name: "📚 Quest",
              value: quest.title,
              inline: false,
            },
            {
              name: "🏷️ Category",
              value: category,
              inline: true,
            },
            {
              name: "⚡ Difficulty",
              value: difficulty,
              inline: true,
            },
            {
              name: "💎 Reward",
              value: `+${xpReward} XP`,
              inline: true,
            },
            {
              name: "📝 Description",
              value: description,
              inline: false,
            },
          ],
          ...(questUrl
            ? {
                url: questUrl,
              }
            : {}),
          footer: {
            text: "Hedera Quest • Learn. Complete. Earn.",
          },
          timestamp: new Date().toISOString(),
        },
      ],
    };

    /*
     * ============================================================
     * 8. SEND MESSAGE TO DISCORD
     * ============================================================
     */

    console.log(
      "📤 Sending new quest notification to Discord..."
    );

    const discordResponse = await fetch(
      discordWebhookUrl,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(discordPayload),
      }
    );

    if (!discordResponse.ok) {
      const discordError =
        await discordResponse.text();

      console.error(
        "❌ Discord webhook failed:",
        discordResponse.status,
        discordError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to send Discord notification.",
        },
        { status: 500 }
      );
    }

    /*
     * ============================================================
     * 9. SUCCESS
     * ============================================================
     */

    console.log(
      "✅ Discord quest notification sent successfully."
    );

    console.log(
      "Quest:",
      quest.title
    );

    console.log(
      "=========================================="
    );

    return NextResponse.json({
      success: true,
      message:
        "New quest notification sent to Discord.",
      questId: quest.id,
    });
  } catch (error) {
    console.error(
      "❌ DISCORD QUEST WEBHOOK ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process quest Discord notification.",
      },
      { status: 500 }
    );
  }
}