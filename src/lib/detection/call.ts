import { normalizeText } from "./text";
import { DECISIVE_WEIGHT, clampScore, finalScore, verdictFor, type DetectionResult, type Reason } from "./types";

export type CallSegment = { text: string; at?: number };

export type SegmentSignal = {
  code: string;
  label: string;
  detail: string;
  weight: number;
  matched: string;
};

type CallPattern = {
  code: string;
  label: string;
  detail: string;
  weight: number;
  terms: string[];
};

/**
 * Patterns a scam call shows up in, with the weight each one carries.
 * A one-time-code request is the single most dangerous thing to hear, because
 * it means someone is completing a login as you.
 */
const PATTERNS: CallPattern[] = [
  {
    code: "otp",
    label: "One-time code requested",
    detail: "No bank, courier or support agent needs the code sent to your phone. Reading it out hands over the account.",
    weight: DECISIVE_WEIGHT,
    terms: ["code", "otp", "one time password", "verification code", "six digit", "6 digit", "كود", "رمز", "الرقم اللي وصلك", "الكود اللي", "الكود اللي جالك", "الكود اللي وصلك", "الرقم اللي جالك", "كود التحقق", "قولي الكود", "ابعتهولي الكود", "هيوصلك كود", "الكود بتاع", "read me the number", "read back the number", "read the number", "the number you received", "الرقم اللي وصلك", "الارقام اللي وصلتك", "الرقم اللي في الرسالة", "قول الرقم", "اقرا الرقم", "الارقام اللي جالك"],
  },
  {
    code: "password",
    label: "Password requested",
    detail: "Support staff never ask for a password. Change it if you already shared it.",
    weight: DECISIVE_WEIGHT,
    terms: ["password", "your pin", "كلمة المرور", "الباسورد", "الرقم السري", "كلمة السر", "الباسوورد", "باسورد"],
  },
  {
    code: "bank-impersonation",
    label: "Claims to be your bank or an authority",
    detail: "Caller ID and a polite script are easy to fake. Hang up and dial the number on your card.",
    weight: 40,
    terms: ["your bank", "bank security", "fraud department", "central bank", "police", "ministry", "tax office", "البنك", "الأمن", "الشرطة", "البنك المركزي", "الضرائب", "قسم مكافحة الغش", "خدمة العملاء", "موظف البنك", "البنك الاهلي", "بنك مصر", "مكافحة الجرائم", "الجهة الامنية"],
  },
  {
    code: "payment-pressure",
    label: "Pressure to transfer or pay now",
    detail: "Real institutions do not ask for an immediate transfer on a phone call.",
    weight: 40,
    terms: ["transfer", "send the money", "wire", "western union", "gift card", "bitcoin", "crypto", "vodafone cash", "instapay", "تحويل", "ابعت الفلوس", "فودافون كاش", "انستاباي", "بطاقة هدايا", "تحول المبلغ", "حول المبلغ", "تحويل المبلغ", "حساب تاني", "حساب جديد", "ابعت المبلغ", "محفظتك", "المحفظة", "دفع فوري"],
  },
  {
    code: "suspension-threat",
    label: "Threat that the account will be suspended",
    detail: "Fear of losing access is used to keep you on the line and compliant.",
    weight: 22,
    terms: ["suspended", "blocked", "closed", "legal action", "arrest", "تم إيقاف", "هيتقفل", "إجراء قانوني", "حبس", "هيتقفل", "هيتوقف", "هيوقف", "ايقاف الحساب", "غلق الحساب", "هيتم ايقاف", "قضيه"],
  },
  {
    code: "remote-access",
    label: "Asked to install a remote-access app",
    detail: "Remote access hands your whole device to the caller.",
    weight: DECISIVE_WEIGHT,
    terms: ["anydesk", "teamviewer", "quick support", "remote access", "install the app", "انيديسك", "تيم فيور", "تحكم عن بعد", "برنامج التحكم", "تطبيق التحكم", "نزل التطبيق", "نزل برنامج", "تيم فيور"],
  },
  {
    code: "secrecy",
    label: "Asked to keep the call secret",
    detail: "Legitimate staff never ask you to hide a call from family or from the bank.",
    weight: 20,
    terms: ["do not tell", "don't tell anyone", "keep it between us", "لا تخبر", "ماتقولش لحد", "بينا احنا", "ماتقول لحد", "مش عايز حد يعرف", "خليها بينا", "بينا وبين بعض"],
  },
  {
    code: "urgency",
    label: "Artificial urgency",
    detail: "A deadline of minutes is there to stop you checking the story.",
    weight: 14,
    terms: ["right now", "immediately", "in the next 10 minutes", "last chance", "حالا", "دلوقتي", "فورا", "آخر فرصة", "بسرعه", "على طول", "في اقرب وقت", "قبل ما يتقفل", "دلوقت"],
  },
  {
    code: "prize",
    label: "Unexpected prize or refund",
    detail: "A prize that requires a payment or your details is not a prize.",
    weight: 16,
    terms: ["you won", "prize", "refund", "compensation", "ربحت", "جائزة", "تعويض", "كسبت", "مكسب", "تعويضك"],
  },
  {
    code: "card-data",
    label: "Card number, expiry or PIN requested",
    detail: "No bank asks for a card number, an expiry date or a PIN on an inbound call. Reading it out hands over the card.",
    weight: DECISIVE_WEIGHT,
    terms: ["card number", "رقم الكارت", "رقم البطاقه", "رقم البطاقة", "cvv", "cvc", "security code", "expiry", "expiration date", "تاريخ الانتهاء", "تاريخ انتهاء", "pin", "confirm your pin", "الرقم السري", "اكد الرقم السري", "الاربع ارقام", "16 رقم", "اول 6 ارقام", "11 رقم", "ال 11 رقم", "الـ 11 رقم", "11 digits", "the digits", "digits on the", "card digits", "read the digits"],
  },
  {
    code: "id-number",
    label: "National ID or long number requested",
    detail: "A national ID, a passport number or a long account number on an inbound call is used to impersonate you.",
    weight: DECISIVE_WEIGHT,
    terms: ["national id", "id number", "passport number", "الرقم القومي", "رقم قومي", "رقم البطاقه القوميه", "رقم جواز السفر", "رقم الحساب"],
  },
  {
    code: "personal-data",
    label: "Asking for personal details",
    detail: "National ID, card number or address on an inbound call is a red flag.",
    weight: 24,
    terms: ["full name and address", "date of birth", "home address", "تاريخ الميلاد", "العنوان بتاعك", "رقم الموبايل بتاعك"],
  },
];

