import { NextResponse } from "next/server";
import { getUnswipedFeed } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const feed = getUnswipedFeed();
    return NextResponse.json({ profiles: feed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load feed";
    return NextResponse.json({ error: message, profiles: [] }, { status: 500 });
  }
}
