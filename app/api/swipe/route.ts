import { NextRequest, NextResponse } from "next/server";
import { recordSwipe } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { profileId, direction } = body as {
      profileId?: string;
      direction?: "like" | "pass";
    };

    if (!profileId || (direction !== "like" && direction !== "pass")) {
      return NextResponse.json(
        { error: "profileId and direction ('like' | 'pass') are required" },
        { status: 400 }
      );
    }

    const result = recordSwipe(profileId, direction);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to record swipe";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
