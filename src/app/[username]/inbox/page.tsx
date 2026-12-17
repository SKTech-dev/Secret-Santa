import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import { GIFT_OPTION_MAP, type GiftType } from "@/lib/constants";
import { getSessionUsername, normalizeUsernameParam } from "@/lib/security";
import type { Gift, TreeSummary } from "@/lib/storage";
import { InboxClient } from "@/components/inbox-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Inbox",
  description: "Share your Secret Santa tree & unwrap anonymous gifts.",
};

export default async function OwnerInboxPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await ensureDemoSeeded();
  const { username: rawUsername } = await params;
  const sp = await searchParams;
  const username = normalizeUsernameParam(rawUsername);

  if (!username) {
    notFound();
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
    notFound();
  }

  const sessionUser = await getSessionUsername();
  const isAuthorized = sessionUser === tree.username;

  let initialGifts: Gift[] | null = null;
  let giftCount = 0;

  if (isAuthorized) {
    const rows = await db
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

    giftCount = rows.length;
    initialGifts = rows.map((g) => ({
      id: g.id,
      giftType: (g.giftType in GIFT_OPTION_MAP ? g.giftType : "gift") as GiftType,
      message: g.message,
      clue: g.clue,
      guessedSender: g.guessedSender,
      isOpened: g.isOpened,
      posX: g.posX,
      posY: g.posY,
      createdAt: g.createdAt.toISOString(),
    }));
  } else {
    const [countRow] = await db
      .select({ value: count() })
      .from(gifts)
      .where(eq(gifts.treeId, tree.id));
    giftCount = Number(countRow?.value ?? 0);
  }

  const initialTree: TreeSummary = {
    id: tree.id,
    username: tree.username,
    displayName: tree.displayName,
    isDemo: tree.isDemo,
    createdAt: tree.createdAt.toISOString(),
    giftCount,
  };

  return (
    <InboxClient
      username={tree.username}
      initialTree={initialTree}
      initialGifts={initialGifts}
      justCreated={sp.created === "1"}
    />
  );
}
