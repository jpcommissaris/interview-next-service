import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { NewPromptForm } from "@/components/prompts/new-prompt-form";

export const runtime = "nodejs";

export default async function CreatePromptPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <header className="mb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
            New prompt
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">
            Create a prompt
          </h1>
        </header>

        <NewPromptForm />
      </div>
    </main>
  );
}
