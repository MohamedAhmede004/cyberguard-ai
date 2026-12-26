"use client";

import * as React from "react";
import { Loader2, Search } from "lucide-react";

import { ResultView, type ToolResult } from "@/components/tools/result-view";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Kind = "url" | "email";

export function AnalyzerPanel({ kind, canSave }: { kind: Kind; canSave: boolean }) {
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<ToolResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [url, setUrl] = React.useState("");
  const [sender, setSender] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [body, setBody] = React.useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const payload =
        kind === "url" ? { kind, url } : { kind, sender: sender || undefined, subject: subject || undefined, body };
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok) {
        setError(json.error ?? "That check could not be completed.");
      } else {
        setResult(json as ToolResult);
      }
    } catch {
      setError("The check could not reach the server. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-card/60 p-5">
        {kind === "url" ? (
          <Field id="url" label="Link to check" hint="Nothing is opened or fetched: only the address itself is read.">
            <Input
              id="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com/login"
              required
              autoComplete="off"
            />
          </Field>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="sender" label="Sender address" optional>
                <Input
                  id="sender"
                  value={sender}
                  onChange={(event) => setSender(event.target.value)}
                  placeholder="someone@example.com"
                  autoComplete="off"
                />
              </Field>
              <Field id="subject" label="Subject" optional>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="Verify your account"
                  autoComplete="off"
                />
              </Field>
            </div>
            <Field id="body" label="Message" hint="Paste the text only. Do not paste passwords or codes.">
              <Textarea
                id="body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={7}
                placeholder="Paste the email here..."
                required
              />
            </Field>
          </>
        )}

        {error ? <Alert variant="danger">{error}</Alert> : null}

        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Search className="size-4" aria-hidden="true" />}
          {pending ? "Checking" : "Run the check"}
        </Button>
      </form>

      {result ? (
        <ResultView
          result={result}
          canSave={canSave}
          save={{
            type: kind,
            subject: kind === "url" ? url : subject || sender || "Email check",
            content: kind === "url" ? url : body.slice(0, 20000),
          }}
        />
      ) : null}
    </div>
  );
}
