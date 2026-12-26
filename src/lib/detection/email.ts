import { normalizeText } from "./text";
import { analyzeUrl } from "./url";
import { DECISIVE_WEIGHT, finalScore, verdictFor, type DetectionResult, type Reason, type Verdict } from "./types";

export type EmailInput = {
  sender?: string;
  replyTo?: string;
  subject?: string;
  body: string;
};

export type EmailLink = { url: string; score: number; verdict: Verdict };

export type EmailAnalysis = DetectionResult & {
  links: EmailLink[];
  matchedPhrases: string[];
};

type Pattern = {
  code: string;
  label: string;
  detail: string;
  weight: number;
  terms: string[];
};

const PATTERNS: Pattern[] = [
  {
    code: "urgency",
    label: "Artificial urgency",
    detail: "Pressure to act within a short window is the most common manipulation in phishing.",
    weight: 14,
    terms: ["urgent", "immediately", "within 24 hours", "within 48 hours", "act now", "final notice", "last warning", "expires today", "عاجل", "فورا", "خلال 24 ساعة", "خلال 48 ساعة", "آخر تحذير"],
  },
  {
    code: "threat",
    label: "Threat of loss or suspension",
    detail: "Threatening to close, suspend or escalate to authorities is used to stop you thinking.",
    weight: 16,
    terms: ["suspended", "will be closed", "terminated", "legal action", "police", "court", "permanently disabled", "تم إيقاف", "سيتم إغلاق", "إجراء قانوني", "الشرطة", "تم تعطيل"],
  },
  {
    code: "credentials",
    label: "Request for credentials",
    detail: "No legitimate service asks for a password, PIN or one-time code by email.",
    weight: DECISIVE_WEIGHT,
    terms: ["verify your account", "confirm your password", "enter your card", "card details", "one-time code", "otp", "cvv", "your pin", "بيانات الكارت", "كلمة المرور", "رمز التحقق", "كود", "الرقم السري"],
  },
  {
    code: "payment",
    label: "Unusual payment request",
    detail: "Gift cards, wire transfers and crypto are the payment methods scammers prefer because they are hard to reverse.",
    weight: 18,
    terms: ["gift card", "wire transfer", "bitcoin", "crypto", "western union", "moneygram", "vodafone cash", "instapay", "تحويل فوري", "فودافون كاش", "انستاباي", "بطاقة هدايا"],
  },
  {
    code: "reward",
    label: "Too-good-to-be-true reward",
    detail: "Unexpected prizes and refunds are bait to get a click or a payment.",
    weight: 12,
    terms: ["you have won", "you won", "prize", "lottery", "claim your reward", "refund of", "ربحت", "جائزة", "استرداد مبلغ"],
  },
  {
    code: "authority",
    label: "Authority or brand impersonation",
    detail: "Claiming to be a bank, a courier or a well-known company borrows their trust.",
    weight: 10,
    terms: ["your bank", "microsoft support", "apple support", "paypal", "customs", "tax office", "government", "البنك", "الجمارك", "مصلحة الضرائب", "الدعم الفني"],
  },
  {
    code: "generic-greeting",
    label: "Generic greeting",
    detail: "A real sender usually knows your name; 'dear customer' is a mass-mail sign.",
    weight: 6,
    terms: ["dear customer", "dear user", "dear client", "valued customer", "عزيزي العميل", "عزيزي المستخدم"],
  },
  {
    code: "click-here",
    label: "Vague call to action",
    detail: "'Click here' hides where the link actually goes.",
    weight: 6,
    terms: ["click here", "click the link", "follow this link", "اضغط هنا", "اضغط على الرابط"],
  },
  {
    code: "secrecy",
    label: "Request for secrecy",
    detail: "Asking you not to tell anyone is a strong sign of fraud.",
    weight: 14,
    terms: ["do not tell", "keep this confidential", "between us", "لا تخبر أحد", "بسرية تامة"],
  },
];

/** Asking for credentials, or a sender that lies about who it is, decides it. */
const DECISIVE_CODES = new Set(["credentials", "sender-mismatch"]);

