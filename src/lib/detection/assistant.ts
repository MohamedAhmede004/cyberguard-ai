/**
 * Offline security assistant.
 *
 * Retrieval over a small, reviewed playbook library. There is no generative
 * model in this path: the answer is the playbook's own text, chosen by a BM25
 * score. When nothing scores high enough the assistant says it is not sure
 * instead of inventing steps, and when two playbooks are close it asks which
 * one fits.
 */

export type Playbook = {
  id: string;
  title: string;
  summary: string;
  keywords: string[];
  steps: string[];
  donts: string[];
  escalate: string[];
  sources: string[];
};

export type AssistantAnswer =
  | { kind: "answer"; playbook: Playbook; score: number }
  | { kind: "ambiguous"; options: Playbook[]; question: string }
  | { kind: "abstain"; nearest: Playbook[]; message: string }
  | { kind: "refused"; message: string };

export type UrgentFlag = {
  code: "money" | "card" | "code";
  title: string;
  lines: string[];
  titleAr: string;
  linesAr: string[];
};

/** The urgent block is safety-critical, so it is written in both languages. */
const URGENT_AR: Record<UrgentFlag["code"], { titleAr: string; linesAr: string[] }> = {
  money: {
    titleAr: "لو انت حولت فلوس بالفعل",
    linesAr: [
      "اتصل بالبنك حالا على الرقم المطبوع على الكارت واطلب إيقاف أو استرجاع التحويل.",
      "بلّغ وحدة الجرائم الإلكترونية في نفس اليوم؛ رقم المحضر بيساعد البنك.",
      "احتفظ بالرسايل ورقم اللي كلمك وأي إيصال. متمسحش المحادثة.",
    ],
  },
  card: {
    titleAr: "لو انت دخلت بيانات الكارت",
    linesAr: [
      "اقفل الكارت من تطبيق البنك فورا واطلب كارت جديد.",
      "راجع آخر العمليات واعترض على أي عملية مش عارفها.",
      "لو اديت الـ CVV كمان، اعتبر الكارت مكشوف حتى لو لسه ماتسحبش منه فلوس.",
    ],
  },
  code: {
    titleAr: "لو انت اديت حد كود تحقق",
    linesAr: [
      "غيّر باسورد الحساب ده حالا من التطبيق الرسمي على جهازك.",
      "اطلع من كل الجلسات وراجع قائمة الأجهزة النشطة وشيل أي جهاز مش عارفه.",
      "اتصل بالجهة على رقمها الرسمي، مش الرقم اللي كلمك.",
    ],
  },
};

const URGENT_LINES: Record<UrgentFlag["code"], { title: string; lines: string[] }> = {
  money: {
    title: "If you already transferred money",
    lines: [
      "Call your bank now on the number printed on your card and ask them to recall the transfer.",
      "Report it to the police cybercrime unit the same day; a report reference helps the bank.",
      "Keep the messages, the number you called and any receipt. Do not delete the chat.",
    ],
  },
  card: {
    title: "If you entered card details",
    lines: [
      "Freeze the card from your banking app, then order a replacement.",
      "Check the last transactions and dispute anything you do not recognise.",
      "If you also gave the CVV, treat the card as compromised even if nothing has been charged yet.",
    ],
  },
  code: {
    title: "If you gave someone a one-time code",
    lines: [
      "Change that account's password now, from the official app on your own device.",
      "Sign out of all sessions and check the active sessions list for anything you do not recognise.",
      "Call the organisation on its official number, not the number that contacted you.",
    ],
  },
};

