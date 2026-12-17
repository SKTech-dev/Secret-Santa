import { NextResponse } from "next/server";
import { count, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import { GIFT_TYPES, getSlotForIndex } from "@/lib/constants";
import { normalizeUsernameParam } from "@/lib/security";

export const dynamic = "force-dynamic";

const sendGiftSchema = z.object({
  giftType: z.enum(GIFT_TYPES),
  message: z
    .string()
    .trim()
    .min(2, "Write a short secret message or Christmas wish.")
    .max(320, "Message must be 320 characters or fewer."),
  clue: z
    .string()
    .trim()
    .max(120, "Clue must be 120 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ username: string }> }
) {
  try {
    await ensureDemoSeeded();
    const { username: rawUsername } = await context.params;
    const username = normalizeUsernameParam(rawUsername);
    if (!username) {
      return NextResponse.json({ error: "Tree not found." }, { status: 404 });
    }

    const body = await req.json().catch(() => null);
    const parsed = sendGiftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid gift details." },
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

    const [existingCountRow] = await db
      .select({ value: count() })
      .from(gifts)
      .where(eq(gifts.treeId, tree.id));

    const slot = getSlotForIndex(Number(existingCountRow?.value ?? 0));
    const cleanClue = parsed.data.clue?.trim() ? parsed.data.clue.trim() : null;

    const [created] = await db
      .insert(gifts)
      .values({
        treeId: tree.id,
        giftType: parsed.data.giftType,
        message: parsed.data.message,
        clue: cleanClue,
        isOpened: false,
        posX: slot.x,
        posY: slot.y,
      })
      .returning({
        id: gifts.id,
        giftType: gifts.giftType,
        isOpened: gifts.isOpened,
        posX: gifts.posX,
        posY: gifts.posY,
        createdAt: gifts.createdAt,
      });

    if (!created) {
      return NextResponse.json(
        { error: "Failed to save your gift." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        id: created.id,
        giftType: created.giftType,
        isOpened: created.isOpened,
        posX: created.posX,
        posY: created.posY,
        createdAt: created.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/trees/[username]/gifts error:", err);
    return NextResponse.json(
      { error: "Could not send your secret gift." },
      { status: 500 }
    );
  }
}
