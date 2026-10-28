import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminWallet } from "@/lib/admin";

type QuestBody = Record<string, unknown>;

type QuizQuestionInput = {
  id?: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
};

function isObjectBody(body: unknown): body is QuestBody {
  return typeof body === "object" && body !== null;
}

function getWalletAddress(body: unknown): string {
  if (
    isObjectBody(body) &&
    typeof body.walletAddress === "string"
  ) {
    return body.walletAddress.trim();
  }

  return "";
}

function getString(
  body: unknown,
  key: string
): string {
  if (
    isObjectBody(body) &&
    typeof body[key] === "string"
  ) {
    return body[key].trim();
  }

  return "";
}

function getNumber(
  body: unknown,
  key: string
): number | null {
  if (!isObjectBody(body) || !(key in body)) {
    return null;
  }

  const value = body[key];

  if (
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    return value;
  }

  if (
    typeof value === "string" &&
    value.trim()
  ) {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
}

function getBoolean(
  body: unknown,
  key: string,
  fallback: boolean
): boolean {
  if (!isObjectBody(body) || !(key in body)) {
    return fallback;
  }

  const value = body[key];

  if (typeof value === "boolean") {
    return value;
  }

  return fallback;
}

function hasField(
  body: unknown,
  key: string
): boolean {
  return isObjectBody(body) && key in body;
}

function getNullableString(
  body: unknown,
  key: string
): string | null {
  if (!isObjectBody(body) || !hasField(body, key)) {
    return null;
  }

  const value = body[key];

  if (value === null || value === "") {
    return null;
  }

  if (typeof value === "string") {
    return value.trim() || null;
  }

  return null;
}

function getStringArray(
  body: unknown,
  key: string
): string[] {
  if (
    !isObjectBody(body) ||
    !Array.isArray(body[key])
  ) {
    return [];
  }

  return body[key]
    .filter(
      (value): value is string =>
        typeof value === "string"
    )
    .map((value) => value.trim())
    .filter(Boolean);
}

/* =========================================================
   CONSTANTS
========================================================= */

const allowedVerificationTypes = [
  "manual",
  "transaction",
  "nft",
  "quiz",
];

const allowedQuestTypes = [
  "daily",
  "weekly",
  "permanent",
];

const allowedCorrectOptions = [
  "A",
  "B",
  "C",
  "D",
];

const questSelect =
  "id, title, description, category, difficulty, xp_reward, verification_type, nft_token_id, is_active, quest_type, available_from, available_until, created_at, project_name, project_logo_url, project_banner_url, project_background_url, project_accent_color, project_gallery_urls";

/* =========================================================
   NFT TOKEN VALIDATION
========================================================= */

function validateNftTokenId(
  nftTokenId: string | null,
  verificationType: string
): string | null {
  /*
   * NFT quests MUST have a token ID.
   */
  if (
    verificationType === "nft" &&
    !nftTokenId
  ) {
    return "NFT Collection Token ID is required for NFT quests.";
  }

  /*
   * If a token ID exists, it must be a valid
   * Hedera Token ID format.
   *
   * Example:
   * 0.0.123456
   */
  if (
    nftTokenId &&
    !/^0\.0\.\d+$/.test(nftTokenId)
  ) {
    return "Invalid Hedera NFT Token ID. Example: 0.0.123456";
  }

  return null;
}

/* =========================================================
   AVAILABILITY DATE VALIDATION
========================================================= */

function validateAvailabilityDates(
  availableFrom: string | null,
  availableUntil: string | null
): string | null {
  if (!availableFrom && !availableUntil) {
    return null;
  }

  if (availableFrom) {
    const fromDate = new Date(availableFrom);

    if (Number.isNaN(fromDate.getTime())) {
      return "Invalid available from date.";
    }
  }

  if (availableUntil) {
    const untilDate = new Date(availableUntil);

    if (Number.isNaN(untilDate.getTime())) {
      return "Invalid available until date.";
    }
  }

  if (availableFrom && availableUntil) {
    const fromDate = new Date(availableFrom);
    const untilDate = new Date(availableUntil);

    if (fromDate >= untilDate) {
      return "Available from must be before available until.";
    }
  }

  return null;
}

/* =========================================================
   QUIZ QUESTION HELPERS
========================================================= */

function getQuizQuestions(
  body: unknown
): unknown[] {
  if (
    !isObjectBody(body) ||
    !Array.isArray(body.quiz_questions)
  ) {
    return [];
  }

  return body.quiz_questions;
}

function validateQuizQuestions(
  body: unknown,
  verificationType: string
): {
  valid: boolean;
  message?: string;
  questions?: QuizQuestionInput[];
} {
  if (verificationType !== "quiz") {
    return {
      valid: true,
      questions: [],
    };
  }

  const rawQuestions = getQuizQuestions(body);

  if (rawQuestions.length === 0) {
    return {
      valid: false,
      message:
        "A quiz quest must have at least one question.",
    };
  }

  const questions: QuizQuestionInput[] = [];

  for (
    let index = 0;
    index < rawQuestions.length;
    index++
  ) {
    const rawQuestion = rawQuestions[index];

    if (
      typeof rawQuestion !== "object" ||
      rawQuestion === null ||
      Array.isArray(rawQuestion)
    ) {
      return {
        valid: false,
        message:
          `Quiz question ${index + 1} is invalid.`,
      };
    }

    const questionObject =
      rawQuestion as Record<string, unknown>;

    const question =
      typeof questionObject.question === "string"
        ? questionObject.question.trim()
        : "";

    const optionA =
      typeof questionObject.option_a === "string"
        ? questionObject.option_a.trim()
        : "";

    const optionB =
      typeof questionObject.option_b === "string"
        ? questionObject.option_b.trim()
        : "";

    const optionC =
      typeof questionObject.option_c === "string"
        ? questionObject.option_c.trim()
        : "";

    const optionD =
      typeof questionObject.option_d === "string"
        ? questionObject.option_d.trim()
        : "";

    const correctOption =
      typeof questionObject.correct_option ===
      "string"
        ? questionObject.correct_option
            .trim()
            .toUpperCase()
        : "";

    if (!question) {
      return {
        valid: false,
        message:
          `Question ${index + 1}: question text is required.`,
      };
    }

    if (!optionA) {
      return {
        valid: false,
        message:
          `Question ${index + 1}: Option A is required.`,
      };
    }

    if (!optionB) {
      return {
        valid: false,
        message:
          `Question ${index + 1}: Option B is required.`,
      };
    }

    if (!optionC) {
      return {
        valid: false,
        message:
          `Question ${index + 1}: Option C is required.`,
      };
    }

    if (!optionD) {
      return {
        valid: false,
        message:
          `Question ${index + 1}: Option D is required.`,
      };
    }

    if (
      !allowedCorrectOptions.includes(
        correctOption
      )
    ) {
      return {
        valid: false,
        message:
          `Question ${index + 1}: correct option must be A, B, C, or D.`,
      };
    }

    const id =
      typeof questionObject.id === "string" &&
      questionObject.id.trim()
        ? questionObject.id.trim()
        : undefined;

    questions.push({
      ...(id ? { id } : {}),
      question,
      option_a: optionA,
      option_b: optionB,
      option_c: optionC,
      option_d: optionD,
      correct_option: correctOption,
    });
  }

  return {
    valid: true,
    questions,
  };
}

/* =========================================================
   SAVE QUIZ QUESTIONS
========================================================= */

async function saveQuizQuestions(
  questId: string,
  questions: QuizQuestionInput[]
): Promise<{
  success: boolean;
  message?: string;
}> {
  const { error: deleteError } =
    await supabaseAdmin
      .from("quest_questions")
      .delete()
      .eq("quest_id", questId);

  if (deleteError) {
    console.error(
      "Quiz questions delete error:",
      deleteError
    );

    return {
      success: false,
      message:
        "Failed to update existing quiz questions.",
    };
  }

  const rows = questions.map(
    (question) => ({
      quest_id: questId,
      question: question.question,
      option_a: question.option_a,
      option_b: question.option_b,
      option_c: question.option_c,
      option_d: question.option_d,
      correct_option:
        question.correct_option,
    })
  );

  const { error: insertError } =
    await supabaseAdmin
      .from("quest_questions")
      .insert(rows);

  if (insertError) {
    console.error(
      "Quiz questions insert error:",
      insertError
    );

    return {
      success: false,
      message:
        "Failed to save quiz questions.",
    };
  }

  return {
    success: true,
  };
}

/* =========================================================
   GET - LOAD ADMIN QUESTS
========================================================= */

export async function GET(request: Request) {
  try {
    const { searchParams } =
      new URL(request.url);

    const walletAddress =
      searchParams
        .get("walletAddress")
        ?.trim() || "";

    const questId =
      searchParams
        .get("questId")
        ?.trim() || "";

    if (!walletAddress) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Admin wallet address is required.",
        },
        { status: 400 }
      );
    }

    if (!isAdminWallet(walletAddress)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 403 }
      );
    }

    if (questId) {
      const {
        data: quest,
        error: questError,
      } = await supabaseAdmin
        .from("quests")
        .select(questSelect)
        .eq("id", questId)
        .maybeSingle();

      if (questError) {
        console.error(
          "Admin quest detail error:",
          questError
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Failed to load quest.",
          },
          { status: 500 }
        );
      }

      if (!quest) {
        return NextResponse.json(
          {
            success: false,
            message: "Quest not found.",
          },
          { status: 404 }
        );
      }

      const {
        data: questions,
        error: questionsError,
      } = await supabaseAdmin
        .from("quest_questions")
        .select(
          "id, quest_id, question, option_a, option_b, option_c, option_d, correct_option, created_at"
        )
        .eq("quest_id", questId)
        .order("created_at", {
          ascending: true,
        });

      if (questionsError) {
        console.error(
          "Admin quiz questions load error:",
          questionsError
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Failed to load quiz questions.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          quest,
          questions: questions || [],
        },
        { status: 200 }
      );
    }

    const {
      data: quests,
      error,
    } = await supabaseAdmin
      .from("quests")
      .select(questSelect)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error(
        "Admin quest list error:",
        error
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to load quests.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        quests: quests || [],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Admin quest GET error:",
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

/* =========================================================
   POST - CREATE QUEST
========================================================= */

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const walletAddress =
      getWalletAddress(body);

    if (!walletAddress) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Admin wallet address is required.",
        },
        { status: 400 }
      );
    }

    if (!isAdminWallet(walletAddress)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 403 }
      );
    }

    const title = getString(
      body,
      "title"
    );

    const description = getString(
      body,
      "description"
    );

    const category = getString(
      body,
      "category"
    );

    const difficulty = getString(
      body,
      "difficulty"
    );

    const verificationType =
      getString(
        body,
        "verification_type"
      );

    const questType = getString(
      body,
      "quest_type"
    );

    const xpReward = getNumber(
      body,
      "xp_reward"
    );

    const isActive = getBoolean(
      body,
      "is_active",
      false
    );

    const availableFrom =
      getNullableString(
        body,
        "available_from"
      );

    const availableUntil =
      getNullableString(
        body,
        "available_until"
      );

    const nftTokenId =
      getNullableString(
        body,
        "nft_token_id"
      );

      const projectName =
        getNullableString(body, "project_name");

      const projectLogoUrl =
        getNullableString(body, "project_logo_url");

      const projectBannerUrl =
        getNullableString(body, "project_banner_url");

      const projectBackgroundUrl =
        getNullableString(body, "project_background_url");

      const projectAccentColor =
        getNullableString(body, "project_accent_color") ||
        "#63a8ff";

      const projectGalleryUrls =
        getStringArray(body, "project_gallery_urls");

    /* -------------------------------------------------------
       Basic validation
    ------------------------------------------------------- */

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Quest title is required.",
        },
        { status: 400 }
      );
    }

    if (!description) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Quest description is required.",
        },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Quest category is required.",
        },
        { status: 400 }
      );
    }

    if (!difficulty) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Quest difficulty is required.",
        },
        { status: 400 }
      );
    }

    if (
      xpReward === null ||
      xpReward <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "XP reward must be greater than 0.",
        },
        { status: 400 }
      );
    }

    if (!verificationType) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Verification type is required.",
        },
        { status: 400 }
      );
    }

    if (!questType) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Quest type is required.",
        },
        { status: 400 }
      );
    }

    if (
      !allowedVerificationTypes.includes(
        verificationType
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid verification type.",
        },
        { status: 400 }
      );
    }

    if (
      !allowedQuestTypes.includes(
        questType
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid quest type.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       NFT validation
    ------------------------------------------------------- */

    const nftValidationError =
      validateNftTokenId(
        nftTokenId,
        verificationType
      );

    if (nftValidationError) {
      return NextResponse.json(
        {
          success: false,
          message: nftValidationError,
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       Date validation
    ------------------------------------------------------- */

    const dateError =
      validateAvailabilityDates(
        availableFrom,
        availableUntil
      );

    if (dateError) {
      return NextResponse.json(
        {
          success: false,
          message: dateError,
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       Quiz validation
    ------------------------------------------------------- */

    const quizValidation =
      validateQuizQuestions(
        body,
        verificationType
      );

    if (!quizValidation.valid) {
      return NextResponse.json(
        {
          success: false,
          message:
            quizValidation.message ||
            "Invalid quiz questions.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       Create quest
    ------------------------------------------------------- */

    const {
      data: quest,
      error,
    } = await supabaseAdmin
      .from("quests")
      .insert({
        title,
        description,
        category,
        difficulty,
        xp_reward: Math.floor(
          xpReward
        ),
        verification_type:
          verificationType,

        /*
         * Only NFT quests store an NFT token ID.
         */
        nft_token_id:
          verificationType === "nft"
            ? nftTokenId
            : null,

        is_active: isActive,
        quest_type: questType,
        available_from:
          availableFrom,
        available_until:
          availableUntil,
          project_name: projectName,
          project_logo_url: projectLogoUrl,
          project_banner_url: projectBannerUrl,
          project_background_url: projectBackgroundUrl,
          project_accent_color: projectAccentColor,
          project_gallery_urls: projectGalleryUrls,
      })
      .select(questSelect)
      .single();

    if (error) {
      console.error(
        "Admin quest creation error:",
        error
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to create quest.",
        },
        { status: 500 }
      );
    }

    /* -------------------------------------------------------
       Save quiz questions
    ------------------------------------------------------- */

    if (
      verificationType === "quiz" &&
      quizValidation.questions
    ) {
      const quizSaveResult =
        await saveQuizQuestions(
          quest.id,
          quizValidation.questions
        );

      if (!quizSaveResult.success) {
        await supabaseAdmin
          .from("quests")
          .delete()
          .eq("id", quest.id);

        return NextResponse.json(
          {
            success: false,
            message:
              quizSaveResult.message ||
              "Failed to save quiz questions.",
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Quest created successfully.",
        quest,
        quizQuestions:
          quizValidation.questions || [],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Admin quest API error:",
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

/* =========================================================
   PATCH - UPDATE QUEST
========================================================= */

export async function PATCH(request: Request) {
  try {
    const body = await request.json();

    const walletAddress =
      getWalletAddress(body);

    if (!walletAddress) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Admin wallet address is required.",
        },
        { status: 400 }
      );
    }

    if (!isAdminWallet(walletAddress)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 403 }
      );
    }

    const questId =
      getString(
        body,
        "questId"
      );

    if (!questId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Quest ID is required.",
        },
        { status: 400 }
      );
    }

    const {
      data: existingQuest,
      error: fetchError,
    } = await supabaseAdmin
      .from("quests")
      .select(questSelect)
      .eq("id", questId)
      .maybeSingle();

    if (fetchError) {
      console.error(
        "Admin quest fetch error:",
        fetchError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to find quest.",
        },
        { status: 500 }
      );
    }

    if (!existingQuest) {
      return NextResponse.json(
        {
          success: false,
          message: "Quest not found.",
        },
        { status: 404 }
      );
    }

    const updates: Record<
    string,
    string | number | boolean | null | string[]
  > = {};

        /* -------------------------------------------------------
        PROJECT BRANDING
      ------------------------------------------------------- */

      if (hasField(body, "project_name")) {
        updates.project_name =
          getNullableString(body, "project_name");
      }

      if (hasField(body, "project_logo_url")) {
        updates.project_logo_url =
          getNullableString(body, "project_logo_url");
      }

      if (hasField(body, "project_banner_url")) {
        updates.project_banner_url =
          getNullableString(body, "project_banner_url");
      }

      if (hasField(body, "project_background_url")) {
        updates.project_background_url =
          getNullableString(body, "project_background_url");
      }

      if (hasField(body, "project_accent_color")) {
        updates.project_accent_color =
          getNullableString(body, "project_accent_color") ||
          "#63a8ff";
      }

      if (hasField(body, "project_gallery_urls")) {
        updates.project_gallery_urls =
          getStringArray(body, "project_gallery_urls");
      }

    /* -------------------------------------------------------
       Normal quest fields
    ------------------------------------------------------- */

    if (hasField(body, "title")) {
      const title = getString(
        body,
        "title"
      );

      if (!title) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Quest title cannot be empty.",
          },
          { status: 400 }
        );
      }

      updates.title = title;
    }

    if (
      hasField(
        body,
        "description"
      )
    ) {
      const description =
        getString(
          body,
          "description"
        );

      if (!description) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Quest description cannot be empty.",
          },
          { status: 400 }
        );
      }

      updates.description =
        description;
    }

    if (
      hasField(
        body,
        "category"
      )
    ) {
      const category =
        getString(
          body,
          "category"
        );

      if (!category) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Quest category cannot be empty.",
          },
          { status: 400 }
        );
      }

      updates.category =
        category;
    }

    if (
      hasField(
        body,
        "difficulty"
      )
    ) {
      const difficulty =
        getString(
          body,
          "difficulty"
        );

      if (!difficulty) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Quest difficulty cannot be empty.",
          },
          { status: 400 }
        );
      }

      updates.difficulty =
        difficulty;
    }

    /* -------------------------------------------------------
       Verification type
    ------------------------------------------------------- */

    if (
      hasField(
        body,
        "verification_type"
      )
    ) {
      const verificationType =
        getString(
          body,
          "verification_type"
        );

      if (
        !allowedVerificationTypes.includes(
          verificationType
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid verification type.",
          },
          { status: 400 }
        );
      }

      updates.verification_type =
        verificationType;
    }

    /* -------------------------------------------------------
       Quest type
    ------------------------------------------------------- */

    if (
      hasField(
        body,
        "quest_type"
      )
    ) {
      const questType =
        getString(
          body,
          "quest_type"
        );

      if (
        !allowedQuestTypes.includes(
          questType
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid quest type.",
          },
          { status: 400 }
        );
      }

      updates.quest_type =
        questType;
    }

    /* -------------------------------------------------------
       XP
    ------------------------------------------------------- */

    if (
      hasField(
        body,
        "xp_reward"
      )
    ) {
      const xpReward =
        getNumber(
          body,
          "xp_reward"
        );

      if (
        xpReward === null ||
        xpReward <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "XP reward must be greater than 0.",
          },
          { status: 400 }
        );
      }

      updates.xp_reward =
        Math.floor(
          xpReward
        );
    }

    /* -------------------------------------------------------
       Active status
    ------------------------------------------------------- */

    if (
      hasField(
        body,
        "is_active"
      )
    ) {
      updates.is_active =
        getBoolean(
          body,
          "is_active",
          existingQuest.is_active
        );
    }

    /* -------------------------------------------------------
       Availability
    ------------------------------------------------------- */

    if (
      hasField(
        body,
        "available_from"
      )
    ) {
      updates.available_from =
        getNullableString(
          body,
          "available_from"
        );
    }

    if (
      hasField(
        body,
        "available_until"
      )
    ) {
      updates.available_until =
        getNullableString(
          body,
          "available_until"
        );
    }

    const finalAvailableFrom =
      hasField(
        body,
        "available_from"
      )
        ? getNullableString(
            body,
            "available_from"
          )
        : existingQuest.available_from;

    const finalAvailableUntil =
      hasField(
        body,
        "available_until"
      )
        ? getNullableString(
            body,
            "available_until"
          )
        : existingQuest.available_until;

    const dateError =
      validateAvailabilityDates(
        finalAvailableFrom,
        finalAvailableUntil
      );

    if (dateError) {
      return NextResponse.json(
        {
          success: false,
          message: dateError,
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       Final verification type
    ------------------------------------------------------- */

    const finalVerificationType =
      hasField(
        body,
        "verification_type"
      )
        ? getString(
            body,
            "verification_type"
          )
        : existingQuest.verification_type;

    /* -------------------------------------------------------
       NFT TOKEN ID
    ------------------------------------------------------- */

    const hasNftTokenField =
      hasField(
        body,
        "nft_token_id"
      );

    const finalNftTokenId =
      hasNftTokenField
        ? getNullableString(
            body,
            "nft_token_id"
          )
        : existingQuest.nft_token_id;

    /*
     * Validate the final NFT configuration.
     */
    const nftValidationError =
      validateNftTokenId(
        finalNftTokenId,
        finalVerificationType
      );

    if (nftValidationError) {
      return NextResponse.json(
        {
          success: false,
          message: nftValidationError,
        },
        { status: 400 }
      );
    }

    /*
     * If quest is NFT type, save the token ID.
     *
     * If quest is NOT NFT type, clear the old
     * NFT token ID automatically.
     */
    updates.nft_token_id =
      finalVerificationType === "nft"
        ? finalNftTokenId
        : null;

    /* -------------------------------------------------------
       Quiz questions
    ------------------------------------------------------- */

    const hasQuizQuestions =
      hasField(
        body,
        "quiz_questions"
      );

    let quizValidation: {
      valid: boolean;
      message?: string;
      questions?: QuizQuestionInput[];
    } = {
      valid: true,
      questions: [],
    };

    if (hasQuizQuestions) {
      quizValidation =
        validateQuizQuestions(
          body,
          finalVerificationType
        );

      if (!quizValidation.valid) {
        return NextResponse.json(
          {
            success: false,
            message:
              quizValidation.message ||
              "Invalid quiz questions.",
          },
          { status: 400 }
        );
      }
    }

    /*
     * If changing to quiz, questions are required.
     */
    if (
      finalVerificationType === "quiz" &&
      hasQuizQuestions &&
      (!quizValidation.questions ||
        quizValidation.questions.length === 0)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A quiz quest must have at least one question.",
        },
        { status: 400 }
      );
    }

    const hasQuestChanges =
      Object.keys(updates).length > 0;

    if (
      !hasQuestChanges &&
      !hasQuizQuestions
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No quest changes were provided.",
        },
        { status: 400 }
      );
    }

    /* -------------------------------------------------------
       Update main quest
    ------------------------------------------------------- */

    let updatedQuest =
      existingQuest;

    if (hasQuestChanges) {
      const {
        data,
        error: updateError,
      } = await supabaseAdmin
        .from("quests")
        .update(updates)
        .eq("id", questId)
        .select(questSelect)
        .single();

      if (updateError) {
        console.error(
          "Admin quest update error:",
          updateError
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Failed to update quest.",
          },
          { status: 500 }
        );
      }

      updatedQuest = data;
    }

    /* -------------------------------------------------------
       Save quiz questions
    ------------------------------------------------------- */

    if (
      hasQuizQuestions &&
      finalVerificationType === "quiz" &&
      quizValidation.questions
    ) {
      const quizSaveResult =
        await saveQuizQuestions(
          questId,
          quizValidation.questions
        );

      if (!quizSaveResult.success) {
        return NextResponse.json(
          {
            success: false,
            message:
              quizSaveResult.message ||
              "Failed to save quiz questions.",
          },
          { status: 500 }
        );
      }
    }

    /* -------------------------------------------------------
       Remove old quiz questions when changing
       away from quiz.
    ------------------------------------------------------- */

    if (
      hasField(
        body,
        "verification_type"
      ) &&
      finalVerificationType !== "quiz" &&
      existingQuest.verification_type ===
        "quiz"
    ) {
      const {
        error: deleteQuestionsError,
      } = await supabaseAdmin
        .from("quest_questions")
        .delete()
        .eq("quest_id", questId);

      if (deleteQuestionsError) {
        console.error(
          "Old quiz questions cleanup error:",
          deleteQuestionsError
        );

        return NextResponse.json(
          {
            success: false,
            message:
              "Quest updated, but old quiz questions could not be removed.",
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Quest updated successfully.",
        quest: updatedQuest,
        quizQuestions:
          quizValidation.questions || [],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Admin quest PATCH error:",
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

/* =========================================================
   DELETE - DELETE QUEST
========================================================= */

export async function DELETE(
  request: Request
) {
  try {
    const body = await request.json();

    const walletAddress =
      getWalletAddress(body);

    if (!walletAddress) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Admin wallet address is required.",
        },
        { status: 400 }
      );
    }

    if (!isAdminWallet(walletAddress)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 403 }
      );
    }

    const questId =
      getString(
        body,
        "questId"
      );

    if (!questId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Quest ID is required.",
        },
        { status: 400 }
      );
    }

    const {
      data: existingQuest,
      error: fetchError,
    } = await supabaseAdmin
      .from("quests")
      .select("id, title")
      .eq("id", questId)
      .maybeSingle();

    if (fetchError) {
      console.error(
        "Admin quest delete lookup error:",
        fetchError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to find quest.",
        },
        { status: 500 }
      );
    }

    if (!existingQuest) {
      return NextResponse.json(
        {
          success: false,
          message: "Quest not found.",
        },
        { status: 404 }
      );
    }

    /*
     * Delete quiz questions first.
     */
    const {
      error: questionsDeleteError,
    } = await supabaseAdmin
      .from("quest_questions")
      .delete()
      .eq("quest_id", questId);

    if (questionsDeleteError) {
      console.error(
        "Admin quiz questions deletion error:",
        questionsDeleteError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to delete quest questions.",
        },
        { status: 500 }
      );
    }

    const {
      error: deleteError,
    } = await supabaseAdmin
      .from("quests")
      .delete()
      .eq("id", questId);

    if (deleteError) {
      console.error(
        "Admin quest deletion error:",
        deleteError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to delete quest. It may be referenced by existing quest data.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Quest deleted successfully.",
        questId,
        title: existingQuest.title,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Admin quest DELETE error:",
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