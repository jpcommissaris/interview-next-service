// Boilerplate settings page - used to allow logout.
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { SignOutButton } from "@/components/sign-out-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const runtime = "nodejs";

export default async function SettingsPage() {
  const session = await auth();

  if (!session?.user?.username) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Settings</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Username</p>
              <p className="text-base font-medium text-slate-900">
                {session.user.username}
              </p>
            </div>
            <SignOutButton />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
