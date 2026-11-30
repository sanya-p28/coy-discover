import { NextResponse } from "next/server";
import { getMutualMatches } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const matches = getMutualMatches();
    return NextResponse.json({ matches });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load matches";
    return NextResponse.json({ error: message, matches: [] }, { status: 500 });
  }
}
