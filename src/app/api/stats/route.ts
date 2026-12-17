import { NextResponse } from "next/server";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { gifts, trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import { BASE_COMMUNITY_COUNT } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDemoSeeded();
    const [[treeRow], [giftRow]] = await Promise.all([
      db.select({ value: count() }).from(trees),
      db.select({ value: count() }).from(gifts),
    ]);
    const treeCount = Number(treeRow?.value ?? 0);
    const giftCount = Number(giftRow?.value ?? 0);
    return NextResponse.json({
      treeCount,
      giftCount,
      displayCount: BASE_COMMUNITY_COUNT + treeCount + giftCount,
    });
  } catch (err) {
    console.error("GET /api/stats error:", err);
    return NextResponse.json(
      { treeCount: 0, giftCount: 0, displayCount: BASE_COMMUNITY_COUNT },
      { status: 200 }
    );
  }
}
