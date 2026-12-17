import { count } from "drizzle-orm";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import { BASE_COMMUNITY_COUNT } from "@/lib/constants";
import { LandingClient } from "@/components/landing-client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialDisplayCount = BASE_COMMUNITY_COUNT + 11;
  try {
    await ensureDemoSeeded();
    const [[treeRow], [giftRow]] = await Promise.all([
      db.select({ value: count() }).from(trees),
      db.select({ value: count() }).from(gifts),
    ]);
    initialDisplayCount =
      BASE_COMMUNITY_COUNT +
      Number(treeRow?.value ?? 0) +
      Number(giftRow?.value ?? 0);
  } catch {
    // Fallback gracefully if DB isn't booted yet during first render
  }

  return <LandingClient initialDisplayCount={initialDisplayCount} />;
}
