import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { NewPromptForm } from "@/components/prompts/new-prompt-form";
import { db, schema } from "@/lib/db";
import { and, eq } from "drizzle-orm";

export const runtime = "nodejs";

export default async function EditPromptPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const id = params.id;

  const prompt = await db.query.prompts.findFirst({
    where: and(
      eq(schema.prompts.id, id),
      eq(schema.prompts.userId, session.user.id)
    ),
  });

  if (!prompt) {
    redirect("/questionnaire-prompt-builder");
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <header className="mb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
            Edit prompt
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">
            Update prompt
          </h1>
        </header>

        <NewPromptForm
          id={prompt.id}
          title={prompt.title}
          content={prompt.content}
        />
      </div>
    </main>
  );
}
