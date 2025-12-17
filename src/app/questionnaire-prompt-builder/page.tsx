// This is the prompts page. Here you can create, read, edit prompts.

import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { db, schema } from "@/lib/db";
import { desc, eq } from "drizzle-orm";
import { type Prompt } from "@/lib/schema";

export const runtime = "nodejs";

const CreateNewCard = React.memo(function CreateNewBtn() {
  return (
    <Card className="border-dashed border-slate-200 bg-slate-50">
      <CardContent className="flex flex-col items-center gap-3 py-8 text-center text-slate-700">
        <p className="text-sm">
          No prompts yet. Create one to guide your AI-led interview.
        </p>
        <Button
          asChild
          variant="outline"
          className="gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
        >
          <Link href="/questionnaire-prompt-builder/create">
            <Plus className="h-4 w-4" />
            Create prompt
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
});

const PromptCard = React.memo(function PromptCard({
  prompt,
}: {
  prompt: Prompt;
}) {
  const contentPreview = React.useMemo(() => {
    const words = (prompt.content ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 100);
    return words.join(" ") + (words.length === 100 ? "…" : "");
  }, [prompt.content]);

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardContent className="flex flex-col gap-3 py-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-900">
            {prompt.title}
          </h3>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
          >
            <Link href={`/questionnaire-prompt-builder/edit/${prompt.id}`}>
              Edit
            </Link>
          </Button>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          {contentPreview}
        </p>
      </CardContent>
    </Card>
  );
});

const PromptList = React.memo(function PromptList({
  prompts,
}: {
  prompts: Array<Prompt>;
}) {
  const isEmpty = prompts.length === 0;
  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10">
        <header>
          <h2 className="text-4xl">Welcome 👋</h2>
          <div className="flex items-center justify-between mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
              Prompts
            </p>
            <Button
              asChild
              variant="outline"
              className="gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            >
              <Link href="/questionnaire-prompt-builder/create">
                <Plus className="h-4 w-4" />
                Create prompt
              </Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-slate-600 italic">
            Note - Your most recently updated prompt will be used by the call
            agent (and is publicly accessible)
          </p>
        </header>
        {isEmpty ? (
          <CreateNewCard />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {prompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
});

export default async function PromptsPage() {
  const session = await auth();
  console.log("here", session);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const prompts = await db
    .select()
    .from(schema.prompts)
    .where(eq(schema.prompts.userId, session.user.id))
    .orderBy(desc(schema.prompts.updatedAt));

  return <PromptList prompts={prompts} />;
}
