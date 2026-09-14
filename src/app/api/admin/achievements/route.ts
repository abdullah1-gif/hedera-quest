import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

type AchievementBody = {
  walletAddress?: string;
  id?: string;
  name?: string;
  description?: string;
  icon?: string;
  requirement_type?: string;
  requirement_value?: number;
};

const achievementSelect = `
  id,
  name,
  description,
  icon,
  requirement_type,
  requirement_value,
  created_at
`;

const allowedRequirementTypes = [
  "quests_completed",
  "xp",
  "category_nft",
  "category_defi",
  "category_exploration",
];

function normalizeWallet(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().toLowerCase();
}

function isAdminWalletAddress(walletAddress: string): boolean {
  const configuredAdminWallet = normalizeWallet(
    process.env.ADMIN_WALLET_ADDRESS
  );

  const incomingWallet = normalizeWallet(walletAddress);

  if (!configuredAdminWallet || !incomingWallet) {
    return false;
  }

  return incomingWallet === configuredAdminWallet;
}

function getWalletAddress(body: AchievementBody) {
  return typeof body.walletAddress === "string"
    ? body.walletAddress.trim()
    : "";
}

function getString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function getNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
}

function unauthorizedResponse() {
  const configured =
    typeof process.env.ADMIN_WALLET_ADDRESS === "string" &&
    process.env.ADMIN_WALLET_ADDRESS.trim() !== "";

  return NextResponse.json(
    {
      success: false,
      message: configured
        ? "Unauthorized admin access."
        : "Admin wallet is not configured on the server.",
    },
    { status: 403 }
  );
}

/**
 * GET
 *
 * GET /api/admin/achievements?walletAddress=...
 *
 * Returns all achievements.
 */
export async function GET(request: NextRequest) {
  try {
    const walletAddress =
      request.nextUrl.searchParams.get("walletAddress")?.trim() || "";

    if (!walletAddress || !isAdminWalletAddress(walletAddress)) {
      return unauthorizedResponse();
    }

    const achievementId =
      request.nextUrl.searchParams.get("achievementId")?.trim() || "";

    let query = supabaseAdmin
      .from("achievements")
      .select(achievementSelect)
      .order("created_at", { ascending: false });

    if (achievementId) {
      query = query.eq("id", achievementId);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Admin achievements GET error:", error);

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    if (achievementId) {
      return NextResponse.json({
        success: true,
        achievement: data?.[0] || null,
      });
    }

    return NextResponse.json({
      success: true,
      achievements: data || [],
    });
  } catch (error) {
    console.error("Admin achievements GET exception:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load achievements.",
      },
      { status: 500 }
    );
  }
}

/**
 * POST
 *
 * Create a new achievement.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AchievementBody;

    const walletAddress = getWalletAddress(body);

    if (!walletAddress || !isAdminWalletAddress(walletAddress)) {
      return unauthorizedResponse();
    }

    const name = getString(body.name);
    const description = getString(body.description);
    const icon = getString(body.icon);
    const requirementType = getString(body.requirement_type);
    const requirementValue = getNumber(body.requirement_value);

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Achievement name is required.",
        },
        { status: 400 }
      );
    }

    if (!description) {
      return NextResponse.json(
        {
          success: false,
          message: "Achievement description is required.",
        },
        { status: 400 }
      );
    }

    if (!requirementType) {
      return NextResponse.json(
        {
          success: false,
          message: "Requirement type is required.",
        },
        { status: 400 }
      );
    }

    if (!allowedRequirementTypes.includes(requirementType)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid requirement type. Allowed values: ${allowedRequirementTypes.join(
            ", "
          )}.`,
        },
        { status: 400 }
      );
    }

    if (requirementValue === null || requirementValue < 1) {
      return NextResponse.json(
        {
          success: false,
          message: "Requirement value must be at least 1.",
        },
        { status: 400 }
      );
    }

    const insertData = {
      name,
      description,
      icon: icon || null,
      requirement_type: requirementType,
      requirement_value: requirementValue,
    };

    const { data, error } = await supabaseAdmin
      .from("achievements")
      .insert(insertData)
      .select(achievementSelect)
      .single();

    if (error) {
      console.error("Admin achievement POST error:", error);

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Achievement created successfully.",
        achievement: data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin achievement POST exception:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create achievement.",
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH
 *
 * Update an existing achievement.
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as AchievementBody;

    const walletAddress = getWalletAddress(body);

    if (!walletAddress || !isAdminWalletAddress(walletAddress)) {
      return unauthorizedResponse();
    }

    const achievementId = getString(body.id);

    if (!achievementId) {
      return NextResponse.json(
        {
          success: false,
          message: "Achievement ID is required.",
        },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};

    if (body.name !== undefined) {
      const name = getString(body.name);

      if (!name) {
        return NextResponse.json(
          {
            success: false,
            message: "Achievement name cannot be empty.",
          },
          { status: 400 }
        );
      }

      updateData.name = name;
    }

    if (body.description !== undefined) {
      const description = getString(body.description);

      if (!description) {
        return NextResponse.json(
          {
            success: false,
            message: "Achievement description cannot be empty.",
          },
          { status: 400 }
        );
      }

      updateData.description = description;
    }

    if (body.icon !== undefined) {
      updateData.icon = getString(body.icon) || null;
    }

    if (body.requirement_type !== undefined) {
      const requirementType = getString(body.requirement_type);

      if (!allowedRequirementTypes.includes(requirementType)) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid requirement type. Allowed values: ${allowedRequirementTypes.join(
              ", "
            )}.`,
          },
          { status: 400 }
        );
      }

      updateData.requirement_type = requirementType;
    }

    if (body.requirement_value !== undefined) {
      const requirementValue = getNumber(body.requirement_value);

      if (requirementValue === null || requirementValue < 1) {
        return NextResponse.json(
          {
            success: false,
            message: "Requirement value must be at least 1.",
          },
          { status: 400 }
        );
      }

      updateData.requirement_value = requirementValue;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No achievement fields were provided for update.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("achievements")
      .update(updateData)
      .eq("id", achievementId)
      .select(achievementSelect)
      .single();

    if (error) {
      console.error("Admin achievement PATCH error:", error);

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Achievement updated successfully.",
      achievement: data,
    });
  } catch (error) {
    console.error("Admin achievement PATCH exception:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update achievement.",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE
 *
 * Delete an achievement.
 */
export async function DELETE(request: NextRequest) {
  try {
    const body = (await request.json()) as AchievementBody;

    const walletAddress = getWalletAddress(body);

    if (!walletAddress || !isAdminWalletAddress(walletAddress)) {
      return unauthorizedResponse();
    }

    const achievementId = getString(body.id);

    if (!achievementId) {
      return NextResponse.json(
        {
          success: false,
          message: "Achievement ID is required.",
        },
        { status: 400 }
      );
    }

    const { error: userAchievementDeleteError } = await supabaseAdmin
      .from("user_achievements")
      .delete()
      .eq("achievement_id", achievementId);

    if (userAchievementDeleteError) {
      console.error(
        "Admin user_achievements cleanup error:",
        userAchievementDeleteError
      );

      return NextResponse.json(
        {
          success: false,
          message: userAchievementDeleteError.message,
        },
        { status: 500 }
      );
    }

    const { error } = await supabaseAdmin
      .from("achievements")
      .delete()
      .eq("id", achievementId);

    if (error) {
      console.error("Admin achievement DELETE error:", error);

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Achievement deleted successfully.",
    });
  } catch (error) {
    console.error("Admin achievement DELETE exception:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete achievement.",
      },
      { status: 500 }
    );
  }
}