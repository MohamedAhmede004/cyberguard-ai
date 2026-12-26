/**
 * Optional generative answer path for the security assistant.
 *
 * Off by default: with no GEMINI_API_KEY in the environment nothing is sent
 * anywhere and the reviewed playbooks answer on their own. When a key exists the
 * model writes the reply, but the urgent safety steps and the sources still come
 * from the playbooks, and the page says which engine answered.
 */

const KEY = (process.env.GEMINI_API_KEY ?? "").trim();
const MODEL = (process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite").trim();

export const aiEnabled = Boolean(KEY);

const SYSTEM = [
  "You are the assistant inside CyberGuard AI, a security tool for non-experts.",
  "You answer only about digital safety: suspicious links, emails, calls and messages, account security, and what to do after a scam.",
  "If the question is outside that, refuse in one short sentence and offer to help with a security question instead. Never write poems, stories or code, and never give medical, legal or investment advice.",
  "Answer in the language the user wrote in (English or Egyptian Arabic).",
  "Be concrete and short: at most 120 words, in at most three short paragraphs.",
  "Shape the answer so it is easy to scan: one idea per line, and put each action on its own line starting with a bullet character and a space. Leave a blank line between paragraphs. No wall of text.",
  "Plain text only: no markdown, no asterisks, no headings.",
  "Use the supplied reference notes when they fit. If they do not cover the question, answer from general safety knowledge and say only what you are confident about. Never mention a library, playbook or reference notes to the user, and never mention that anything was supplied to you.",
  "Never ask for a password, card number or one-time code, and never suggest sending money.",
  "Do not include links.",
].join(" ");

export async function askGemini(question: string, context: string): Promise<string | null> {
  if (!KEY) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${KEY}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: controller.signal,
        cache: "no-store",
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM }] },
          contents: [
            { role: "user", parts: [{ text: `Reviewed playbook context:\n${context}\n\nQuestion: ${question}` }] },
          ],
          // Thinking is off: the answers are short, and leaving it on took the
          // same question from about 1.4 s to over 100 s on some models.
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 400,
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      },
    );
    clearTimeout(timer);
    if (!response.ok) return null;
    const json = (await response.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const raw = json.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
    if (!raw) return null;
    // The panel renders plain text, so strip markdown that slipped through.
    const text = raw
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/^#{1,6}\s*/gm, "")
      .replace(/`{1,3}/g, "")
      .replace(/^\s*[*-]\s+/gm, "• ")
      .replace(/^\s*•\s*$/gm, "")
      .trim();
    return text || null;
  } catch {
    return null;
  }
}

export function aiModelName() {
  return MODEL;
}
