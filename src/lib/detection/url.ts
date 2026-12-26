import { DECISIVE_WEIGHT, finalScore, verdictFor, type DetectionResult, type Reason } from "./types";

/**
 * URL risk model.
 *
 * Deliberately rule-based and explainable: every point of the score comes from a
 * named feature that the UI shows to the user. It never fetches the URL, so it
 * cannot be used as a proxy and cannot be tricked into touching an internal host.
 *
 * The weights are hand-tuned from documented phishing URL characteristics
 * (IP-literal hosts, punycode, brand-in-subdomain, credential paths, risky TLDs,
 * shorteners, executable downloads). They are not a trained model, and the
 * result says so.
 */

const BRANDS = [
  "paypal", "apple", "icloud", "microsoft", "office365", "outlook", "google", "gmail",
  "amazon", "netflix", "whatsapp", "facebook", "instagram", "linkedin", "twitter",
  "binance", "coinbase", "metamask", "vodafone", "orange", "etisalat", "instapay",
  "banquemisr", "nbe", "cib", "hsbc", "barclays", "dhl", "fedex", "aramex", "steam",
];

const SUSPICIOUS_TLDS = new Set([
  "zip", "mov", "top", "xyz", "click", "link", "live", "rest", "cam", "buzz", "monster",
  "quest", "lol", "icu", "tk", "ml", "ga", "cf", "gq", "work", "support", "fit", "cyou",
  "sbs", "cfd", "bond", "autos", "beauty", "makeup", "skin",
]);

const SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "cutt.ly", "shorturl.at",
  "rb.gy", "buff.ly", "rebrand.ly", "t.ly", "tiny.cc",
]);

const CREDENTIAL_WORDS = [
  "login", "signin", "sign-in", "verify", "verification", "secure", "security", "account",
  "update", "confirm", "password", "wallet", "billing", "payment", "otp", "code", "unlock",
  "recover", "support", "invoice", "delivery", "track",
];

const DOWNLOAD_EXTENSIONS = [".exe", ".scr", ".apk", ".msi", ".bat", ".vbs", ".js", ".jar", ".zip", ".rar", ".iso"];

const TRUSTED_EXACT = new Set([
  "google.com", "www.google.com", "apple.com", "www.apple.com", "microsoft.com", "www.microsoft.com",
  "paypal.com", "www.paypal.com", "amazon.com", "www.amazon.com", "facebook.com", "www.facebook.com",
  "instagram.com", "www.instagram.com", "whatsapp.com", "web.whatsapp.com", "netflix.com",
  "github.com", "wikipedia.org", "gov.eg", "nbe.com.eg", "banquemisr.com", "cibeg.com",
]);

/** Signals serious enough to decide the verdict without help from the sum. */
const DECISIVE_CODES = new Set([
  "lookalike-brand",
  "brand-not-registrable",
  "ip-host",
  "punycode",
  "download",
  "userinfo",
]);

export type UrlAnalysis = DetectionResult & {
  normalized: string | null;
  host: string | null;
  valid: boolean;
  error?: string;
};

function normalize(input: string) {
  const trimmed = input.trim();
  if (!trimmed) return { error: "Enter a link to check." as const };
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (!["http:", "https:"].includes(url.protocol)) {
      return { error: "Only http and https links can be checked." as const };
    }
    if (!url.hostname.includes(".")) {
      return { error: "That does not look like a complete domain name." as const };
    }
    return { url };
  } catch {
    return { error: "That link could not be parsed. Check for a typo." as const };
  }
}