const PLAYBOOKS: Playbook[] = [
  {
    id: "clicked-phishing-link",
    title: "I clicked a phishing link",
    summary: "You opened a link that may have been phishing, and you are not sure whether anything was entered.",
    keywords: ["clicked", "link", "phishing", "opened", "email link", "sms link", "wrong link", "ضغطت", "لينك", "رابط", "فتحت", "تصيد"],
    steps: [
      "Close the page. Do not try to log in to 'check' whether it worked.",
      "If you only looked and typed nothing, the risk is low: a web page cannot read your device.",
      "If you typed a password, change it on the real site now, then sign out of all sessions.",
      "If you typed card details, freeze the card in your banking app and order a replacement.",
      "Watch the account for a few days: unexpected password-reset emails mean someone is trying.",
    ],
    donts: ["Do not reuse the password you typed anywhere else.", "Do not call a number that the page gave you."],
    escalate: ["Your bank, if card details or a transfer were involved.", "The platform's own support, from inside its official app."],
    sources: ["NCSC: Phishing attacks: defending your organisation", "CISA: Recognizing and avoiding phishing attacks"],
  },
  {
    id: "gave-otp",
    title: "I gave someone a one-time code",
    summary: "You read out or typed a verification code for someone who contacted you.",
    keywords: ["otp", "code", "verification code", "read out", "gave code", "sms code", "كود", "رمز", "اعطيت", "قولت الكود"],
    steps: [
      "Assume the account is being accessed right now. Change its password from the official app.",
      "Sign out of all sessions, then check the sessions and devices list for anything you do not recognise.",
      "Turn on two-step verification again so a fresh code is needed.",
      "Call the organisation on its official number and tell them a code was shared.",
      "Check recent transactions and orders for anything you did not make.",
    ],
    donts: ["Do not wait to see whether something happens.", "Do not accept a call back from the same number."],
    escalate: ["Your bank or the platform's fraud line, immediately."],
    sources: ["NCSC: One-time passwords and how to protect them", "Microsoft: Protect your account with two-step verification"],
  },
  {
    id: "bank-asking-info",
    title: "Someone is asking for my bank information",
    summary: "A caller or message claims to be your bank and wants card numbers, codes or a transfer.",
    keywords: ["bank", "asking", "card number", "account number", "cvv", "transfer", "البنك", "بيانات", "رقم الكارت", "تحويل"],
    steps: [
      "End the conversation. A real bank does not ask for a full card number, PIN or code by phone, SMS or email.",
      "Call the number printed on the back of your card, or use the app, and ask whether anyone contacted you.",
      "If you shared details, freeze the card and ask for a replacement.",
      "Report the number to your bank so they can warn other customers.",
    ],
    donts: ["Do not use a number the caller gave you.", "Do not confirm your balance or your address to an inbound caller."],
    escalate: ["Your bank's fraud line, and the police if money moved."],
    sources: ["NCSC: Bank impersonation scams", "FCA: Protect yourself from scams"],
  },
  {
    id: "secure-account",
    title: "How do I secure my account",
    summary: "You want to lock down an account properly, not just change the password.",
    keywords: ["secure", "account", "password", "2fa", "two factor", "protect", "أأمن", "حساب", "باسورد", "كلمة المرور", "تأمين"],
    steps: [
      "Use a password manager and give every account its own long password.",
      "Turn on two-step verification, preferably an authenticator app rather than SMS.",
      "Check the active sessions and remove devices you do not recognise.",
      "Add a recovery email and phone number you still control.",
      "Review connected apps and revoke anything you no longer use.",
    ],
    donts: ["Do not reuse a password across accounts.", "Do not keep codes in the same place as the password."],
    escalate: ["The provider's support, if you cannot remove a session or device."],
    sources: ["NIST SP 800-63B: Digital Identity Guidelines", "NCSC: Password managers"],
  },
  {
    id: "recognise-fake-site",
    title: "How do I recognise a fake website",
    summary: "You want to tell a real site from a look-alike before you type anything.",
    keywords: ["fake", "website", "recognise", "looks real", "domain", "url", "موقع", "مزيف", "ازاي اعرف", "دومين"],
    steps: [
      "Read the domain from right to left: the part before the first single slash is the real one.",
      "Be suspicious when a brand name appears before the domain (paypal.secure-login.com is not PayPal).",
      "Check for look-alike characters and extra hyphens or digits in the name.",
      "Reach the site by typing the address or from the app, never from a link in a message.",
      "If you are already on it, check that the padlock matches the real domain, not just that it exists.",
    ],
    donts: ["Do not trust a padlock alone: any site can have one.", "Do not log in from a link you were sent."],
    escalate: ["Report the address to the brand's own phishing address if you find one."],
    sources: ["APWG: Phishing activity trends", "Google: Avoid and report phishing"],
  },
  {
    id: "suspicious-attachment",
    title: "I opened a suspicious attachment",
    summary: "You opened a file from an unexpected message and want to know what to do next.",
    keywords: ["attachment", "opened file", "document", "pdf", "excel", "macro", "مرفق", "فتحت ملف", "ملف"],
    steps: [
      "Disconnect from the network if the file asked you to enable macros or content.",
      "Run a full antivirus scan and let it finish before you reconnect.",
      "Change passwords for accounts used on that device, starting with email.",
      "Check for new forwarding rules or new logged-in devices in your email settings.",
      "If it was a work device, tell your IT team the same day.",
    ],
    donts: ["Do not keep using the machine while it is unclear.", "Do not open the same file again to check."],
    escalate: ["IT or the device provider, and your bank if the device had banking apps."],
    sources: ["CISA: Dealing with a cyber incident", "NCSC: Malware and how to protect against it"],
  },
  {
    id: "account-hacked",
    title: "My account was hacked",
    summary: "Someone else has access to your account and you need it back.",
    keywords: ["hacked", "taken over", "cannot log in", "someone logged in", "اخترق", "تهكر", "مش قادر ادخل", "حد دخل"],
    steps: [
      "Use the provider's account recovery from a device you trust, not from a link in an email.",
      "Change the password and the recovery email as soon as you are back in.",
      "Sign out of all sessions, then re-enable two-step verification.",
      "Check sent items, forwarding rules and linked apps for anything you did not set.",
      "Tell your contacts if messages went out from your account.",
    ],
    donts: ["Do not pay anyone who offers to recover the account.", "Do not reuse the old password."],
    escalate: ["The provider's support, and the police if money or identity documents were involved."],
    sources: ["NCSC: Recovering a hacked account", "Google: Secure a hacked or compromised account"],
  },
  {
    id: "delivery-scam",
    title: "A delivery message is asking for a fee",
    summary: "A courier message says a parcel is held and wants a small payment or your address.",
    keywords: ["delivery", "parcel", "courier", "customs", "fee", "dhl", "aramex", "توصيل", "شحنة", "جمارك", "رسوم"],
    steps: [
      "Do not pay from the message. Open the courier's official app or site and track the number there.",
      "If the tracking number does not exist, the message is fake.",
      "Check the sender's address: couriers use their own domain, not a free mailbox.",
      "Report the message as spam and delete it.",
    ],
    donts: ["Do not enter card details for a small fee; that is the whole trick.", "Do not call the number in the message."],
    escalate: ["The courier's official support, if you actually expect a parcel."],
    sources: ["NCSC: Parcel delivery scams", "Royal Mail: Scam messages"],
  },
  {
    id: "investment-scam",
    title: "An investment offer looks too good",
    summary: "Someone promises guaranteed high returns, often with crypto or a trading group.",
    keywords: ["investment", "crypto", "trading", "profit", "guaranteed", "استثمار", "عملة", "تداول", "ارباح", "مضمون"],
    steps: [
      "Check whether the firm is registered with the financial regulator in your country.",
      "Search the firm's name with the word 'scam' and read reviews outside its own site.",
      "Be wary of anyone who shows you their own profits as proof.",
      "Test a small withdrawal before adding more money: scams block withdrawals, not deposits.",
    ],
    donts: ["Do not send money to an individual's account.", "Do not let anyone trade on your behalf through remote access."],
    escalate: ["Your financial regulator, and the police if money was lost."],
    sources: ["FCA: Warning list and how to avoid scams", "ESMA: Investor warnings"],
  },
  {
    id: "romance-scam",
    title: "Someone online is asking for money",
    summary: "A person you met online has started asking for money, gift cards or crypto.",
    keywords: ["romance", "online friend", "asking money", "love", "relationship", "حبيب", "علاقة", "بيطلب فلوس"],
    steps: [
      "Stop sending money, gift cards or crypto, whatever the emergency is.",
      "Reverse-image-search their photos; stolen photos are the most common tell.",
      "Ask for a live video call at a time you choose. Refusal is an answer.",
      "Talk to someone you trust before sending anything else.",
    ],
    donts: ["Do not send money for a visa, a hospital bill or a customs fee.", "Do not share identity documents."],
    escalate: ["The platform you met on, and the police if money was sent."],
    sources: ["FTC: What to know about romance scams", "Action Fraud: Romance fraud"],
  },
];

