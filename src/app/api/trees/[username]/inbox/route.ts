import { NextResponse } from "next/server";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import { getSessionUsername, normalizeUsernameParam } from "@/lib/security";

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

    const sessionUser = await getSessionUsername();
    if (sessionUser !== tree.username) {
      const [countRow] = await db
        .select({ value: count() })
        .from(gifts)
        .where(eq(gifts.treeId, tree.id));

      return NextResponse.json(
        {
          error: "PIN required to unlock this inbox.",
          tree: {
            id: tree.id,
            username: tree.username,
            displayName: tree.displayName,
            isDemo: tree.isDemo,
            createdAt: tree.createdAt.toISOString(),
            giftCount: Number(countRow?.value ?? 0),
          },
        },
        { status: 401 }
      );
    }

    const ownerGifts = await db
      .select({
        id: gifts.id,
        giftType: gifts.giftType,
        message: gifts.message,
        clue: gifts.clue,
        guessedSender: gifts.guessedSender,
        isOpened: gifts.isOpened,
        posX: gifts.posX,
        posY: gifts.posY,
        createdAt: gifts.createdAt,
      })
      .from(gifts)
      .where(eq(gifts.treeId, tree.id))
      .orderBy(desc(gifts.createdAt));

    return NextResponse.json({
      tree: {
        id: tree.id,
        username: tree.username,
        displayName: tree.displayName,
        isDemo: tree.isDemo,
        createdAt: tree.createdAt.toISOString(),
        giftCount: ownerGifts.length,
      },
      gifts: ownerGifts.map((g) => ({
        id: g.id,
        giftType: g.giftType,
        message: g.message,
        clue: g.clue,
        guessedSender: g.guessedSender,
        isOpened: g.isOpened,
        posX: g.posX,
        posY: g.posY,
        createdAt: g.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/trees/[username]/inbox error:", err);
    return NextResponse.json(
      { error: "Could not load your inbox." },
      { status: 500 }
    );
  }
}
