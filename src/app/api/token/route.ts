export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";

// This is used to get a likekit token.
export async function POST(req: Request) {
  const { room, identity, name } = await req.json();

  const at = new AccessToken(
    process.env.LIVEKIT_API_KEY!,
    process.env.LIVEKIT_API_SECRET!,
    { identity, name }
  );

  at.addGrant({
    room,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
  });

  return NextResponse.json({ token: await at.toJwt() });
}
