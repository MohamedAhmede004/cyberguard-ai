"use client";

import * as React from "react";
import { ArrowUp, Loader2, ShieldAlert } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Playbook = { id: string; title: string; summary: string; steps: string[]; donts: string[]; escalate: string[]; sources: string[] };
type Urgent = { code: string; title: string; lines: string[]; titleAr?: string; linesAr?: string[] };

const isArabic = (text: string) => /[\u0600-\u06FF]/.test(text);

/** Strings the assistant renders about its own answer, in the language asked. */
const L = {
  en: {
    engineModel: "Written by the AI model",
    engineLibrary: "From the playbook library",
    unavailable: "The assistant is unavailable right now. Try again in a minute.",
    urgentNote: "This page cannot confirm that it happened. These steps are precautionary.",
  },
  ar: {
    engineModel: "مكتوب بواسطة الموديل",
    engineLibrary: "من مكتبة الأدلة",
    unavailable: "المساعد مش متاح دلوقتي. جرب تاني بعد دقيقة.",
    urgentNote: "الصفحة دي مش بتقدر تتأكد إن ده حصل فعلًا. الخطوات دي احتياطية.",
  },
} as const;
type Answer =
  | { kind: "answer"; playbook: Playbook }
  | { kind: "ambiguous"; options: Playbook[]; question: string }
  | { kind: "abstain"; nearest: Playbook[]; message: string }
  | { kind: "refused"; message: string };

const suggestions = [
  "What should I do if I clicked a phishing link?",
  "Someone is asking for my bank information",
  "How do I secure my account?",
  "I opened a suspicious attachment",
];

export function AssistantPanel({ aiEnabled = false, aiModel = null }: { aiEnabled?: boolean; aiModel?: string | null }) {
  const [input, setInput] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [thread, setThread] = React.useState<
    { question: string; answer: Answer; urgent: Urgent[]; reply?: string | null; engine?: string; arabic: boolean }[]
  >([]);
  const [error, setError] = React.useState<string | null>(null);
  const [lastArabic, setLastArabic] = React.useState(false);

  async function ask(question: string) {
    if (!question.trim()) return;
    setLastArabic(isArabic(question));
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      const json = await response.json();
      if (!response.ok) setError(json.error ?? "That question could not be answered.");
      else {
        setThread((prev) => [
          ...prev,
          {
            question,
            answer: json.answer as Answer,
            urgent: json.urgent ?? [],
            reply: (json.reply as string | null) ?? null,
            engine: (json.engine as string) ?? "playbooks",
            arabic: isArabic(question),
          },
        ]);
        setInput("");
      }
    } catch {
      setError("The assistant could not reach the server. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line bg-card/60 p-5">
        <div className="space-y-5">
          {thread.length === 0 ? (
            <div>
              <p className="text-[13px] text-muted">
                {aiEnabled
                  ? `Answers are written by the ${aiModel ?? "configured"} AI model, so your question is sent to Google's Gemini API. · الإجابات يكتبها موديل ${aiModel ?? "Gemini"}، فسؤالك بيتبعت لـ Google.`
                  : "The AI model is not configured on this server, so the assistant cannot answer right now. · الموديل مش متفعّل على السيرفر، فالمساعد مش هيقدر يجاوب دلوقتي."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => ask(suggestion)}
                    className="rounded-full border border-line-strong px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-primary/40 hover:text-ink"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {thread.map((entry, index) => {
            const t = entry.arabic ? L.ar : L.en;
            return (
              <div key={index} className="space-y-3">
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary/[0.16] px-3.5 py-2 text-[13px] text-ink">
                  {entry.question}
                </p>

                {entry.urgent.map((flag) => (
                  <div key={flag.code} className="rounded-xl border border-danger/40 bg-danger/[0.09] p-4">
                    <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-danger">
                      <ShieldAlert className="size-3.5" aria-hidden="true" />
                      {entry.arabic ? flag.titleAr ?? flag.title : flag.title}
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {(entry.arabic ? flag.linesAr ?? flag.lines : flag.lines).map((line) => (
                        <li key={line} className="text-[13px] leading-relaxed text-ink/90">
                          {line}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 text-[11px] text-muted">{t.urgentNote}</p>
                  </div>
                ))}

                {entry.reply ? (
                  <div className="rounded-xl border border-line bg-black/20 p-4">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{t.engineModel}</p>
                    <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-ink/90">{entry.reply}</p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-warning/30 bg-warning/[0.07] p-4">
                    <p className="text-[13px] leading-relaxed text-ink/90">{t.unavailable}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {error ? <Alert variant="danger" className="mt-4">{error}</Alert> : null}

        <form
          className="mt-5 flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            ask(input);
          }}
        >
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={2}
            placeholder="Describe what happened, in English or Arabic..."
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                ask(input);
              }
            }}
          />
          <Button type="submit" size="icon" disabled={pending} aria-label="Send question">
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ArrowUp className="size-4" aria-hidden="true" />}
          </Button>
        </form>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-[11px] text-muted/70">
            {aiEnabled
              ? lastArabic
                ? `الإجابات يكتبها ${aiModel ?? "الموديل"}. بيرفض أي سؤال برة مجال الأمان الرقمي.`
                : `Answers are written by ${aiModel ?? "the configured AI model"}. It refuses anything outside digital safety.`
              : lastArabic
                ? "الموديل مش متفعّل على السيرفر، فالمساعد مش هيقدر يجاوب دلوقتي."
                : "No AI model is configured, so the assistant is read-only right now."}
          </p>
          <button
            type="button"
            onClick={() => setThread([])}
            className="text-[11.5px] text-muted transition-colors hover:text-ink"
          >
            New conversation
          </button>
        </div>
      </div>
    </div>
  );
}
