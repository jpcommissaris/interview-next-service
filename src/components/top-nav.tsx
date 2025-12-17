"use client";

import Link from "next/link";

import { useSession } from "next-auth/react";
import React from "react";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";

function TopNav() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { user } = session || {};

  if (
    pathname === "/login" ||
    pathname === "/" ||
    pathname === "/call" ||
    !user
  ) {
    return <div className="pb-10" />;
  }

  return (
    <div className="border-b bg-white">
      <div className="mx-auto flex h-16  items-center gap-6 px-8">
        <Link href="/questionnaire-prompt-builder">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-base font-semibold text-white shadow-sm">
              {user.username?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-slate-900">
                Test Workspace
              </p>
              <p className="text-sm text-slate-500 capitalize">
                {user.username}
              </p>
            </div>
          </div>
        </Link>
        <div className="ml-auto flex items-center gap-3">
          {process.env.NODE_ENV === "development" && (
            <Link
              href="/debug"
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              Debug (dev only)
            </Link>
          )}
          <Link
            href="/settings"
            className="hover:bg-slate-100 rounded-full transition-colors p-1"
          >
            <Settings className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default React.memo(TopNav);
