import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import { GIFT_OPTION_MAP, type GiftType } from "@/lib/constants";
import { normalizeUsernameParam } from "@/lib/security";
import { PublicTreeClient } from "@/components/public-tree-client";

export const dynamic = "force-dynamic";

async function loadPublicTree(rawUsername: string) {
  await ensureDemoSeeded();
  const username = normalizeUsernameParam(rawUsername);
  if (!username) return null;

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

  if (!tree) return null;

  // Strictly project public metadata only — never expose secret messages or clues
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

  return {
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
      giftType: (g.giftType in GIFT_OPTION_MAP ? g.giftType : "gift") as GiftType,
      isOpened: g.isOpened,
      posX: g.posX,
      posY: g.posY,
      createdAt: g.createdAt.toISOString(),
    })),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const data = await loadPublicTree(username);
  if (!data) {
    return { title: "Tree Not Found" };
  }
  const title = `${data.tree.displayName}'s Christmas Tree — Be My Secret Santa!`;
  const description = `Be ${data.tree.displayName}'s Secret Santa! Leave an anonymous Christmas gift and wish before Dec 24 at 11:59 PM.`;

  // Build absolute og:image URL from the live request host so WhatsApp always
  // fetches the right domain (Netlify preview, staging, or sktech.lk).
  const reqHeaders = await headers();
  const host =
    reqHeaders.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    reqHeaders.get("host")?.trim();
  const proto =
    reqHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const liveOrigin = host
    ? `${proto}://${host}`
    : (
        process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
        process.env.URL?.trim() ||
        "https://sktech.lk"
      ).replace(/\/+$/, "");
  const ogImageUrl = `${liveOrigin}/santa/${encodeURIComponent(data.tree.username)}/opengraph-image`;

  return {
    title: `${data.tree.displayName}'s Christmas Tree`,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "Secret Santa by S.K.Tech",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function PublicTreePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const data = await loadPublicTree(username);

  if (!data) {
    notFound();
  }

  return <PublicTreeClient initialData={data} />;
}
