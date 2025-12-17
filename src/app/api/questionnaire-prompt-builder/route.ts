import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db, schema } from "@/lib/db";

export const runtime = "nodejs";

// This is used by the agent (no auth).
export async function GET() {
  const [promptObj] = await db
    .select()
    .from(schema.prompts)
    .orderBy(desc(schema.prompts.updatedAt))
    .limit(1);

  const prompt = promptObj?.content || "";
  const title = promptObj?.title || "";

  console.log("\n----\nAgent accessing prompt\n", prompt, "\n----\n");

  return NextResponse.json({ prompt, title });
}

// This is used to add a questionnaire
export async function POST(request: Request) {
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
    .insert(schema.prompts)
    .values({
      title,
      content,
      userId: session.user.id,
      updatedAt: Date.now(),
      jwtlink: "",
      response: "",
    })
    .returning();

  return NextResponse.json({ prompt }, { status: 201 });
}