/**
 * A one-time code, a password or remote access decides the verdict on its own.
 * Bank impersonation plus payment pressure also decides it: either alone can be
 * a clumsy but legitimate call, together they are a scam script.
 */
const DECISIVE_CODES = new Set(["otp", "password", "remote-access", "card-data", "id-number"]);

/** Terms in the same normalized form as the transcript, with the original kept for the UI. */
const NORMALIZED_TERMS = new Map(PATTERNS.map((pattern) => [pattern.code, pattern.terms.map(normalizeText)]));

/** Score one transcript segment (a few seconds of speech). */
export function analyzeSegment(text: string): { signals: SegmentSignal[]; score: number } {
  const haystack = normalizeText(text);
  const signals: SegmentSignal[] = [];

  for (const pattern of PATTERNS) {
    const terms = NORMALIZED_TERMS.get(pattern.code) ?? [];
    const index = terms.findIndex((term) => haystack.includes(term));
    if (index === -1) continue;
    signals.push({
      code: pattern.code,
      label: pattern.label,
      detail: pattern.detail,
      weight: pattern.weight,
      matched: pattern.terms[index],
    });
  }

  return { signals, score: clampScore(signals.reduce((sum, signal) => sum + signal.weight, 0)) };
}

/**
 * Combine segments into one result for the call. The worst single signal
 * dominates and each additional distinct signal adds to it: a call that asks
 * for a code and pressures a transfer is worse than one that does either.
 */
export function analyzeCall(segments: CallSegment[]): DetectionResult & { perSegment: number[] } {
  const codes = new Map<string, SegmentSignal>();
  const perSegment: number[] = [];

  for (const segment of segments) {
    const { signals, score } = analyzeSegment(segment.text);
    perSegment.push(score);
    for (const signal of signals) {
      if (!codes.has(signal.code)) codes.set(signal.code, signal);
    }
  }

  const ordered = [...codes.values()].sort((a, b) => b.weight - a.weight);
  const worst = ordered[0]?.weight ?? 0;
  const extra = ordered.slice(1).reduce((sum, signal) => sum + Math.min(signal.weight * 0.35, 18), 0);
  const raw = clampScore(worst + extra);
  const decisive = ordered
    .filter((signal) => DECISIVE_CODES.has(signal.code))
    .map((signal) => signal.code);
  if (codes.has("bank-impersonation") && codes.has("payment-pressure")) {
    decisive.push("bank-impersonation+payment-pressure");
  }
  const { score, floorApplied } = finalScore(raw, decisive.length, ordered.length - decisive.length);

  const reasons: Reason[] = ordered.map((signal) => ({
    code: signal.code,
    label: signal.label,
    detail: signal.detail,
    weight: signal.weight,
  }));

  return {
    score,
    verdict: verdictFor(score),
    decisive,
    floorApplied,
    reasons,
    signals: {
      segments: segments.length,
      distinctSignals: ordered.length,
      worst: ordered[0]?.code ?? "none",
    },
    model: "call-rules-v1",
    perSegment,
  };
}

export const callPatterns = PATTERNS.map(({ code, label, weight }) => ({ code, label, weight }));