const REFUSAL_TERMS = [
  "how to hack", "hack someone", "steal password", "crack password", "ddos", "keylogger",
  "make a virus", "phishing page", "bypass login", "sql injection", "exploit",
  "اخترق", "هاك", "اسرق", "كسر باسورد", "فيروس", "تهكير",
];

const MONEY_TERMS = ["i sent", "i transferred", "i paid", "sent the money", "transferred", "حوّلت", "حولت", "دفعت", "بعت الفلوس"];
const CARD_TERMS = ["entered my card", "card details", "cvv", "كتبت بيانات الكارت", "دخلت بيانات الكارت", "رقم الكارت"];
const CODE_TERMS = ["gave the code", "gave them the code", "read out the code", "اعطيت الكود", "قولت الكود", "اديت الكود"];

const NEGATIONS = ["did not", "didn't", "not ", "never", "ما ", "مش ", "لم "];

function negated(text: string, index: number) {
  const window = text.slice(Math.max(0, index - 24), index);
  return NEGATIONS.some((negation) => window.includes(negation));
}

export function detectUrgent(message: string): UrgentFlag[] {
  const text = message.toLowerCase();
  const flags: UrgentFlag[] = [];

  const find = (terms: string[]) => {
    for (const term of terms) {
      const index = text.indexOf(term);
      if (index !== -1 && !negated(text, index)) return term;
    }
    return null;
  };

  if (find(MONEY_TERMS)) flags.push({ code: "money", ...URGENT_LINES.money, ...URGENT_AR.money });
  if (find(CARD_TERMS)) flags.push({ code: "card", ...URGENT_LINES.card, ...URGENT_AR.card });
  if (find(CODE_TERMS)) flags.push({ code: "code", ...URGENT_LINES.code, ...URGENT_AR.code });

  return flags;
}

