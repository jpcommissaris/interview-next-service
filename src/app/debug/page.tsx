// This is a simple DB debug page
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db, schema } from "@/lib/db";

export const runtime = "nodejs";

export default async function DebugPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const users = await db.select().from(schema.users);
  const prompts = await db.select().from(schema.prompts);

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-5xl px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Debug</h1>
          <p className="text-sm text-slate-600">
            Raw database dump (users and prompts).
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">Users</h2>
          <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
            {JSON.stringify(users, null, 2)}
          </pre>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">Prompts</h2>
          <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
            {JSON.stringify(prompts, null, 2)}
          </pre>
        </section>
      </div>
    </main>
  );
}