const LINK_RE = /\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi;

function extractLinks(text: string) {
  return [...new Set((text.match(LINK_RE) ?? []).map((link) => link.replace(/[.,;:]+$/, "")))].slice(0, 8);
}

function senderDomain(sender?: string) {
  if (!sender) return null;
  const at = sender.lastIndexOf("@");
  if (at === -1) return null;
  return sender.slice(at + 1).trim().toLowerCase();
}

export function analyzeEmail(input: EmailInput): EmailAnalysis {
  const body = input.body ?? "";
  const subject = input.subject ?? "";
  const haystack = normalizeText(`${subject}\n${body}`);
  const reasons: Reason[] = [];
  const matched: string[] = [];

  for (const pattern of PATTERNS) {
    const hits = pattern.terms.filter((term) => haystack.includes(normalizeText(term)));
    if (!hits.length) continue;
    matched.push(...hits.slice(0, 3));
    reasons.push({
      code: pattern.code,
      label: pattern.label,
      detail: `${pattern.detail}${hits.length > 1 ? ` (${hits.length} matches)` : ""}`,
      weight: pattern.weight + Math.min(hits.length - 1, 3) * 2,
    });
  }

  const letters = body.replace(/[^A-Za-z]/g, "");
  const upperRatio = letters ? body.replace(/[^A-Z]/g, "").length / letters.length : 0;
  if (letters.length > 40 && upperRatio > 0.6) {
    reasons.push({
      code: "shouting",
      label: "Mostly capital letters",
      detail: `${Math.round(upperRatio * 100)}% of the letters are capitals.`,
      weight: 6,
    });
  }

  const exclamations = (body.match(/!/g) ?? []).length;
  if (exclamations >= 4) {
    reasons.push({
      code: "exclamations",
      label: "Heavy exclamation use",
      detail: `${exclamations} exclamation marks in one message.`,
      weight: 4,
    });
  }

  const domain = senderDomain(input.sender);
  const claimed = ["paypal", "apple", "microsoft", "amazon", "netflix", "google", "bank"].find((brand) =>
    haystack.includes(brand),
  );
  if (domain && claimed && !domain.includes(claimed)) {
    reasons.push({
      code: "sender-mismatch",
      label: "Sender does not match the brand it claims",
      detail: `The message talks about ${claimed}, but it was sent from ${domain}.`,
      weight: DECISIVE_WEIGHT,
    });
  }

  if (input.replyTo && domain) {
    const replyDomain = senderDomain(input.replyTo);
    if (replyDomain && replyDomain !== domain) {
      reasons.push({
        code: "reply-to-mismatch",
        label: "Replies go to a different domain",
        detail: `Sent from ${domain}, replies would go to ${replyDomain}.`,
        weight: 16,
      });
    }
  }

  const links = extractLinks(`${subject}\n${body}`).map((url) => {
    const result = analyzeUrl(url);
    return { url, score: result.score, verdict: result.verdict };
  });

  const worstLink = links.reduce((max, link) => Math.max(max, link.score), 0);
  if (worstLink > 0) {
    reasons.push({
      code: "links",
      label: "Links with risky characteristics",
      detail: `${links.length} link${links.length === 1 ? "" : "s"} found; the riskiest scores ${worstLink}/100 on the URL model.`,
      weight: Math.round(worstLink * 0.45),
    });
  }

  const raw = reasons.reduce((sum, reason) => sum + reason.weight, 0);
  const decisive = reasons.filter((reason) => DECISIVE_CODES.has(reason.code)).map((reason) => reason.code);
  const { score, floorApplied } = finalScore(raw, decisive.length, reasons.length - decisive.length);

  return {
    score,
    verdict: verdictFor(score),
    decisive,
    floorApplied,
    reasons: reasons.sort((a, b) => b.weight - a.weight),
    signals: {
      characters: body.length,
      links: links.length,
      matches: matched.length,
      senderDomain: domain ?? "unknown",
    },
    model: "email-rules-v1",
    links,
    matchedPhrases: [...new Set(matched)].slice(0, 12),
  };
}
