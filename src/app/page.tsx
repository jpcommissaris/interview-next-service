import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted/40">
      <div className="mx-auto max-w-2xl px-9 py-16">
        <h1 className="mt-6 text-5xl font-semibold">AI-led interviews</h1>

        <p className="mt-4 text-lg text-muted-foreground">
          Draft your prompt, send a single link, and let the agent take it from
          there. You stay focused on evaluating what matters.
        </p>

        <div className="mt-6">
          <Button asChild>
            <Link
              href="/questionnaire-prompt-builder"
              className="inline-flex items-center gap-2 mr-4"
            >
              Get started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>

          <Button asChild variant={"link"}>
            <Link href="/call" className="inline-flex items-center gap-2">
              Join Live Call
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
