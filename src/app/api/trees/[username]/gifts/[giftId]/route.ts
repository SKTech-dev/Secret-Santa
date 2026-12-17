import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import {
  getSessionUsername,
  isValidUuid,
  normalizeUsernameParam,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const updateGiftSchema = z.object({
  isOpened: z.boolean().optional(),
  guessedSender: z
    .string()
    .trim()
    .max(60, "Name must be 60 characters or fewer.")
    .nullable()
    .optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ username: string; giftId: string }> }
) {
  try {
    const { username: rawUsername, giftId } = await context.params;
    const username = normalizeUsernameParam(rawUsername);
    if (!username || !isValidUuid(giftId)) {
      return NextResponse.json({ error: "Gift not found." }, { status: 404 });
    }

    const sessionUser = await getSessionUsername();
    if (!sessionUser || sessionUser !== username) {
      return NextResponse.json(
        { error: "Unauthorized. Unlock your inbox first." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = updateGiftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
        { status: 400 }
      );
    }

    const [tree] = await db
      .select({ id: trees.id })
      .from(trees)
      .where(eq(trees.username, username))
      .limit(1);

    if (!tree) {
      return NextResponse.json({ error: "Tree not found." }, { status: 404 });
    }

    const updates: { isOpened?: boolean; guessedSender?: string | null } = {};
    if (typeof parsed.data.isOpened === "boolean") {
      updates.isOpened = parsed.data.isOpened;
    }
    if (parsed.data.guessedSender !== undefined) {
      const cleaned = parsed.data.guessedSender?.trim();
      updates.guessedSender = cleaned ? cleaned : null;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(gifts)
      .set(updates)
      .where(and(eq(gifts.id, giftId), eq(gifts.treeId, tree.id)))
      .returning({
        id: gifts.id,
        giftType: gifts.giftType,
        message: gifts.message,
        clue: gifts.clue,
        guessedSender: gifts.guessedSender,
        isOpened: gifts.isOpened,
        posX: gifts.posX,
        posY: gifts.posY,
        createdAt: gifts.createdAt,
      });

    if (!updated) {
      return NextResponse.json({ error: "Gift not found." }, { status: 404 });
    }

    return NextResponse.json({
      id: updated.id,
      giftType: updated.giftType,
      message: updated.message,
      clue: updated.clue,
      guessedSender: updated.guessedSender,
      isOpened: updated.isOpened,
      posX: updated.posX,
      posY: updated.posY,
      createdAt: updated.createdAt.toISOString(),
    });
  } catch (err) {
    console.error("PATCH /api/trees/[username]/gifts/[giftId] error:", err);
    return NextResponse.json(
      { error: "Could not update gift." },
      { status: 500 }
    );
  }
}