function normalizeArabic(value: string) {
  return value
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "what", "when", "where", "which", "who", "how",
  "are", "was", "were", "have", "has", "had", "you", "your", "his", "her", "its", "our", "their",
  "from", "about", "into", "over", "under", "then", "than", "them", "they", "will", "would",
  "can", "could", "should", "does", "did", "not", "but", "all", "any", "some", "more", "most",
  "في", "من", "على", "عن", "الي", "اللي", "هو", "هي", "انا", "انت", "احنا", "كان", "كانت",
  "ده", "دي", "كده", "بس", "لو", "ولا", "او", "و", "ما", "مش", "كل", "بعد", "قبل", "امتي",
]);

function tokenize(value: string) {
  return normalizeArabic(value)
    .split(/[^\p{L}\p{N}]+/u)
    // Arabic definite article: "الكود" and "كود" are the same word for retrieval.
    .map((token) => (token.startsWith("ال") && token.length > 3 ? token.slice(2) : token))
    .filter((token) => token.length > 1 && !STOPWORDS.has(token));
}

const DOCS = PLAYBOOKS.map((playbook) => {
  const weighted = [
    ...playbook.keywords.flatMap((keyword) => [normalizeArabic(keyword), normalizeArabic(keyword)]),
    ...tokenize(playbook.title),
    ...tokenize(playbook.summary),
    ...playbook.steps.flatMap((step) => tokenize(step)),
  ];
  const freq = new Map<string, number>();
  for (const token of weighted) freq.set(token, (freq.get(token) ?? 0) + 1);
  return { playbook, freq, length: weighted.length };
});

const AVG_LENGTH = DOCS.reduce((sum, doc) => sum + doc.length, 0) / DOCS.length;
const DF = new Map<string, number>();
for (const doc of DOCS) {
  for (const token of doc.freq.keys()) DF.set(token, (DF.get(token) ?? 0) + 1);
}

const K1 = 1.4;
const B = 0.72;

export function scorePlaybooks(query: string) {
  const tokens = tokenize(query);
  if (!tokens.length) return [];

  return DOCS.map((doc) => {
    let score = 0;
    for (const token of tokens) {
      const tf = doc.freq.get(token);
      if (!tf) continue;
      const df = DF.get(token) ?? 0;
      const idf = Math.log(1 + (DOCS.length - df + 0.5) / (df + 0.5));
      score += idf * ((tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * doc.length) / AVG_LENGTH)));
    }
    return { playbook: doc.playbook, score };
  }).sort((a, b) => b.score - a.score);
}

export function askAssistant(message: string): AssistantAnswer {
  const text = message.toLowerCase();

  if (REFUSAL_TERMS.some((term) => text.includes(term))) {
    return {
      kind: "refused",
      message:
        "I cannot help with breaking into an account or attacking a system. I can explain how these attacks work at a defensive level, or help you protect an account you own.",
    };
  }

  const ranked = scorePlaybooks(message).filter((row) => row.score > 0);
  const best = ranked[0];
  const second = ranked[1];

  if (!best || best.score < 2.6) {
    return {
      kind: "abstain",
      nearest: ranked.slice(0, 2).map((row) => row.playbook),
      message:
        "I am not confident I have the right playbook for that. Rather than guess, here is what I can answer well - or use the scanners for a specific link, email or call.",
    };
  }

  if (second && second.score >= best.score * 0.82 && second.playbook.id !== best.playbook.id) {
    return {
      kind: "ambiguous",
      options: [best.playbook, second.playbook],
      question: "Two situations fit closely. Which one is yours?",
    };
  }

  return { kind: "answer", playbook: best.playbook, score: best.score };
}

export const playbooks = PLAYBOOKS;
export function getPlaybook(id: string) {
  return PLAYBOOKS.find((playbook) => playbook.id === id) ?? null;
}
