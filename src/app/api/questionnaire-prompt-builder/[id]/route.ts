import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db, schema } from "@/lib/db";

export const runtime = "nodejs";

// This is used to update a questionnaire
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const title = (body?.title ?? "").trim();
  const content = (body?.content ?? "").trim();

  if (!title || !content) {
    return NextResponse.json(
      { error: "Title and content are required" },
      { status: 400 }
    );
  }

  const [prompt] = await db
    .update(schema.prompts)
    .set({
      title,
      content,
      updatedAt: Date.now(),
    })
    .where(
      and(
        eq(schema.prompts.id, params.id),
        eq(schema.prompts.userId, session.user.id)
      )
    )
    .returning();

  if (!prompt) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ prompt });
}
