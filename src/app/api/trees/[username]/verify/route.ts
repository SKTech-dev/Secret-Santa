import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { trees } from "@/db/schema";
import { ensureDemoSeeded } from "@/db/seed-data";
import {
  normalizeUsernameParam,
  setOwnerSessionCookie,
  verifyPin,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  pin: z.string().trim().regex(/^\d{4}$/).optional(),
  demo: z.boolean().optional(),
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
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid 4-digit PIN." },
        { status: 400 }
      );
    }

    const [tree] = await db
      .select({
        id: trees.id,
        username: trees.username,
        pinHash: trees.pinHash,
        isDemo: trees.isDemo,
      })
      .from(trees)
      .where(eq(trees.username, username))
      .limit(1);

    if (!tree) {
      return NextResponse.json({ error: "Tree not found." }, { status: 404 });
    }

    const { pin, demo } = parsed.data;
    let authorized = false;

    if (demo === true) {
      // Demo quick-unlock is strictly restricted to pre-seeded demo trees
      if (!tree.isDemo) {
        return NextResponse.json(
          { error: "Demo unlock is only available on demo trees. Enter your 4-digit PIN." },
          { status: 403 }
        );
      }
      authorized = true;
    } else if (pin) {
      authorized = verifyPin(pin, tree.pinHash);
    } else {
      return NextResponse.json(
        { error: "Please enter your 4-digit PIN." },
        { status: 400 }
      );
    }

    if (!authorized) {
      return NextResponse.json(
        { error: "Incorrect 4-digit PIN. Please try again." },
        { status: 401 }
      );
    }

    await setOwnerSessionCookie(tree.username, req);
    return NextResponse.json({ ok: true, username: tree.username });
  } catch (err) {
    console.error("POST /api/trees/[username]/verify error:", err);
    return NextResponse.json(
      { error: "Could not verify PIN." },
      { status: 500 }
    );
  }
}
