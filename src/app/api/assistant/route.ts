import { NextResponse } from "next/server";
import { z } from "zod";

import { clientKey, getSessionUser, jsonError, rateLimit } from "@/lib/api/guard";
import { aiEnabled, aiModelName, askGemini } from "@/lib/ai/gemini";
import { askAssistant, detectUrgent } from "@/lib/detection/assistant";

const schema = z.object({ message: z.string().min(2).max(2000) });

export async function POST(request: Request) {
  const user = await getSessionUser();
  const limit = rateLimit(clientKey(request, user?.id ?? null), 20, 60_000);
  if (!limit.allowed) {
    return jsonError("Too many questions in a short time. Wait a minute and try again.", 429);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Send a JSON body.", 400);
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) return jsonError("Write a question first.", 422);

  const answer = askAssistant(parsed.data.message);
  const urgent = detectUrgent(parsed.data.message);

  // The model, when configured, writes the prose. The urgent steps, the
  // playbook and its sources always come from the reviewed library, so a model
  // answer can never replace a safety instruction.
  let reply: string | null = null;
  let engine: "gemini" | "playbooks" = "playbooks";
  if (aiEnabled) {
    const context =
      answer.kind === "answer"
        ? `${answer.playbook.title}: ${answer.playbook.summary} Steps: ${answer.playbook.steps.join(" ")} Do not: ${answer.playbook.donts.join(" ")} Escalate: ${answer.playbook.escalate.join(" ")}`
        : answer.kind === "ambiguous"
          ? answer.options.map((option) => `${option.title}: ${option.summary}`).join(" | ")
          : answer.kind === "abstain"
            ? `No playbook matched. Nearest: ${answer.nearest.map((item) => item.title).join(", ") || "none"}`
            : "The question was refused as offensive.";
    const generated = await askGemini(parsed.data.message, context);
    if (generated) {
      reply = generated;
      engine = "gemini";
    }
  }

  return NextResponse.json({ answer, urgent, reply, engine, model: engine === "gemini" ? aiModelName() : null });
}
