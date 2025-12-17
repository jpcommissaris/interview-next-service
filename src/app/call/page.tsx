// This page is for the LiveKit room "/call".
import { LiveKitRoom } from "@/components/livekit-room";
import React from "react";

export const runtime = "nodejs";

async function fetchPromptTitle() {
  try {
    const res = await fetch(
      `http://localhost:3000/api/questionnaire-prompt-builder`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) throw "Not okay res";

    const data: { title?: string } = await res.json();
    return data.title || false;
  } catch (error) {
    console.error("Error fetching prompt title", error);
    return false;
  }
}

const PromptZeroState = React.memo(function PromptZeroState() {
  return (
    <>
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
          Live interview
        </p>
        <h3 className="text-3xl font-semibold text-slate-900">
          No Prompt Connected...
        </h3>
      </header>
      <div className="space-y-2 flex flex-col items-center text-center my-20">
        <p className="text-lg">
          No prompt connected. The admin has not setup an interview at this
          time.
        </p>
        <em>Refresh this page once the admin sets up an interview.</em>
      </div>
    </>
  );
});

export default async function CallPage() {
  const promptTitle = await fetchPromptTitle();

  console.log("promptTitle", promptTitle);

  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-10 space-y-6">
        {promptTitle ? (
          <>
            <header className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
                Live interview
              </p>
              <h1 className="text-3xl font-semibold text-slate-900">
                {promptTitle}
              </h1>
            </header>
            <div className="space-y-4">
              <LiveKitRoom />
            </div>
          </>
        ) : (
          <PromptZeroState />
        )}
      </div>
    </main>
  );
}
