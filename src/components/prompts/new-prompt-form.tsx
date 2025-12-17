// This is used to create, edit a prompt
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PromptFormProps = {
  id?: string;
  title?: string;
  content?: string;
};

export function NewPromptForm({ id, title, content }: PromptFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<boolean>(false);

  const isEdit = Boolean(id);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(false);
    setIsSubmitting(true);

    try {
      const form = formRef.current ?? event.currentTarget;
      const formData = new FormData(form);
      const formTitle = (formData.get("title") ?? "").toString().trim();
      const formContent = (formData.get("content") ?? "").toString().trim();

      const url = isEdit
        ? `/api/questionnaire-prompt-builder/${id}`
        : "/api/questionnaire-prompt-builder";
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: formTitle, content: formContent }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Unable to save prompt");
      }

      form.reset();
      router.push("/questionnaire-prompt-builder");
    } catch (e) {
      console.error("Form error", e);
      setError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg text-slate-900">
          {isEdit ? "Edit prompt" : "New prompt"}
        </CardTitle>
        <p className="text-sm text-slate-500">
          Draft the instructions the agent will use during interviews.
        </p>
      </CardHeader>
      <CardContent>
        <form
          ref={formRef}
          className="p-4 flex flex-col gap-4"
          onSubmit={handleSubmit}
        >
          <div className="flex flex-col gap-2">
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="title"
            >
              Title
            </label>
            <input
              id="title"
              name="title"
              required
              defaultValue={title ?? ""}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-base text-slate-900 outline-none ring-emerald-500 transition focus:ring-2"
              placeholder="e.g. Senior backend interview"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              className="text-sm font-medium text-slate-800"
              htmlFor="content"
            >
              Content
            </label>
            <textarea
              id="content"
              name="content"
              required
              defaultValue={content ?? ""}
              className="min-h-[220px] w-full rounded-lg border border-slate-200 px-3 py-2 text-base text-slate-900 outline-none ring-emerald-500 transition focus:ring-2"
              placeholder="List questions, tone, and must-haves the AI should cover."
            />
          </div>

          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {"Unable to submit form"}
            </div>
          ) : null}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
          >
            {isSubmitting
              ? "Saving..."
              : isEdit
              ? "Save prompt"
              : "Create prompt"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
