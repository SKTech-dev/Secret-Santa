import { ImageResponse } from "next/og";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import { normalizeUsernameParam } from "@/lib/security";
import { SecretSantaOgCard } from "@/lib/og-card";

export const runtime = "nodejs";
export const alt = "Be My Secret Santa — Leave an Anonymous Christmas Gift";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function fallbackDisplayName(raw: string): string {
  const clean = decodeURIComponent(raw).replace(/[-_]+/g, " ").trim();
  if (!clean) return "Secret Santa";
  return clean.replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function TreeOpenGraphImage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username: rawUsername } = await params;
  let displayName = fallbackDisplayName(rawUsername);
  let giftCount = 0;

  try {
    await ensureDemoSeeded();
    const username = normalizeUsernameParam(rawUsername);
    if (username) {
      const [tree] = await db
        .select({ id: trees.id, displayName: trees.displayName })
        .from(trees)
        .where(eq(trees.username, username))
        .limit(1);

      if (tree) {
        displayName = tree.displayName;
        const [row] = await db
          .select({ value: count() })
          .from(gifts)
          .where(eq(gifts.treeId, tree.id));
        giftCount = Number(row?.value ?? 0);
      }
    }
  } catch {
    // Gracefully render with fallback display name if DB is unavailable
  }

  const badgeText =
    giftCount > 0
      ? `${giftCount} SECRET ${giftCount === 1 ? "GIFT" : "GIFTS"} WAITING`
      : "CHRISTMAS 2026";

  return new ImageResponse(
    (
      <SecretSantaOgCard
        badgeText={badgeText}
        headline={`${displayName}'s Tree`}
        subtitle={`Drop an anonymous Christmas gift & wish for ${displayName} before Dec 24!`}
        ctaText="Be My Secret Santa"
      />
    ),
    { ...size }
  );
}
