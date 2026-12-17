import { NextResponse } from "next/server";
import { clearOwnerSessionCookie, getSessionUsername } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const username = await getSessionUsername();
  return NextResponse.json({ username });
}

export async function DELETE() {
  await clearOwnerSessionCookie();
  return NextResponse.json({ ok: true });
}
