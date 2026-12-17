import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import { normalizeUsernameParam } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ username: string }> }
) {
  try {
    await ensureDemoSeeded();
    const { username: rawUsername } = await context.params;
    const username = normalizeUsernameParam(rawUsername);
    if (!username) {
      return NextResponse.json({ error: "Tree not found." }, { status: 404 });
    }

    const [tree] = await db
      .select({
        id: trees.id,
        username: trees.username,
        displayName: trees.displayName,
        isDemo: trees.isDemo,
        createdAt: trees.createdAt,
      })
      .from(trees)
      .where(eq(trees.username, username))
      .limit(1);

    if (!tree) {
      return NextResponse.json({ error: "Tree not found." }, { status: 404 });
    }

    // Explicitly project ONLY public metadata — NEVER expose message, clue, or guessedSender
    const publicGifts = await db
      .select({
        id: gifts.id,
        giftType: gifts.giftType,
        isOpened: gifts.isOpened,
        posX: gifts.posX,
        posY: gifts.posY,
        createdAt: gifts.createdAt,
      })
      .from(gifts)
      .where(eq(gifts.treeId, tree.id))
      .orderBy(asc(gifts.createdAt));

    return NextResponse.json({
      tree: {
        id: tree.id,
        username: tree.username,
        displayName: tree.displayName,
        isDemo: tree.isDemo,
        createdAt: tree.createdAt.toISOString(),
        giftCount: publicGifts.length,
      },
      gifts: publicGifts.map((g) => ({
        id: g.id,
        giftType: g.giftType,
        isOpened: g.isOpened,
        posX: g.posX,
        posY: g.posY,
        createdAt: g.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/trees/[username] error:", err);
    return NextResponse.json(
      { error: "Could not load this Christmas tree." },
      { status: 500 }
    );
  }
}