export function analyzeUrl(input: string): UrlAnalysis {
  const parsed = normalize(input);
  if ("error" in parsed) {
    return {
      score: 0,
      verdict: "safe",
      reasons: [],
      signals: {},
      model: "url-rules-v1",
      valid: false,
      error: parsed.error,
      normalized: null,
      host: null,
    };
  }

  const url = parsed.url;
  const host = url.hostname.toLowerCase();
  const path = `${url.pathname}${url.search}`;
  const reasons: Reason[] = [];
  const add = (code: string, label: string, detail: string, weight: number) => {
    reasons.push({ code, label, detail, weight });
  };

  const labels = host.split(".");
  const tld = labels.at(-1) ?? "";
  const registrable = labels.slice(-2).join(".");
  const subdomains = labels.slice(0, -2);

  // --- host level ---------------------------------------------------------
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":");
  if (isIp) {
    add("ip-host", "Raw IP address instead of a domain", "Legitimate services publish a name, not an address.", DECISIVE_WEIGHT);
  }

  if (host.startsWith("xn--") || host.includes(".xn--")) {
    add("punycode", "Encoded international characters", "Punycode often hides a look-alike letter in a familiar name.", DECISIVE_WEIGHT);
  }

  const nonAscii = /[^\x00-\x7F]/.test(host);
  if (nonAscii) {
    add("unicode-host", "Non-ASCII characters in the domain", "Mixed scripts are used to imitate a brand's spelling.", 15);
  }

  if (SUSPICIOUS_TLDS.has(tld)) {
    add("risky-tld", `Risky top-level domain (.${tld})`, "This TLD is cheap and heavily used in phishing campaigns.", 18);
  }

  // Look-alike spelling: paypa1, micros0ft, app1e. Digits standing in for letters.
  const deleet = host.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s").replace(/4/g, "a");
  const lookalike = BRANDS.find((name) => deleet.includes(name) && !host.includes(name));
  if (lookalike) {
    add(
      "lookalike-brand",
      `Look-alike spelling of "${lookalike}"`,
      `The host uses characters that read as ${lookalike} but is a different domain (${registrable}).`,
      DECISIVE_WEIGHT,
    );
  }

  const brand = BRANDS.find((name) => host.includes(name));
  if (brand && !registrable.startsWith(`${brand}.`)) {
    add(
      "brand-not-registrable",
      `"${brand}" is not the real domain`,
      `The name appears in the subdomain or a modified domain, but the registered domain is ${registrable}.`,
      DECISIVE_WEIGHT,
    );
  }

  if (subdomains.length >= 4) {
    add("deep-subdomain", "Unusually deep subdomain chain", `${subdomains.length} levels before the real domain.`, 10);
  }

  const hyphenCount = (host.match(/-/g) ?? []).length;
  if (hyphenCount >= 3) {
    add("many-hyphens", "Many hyphens in the host", "Long hyphenated hosts are a common look-alike pattern.", 8);
  }

  const digitCount = (host.match(/\d/g) ?? []).length;
  if (digitCount >= 4 && !isIp) {
    add("digits-in-host", "Several digits in the host name", "Brands rarely put four or more digits in their domain.", 10);
  }

  if (host.length > 32) {
    add("long-host", "Very long host name", `${host.length} characters.`, 8);
  }

  if (SHORTENERS.has(registrable)) {
    add("shortener", "Link shortener", "The real destination is hidden until you open it.", 14);
  }

  if (url.username || url.password) {
    add("userinfo", "Credentials embedded in the URL", "Text before the @ sign can disguise the real host.", DECISIVE_WEIGHT);
  }

  if (input.includes("@") && !url.username) {
    add("at-sign", "@ sign in the address", "A classic trick to make the address look like a different host.", 12);
  }

  if (url.port && !["80", "443", ""].includes(url.port)) {
    add("odd-port", `Non-standard port ${url.port}`, "Normal websites use 443 (https) or 80 (http).", 12);
  }

  // --- path level ---------------------------------------------------------
  const credentialHits = CREDENTIAL_WORDS.filter((word) => `${host}${path}`.toLowerCase().includes(word));
  if (credentialHits.length) {
    add(
      "credential-words",
      "Sign-in or payment wording in the address",
      `Contains: ${credentialHits.slice(0, 4).join(", ")}.`,
      Math.min(credentialHits.length * 8, 18),
    );
  }

  if (/\/\/|\/\/\//.test(url.pathname.slice(1))) {
    add("double-slash", "Repeated slashes in the path", "Often used to hide the real path from a quick glance.", 8);
  }

  const percentCount = (path.match(/%[0-9a-f]{2}/gi) ?? []).length;
  if (percentCount >= 4) {
    add("encoded-path", "Heavily encoded path", `${percentCount} percent-encoded characters.`, 10);
  }

  const download = DOWNLOAD_EXTENSIONS.find((ext) => url.pathname.toLowerCase().endsWith(ext));
  if (download) {
    add("download", `Direct download of a ${download} file`, "Opening it can run code on your device.", DECISIVE_WEIGHT);
  }

  if (url.protocol === "http:") {
    add("no-tls", "No encryption (http)", "Anything typed on the page travels in clear text.", 6);
  }

  if (input.length > 120) {
    add("long-url", "Very long address", `${input.length} characters, which makes the real host hard to read.`, 6);
  }

  // --- trust signals ------------------------------------------------------
  if (TRUSTED_EXACT.has(host)) {
    return {
      score: 2,
      verdict: "safe",
      reasons: [
        {
          code: "known-domain",
          label: "Exact match to a well-known domain",
          detail: `${host} is on the short allow-list of domains this scanner recognises exactly.`,
          weight: 0,
        },
        ...reasons,
      ],
      signals: { host, registrable, tld, allowListed: true },
      model: "url-rules-v1",
      decisive: [],
      floorApplied: false,
      normalized: url.toString(),
      host,
      valid: true,
    };
  }

  const positive = reasons.reduce((sum, reason) => sum + reason.weight, 0);
  const relief = (url.protocol === "https:" ? 6 : 0) + (registrable.length <= 20 && hyphenCount === 0 && digitCount <= 1 ? 4 : 0);
  const raw = Math.max(0, positive - relief);
  const decisive = reasons.filter((reason) => DECISIVE_CODES.has(reason.code)).map((reason) => reason.code);
  const { score, floorApplied } = finalScore(raw, decisive.length, reasons.length - decisive.length);

  return {
    score,
    verdict: verdictFor(score),
    decisive,
    floorApplied,
    reasons: reasons.sort((a, b) => b.weight - a.weight),
    signals: {
      host,
      registrable,
      tld,
      subdomainDepth: subdomains.length,
      hyphenCount,
      digitCount,
      length: input.length,
      https: url.protocol === "https:",
      credentialWords: credentialHits.length,
    },
    model: "url-rules-v1",
    normalized: url.toString(),
    host,
    valid: true,
  };
}
