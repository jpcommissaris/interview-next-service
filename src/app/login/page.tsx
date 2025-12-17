"use client";

import { useCallback, useState } from "react";
import { LogIn } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Simple Login for (no account create) with admin/admin. Uses Next Auth.
export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError(false);
      setIsSubmitting(true);

      try {
        const result = await signIn("credentials", {
          username,
          password,
          redirect: false,
        });

        if (result?.error) {
          throw result.error;
        }

        router.push("/questionnaire-prompt-builder");
      } catch (e) {
        console.error("Login error:", e);
        setError(true);
      } finally {
        setIsSubmitting(false);
      }
    },
    [username, password, router]
  );

  return (
    <main className="flex min-h-screen items-center justify-center px-4 bg-white">
      <Card className="w-full max-w-2xl border-slate-200 bg-white text-slate-900 shadow-lg">
        <CardHeader className="px-8 py-8">
          <CardTitle className="text-3xl text-slate-900">Sign in</CardTitle>
          <p className="text-base text-slate-600 mt-3">
            Use the admin account to access the prompt builder.
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Default credentials: username <strong>admin</strong>, password{" "}
            <strong>admin</strong>.
          </p>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-2 text-base font-medium text-slate-700">
              <span>Username</span>
              <input
                type="text"
                name="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-lg text-slate-900 outline-none ring-emerald-500 transition focus:border-emerald-400 focus:ring-2"
                placeholder="admin"
              />
            </label>

            <label className="flex flex-col gap-2 text-base font-medium text-slate-700">
              <span>Password</span>
              <input
                type="password"
                name="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-lg text-slate-900 outline-none ring-emerald-500 transition focus:border-emerald-400 focus:ring-2"
                placeholder="••••••••"
              />
            </label>

            {error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">
                {"Authentication failed. Try Again."}
              </div>
            ) : null}

            <Button
              type="submit"
              className="w-full my-6 gap-2 bg-emerald-600 px-6 py-3 text-lg text-white hover:bg-emerald-500"
              disabled={isSubmitting}
            >
              <LogIn className="h-5 w-5" />
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
