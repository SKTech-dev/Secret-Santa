import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import {
  hashPin,
  setOwnerSessionCookie,
  slugifyUsername,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const createTreeSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Please enter your name or nickname (at least 2 characters).")
    .max(40, "Name must be 40 characters or fewer."),
  pin: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Please enter a 4-digit numeric PIN."),
});

export async function POST(req: Request) {
  try {
    await ensureDemoSeeded();

    const body = await req.json().catch(() => null);
    const parsed = createTreeSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid tree details.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { displayName, pin } = parsed.data;
    const baseSlug = slugifyUsername(displayName);
    const pinHash = hashPin(pin);

    let finalUsername = baseSlug;
    let suffix = 1;

    while (suffix <= 50) {
      const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
      const existing = await db
        .select({ id: trees.id })
        .from(trees)
        .where(eq(trees.username, candidate))
        .limit(1);

      if (existing.length === 0) {
        finalUsername = candidate;
        break;
      }
      suffix += 1;
    }

    if (suffix > 50) {
      const randomTag = Math.floor(1000 + Math.random() * 9000);
      finalUsername = `${baseSlug.slice(0, 26)}-${randomTag}`;
    }

    const [created] = await db
      .insert(trees)
      .values({
        username: finalUsername,
        displayName,
        pinHash,
        isDemo: false,
      })
      .returning({
        id: trees.id,
        username: trees.username,
        displayName: trees.displayName,
        isDemo: trees.isDemo,
        createdAt: trees.createdAt,
      });

    if (!created) {
      return NextResponse.json(
        { error: "Failed to create your tree. Please try again." },
        { status: 500 }
      );
    }

    await setOwnerSessionCookie(created.username, req);

    return NextResponse.json(
      {
        id: created.id,
        username: created.username,
        displayName: created.displayName,
        isDemo: created.isDemo,
        createdAt: created.createdAt.toISOString(),
        giftCount: 0,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/trees error:", err);
    return NextResponse.json(
      { error: "Something went wrong creating your tree." },
      { status: 500 }
    );
  }
}
