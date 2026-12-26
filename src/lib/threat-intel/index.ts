/**
 * Optional external reputation lookups.
 *
 * Both services are optional by design: with no key in the environment the
 * status says "not configured" and the local detection result stands on its
 * own. No key is ever sent to the browser.
 */

export type IntelStatus = {
  service: string;
  status: "checked" | "queued" | "skipped" | "error";
  detail: string;
  score?: number;
  link?: string;
  malicious?: number;
  suspicious?: number;
  harmless?: number;
  undetected?: number;
  lastAnalysisAt?: string | null;
};

/** The free tier allows 4 lookups a minute; keep at least this gap between them. */
const MIN_GAP_MS = 15_500;
let lastRequestAt = 0;

async function throttle() {
  const wait = Math.max(0, lastRequestAt + MIN_GAP_MS - Date.now());
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  lastRequestAt = Date.now();
}

const VT_KEY = (process.env.VIRUSTOTAL_API_KEY ?? "").trim();
const GSB_KEY = (process.env.GOOGLE_SAFE_BROWSING_API_KEY ?? process.env.GSB_API_KEY ?? "").trim();

const cache = new Map<string, { at: number; value: IntelStatus }>();
const CACHE_MS = 10 * 60 * 1000;

export function threatIntelStatus(): IntelStatus[] {
  return [
    {
      service: "VirusTotal",
      status: "skipped",
      detail: VT_KEY
        ? "Configured. Checked for links only; free tier allows 4 requests/minute and 500/day."
        : "Not configured. Add VIRUSTOTAL_API_KEY on the server to add link reputation.",
    },
    {
      service: "Google Safe Browsing",
      status: "skipped",
      detail: GSB_KEY
        ? "Configured. Checked for links only."
        : "Not configured. Needs a Google Cloud API key; the local model works without it.",
    },
  ];
}

function vtId(url: string) {
  return Buffer.from(url).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function checkUrlReputation(url: string): Promise<IntelStatus | null> {
  if (!VT_KEY) return null;

  const cached = cache.get(url);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

  try {
    await throttle();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(`https://www.virustotal.com/api/v3/urls/${vtId(url)}`, {
      headers: { "x-apikey": VT_KEY, accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (response.status === 404) {
      // No report exists: submit the link so the next check has data. The
      // submission is a POST to /urls with a form body, which is the documented
      // way to queue a URL for analysis.
      await throttle();
      const submit = await fetch("https://www.virustotal.com/api/v3/urls", {
        method: "POST",
        headers: { "x-apikey": VT_KEY, "content-type": "application/x-www-form-urlencoded" },
        body: `url=${encodeURIComponent(url)}`,
        cache: "no-store",
      });
      const value: IntelStatus = submit.ok
        ? {
            service: "VirusTotal",
            status: "queued",
            detail:
              "No report existed, so this link was submitted to VirusTotal for analysis. Reports usually appear within a minute; the verdict below is from the local model until then.",
            link: `https://www.virustotal.com/gui/url/${vtId(url)}`,
          }
        : {
            service: "VirusTotal",
            status: "error",
            detail: `No report existed and the submission was refused (HTTP ${submit.status}). The verdict below is from the local model.`,
          };
      // Cache the "queued" answer only briefly so a re-check can pick up the report.
      cache.set(url, { at: Date.now() - CACHE_MS + 60_000, value });
      return value;
    }

    if (!response.ok) {
      const value: IntelStatus = {
        service: "VirusTotal",
        status: "error",
        detail:
          response.status === 429
            ? "VirusTotal rate limit reached (4/minute on the free tier). The local result stands."
            : `VirusTotal returned HTTP ${response.status}. The local result stands.`,
      };
      cache.set(url, { at: Date.now(), value });
      return value;
    }

    const json = (await response.json()) as {
      data?: { attributes?: { last_analysis_stats?: Record<string, number> } };
    };
    const attributes = (json.data?.attributes ?? {}) as {
      last_analysis_stats?: Record<string, number>;
      last_analysis_date?: number;
    };
    const stats = attributes.last_analysis_stats ?? {};
    const malicious = stats.malicious ?? 0;
    const suspicious = stats.suspicious ?? 0;
    const harmless = stats.harmless ?? 0;
    const undetected = stats.undetected ?? 0;
    const total = malicious + suspicious + harmless + undetected;
    const lastAnalysisAt = attributes.last_analysis_date
      ? new Date(attributes.last_analysis_date * 1000).toISOString()
      : null;
    const when = lastAnalysisAt ? new Date(lastAnalysisAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "an unknown time";

    const value: IntelStatus = {
      service: "VirusTotal",
      status: "checked",
      detail: `${malicious} of ${total} engines flagged this link as malicious and ${suspicious} as suspicious (${harmless} harmless, ${undetected} undetected). Last analysed ${when}.`,
      score: total ? Math.min(100, Math.round(((malicious + suspicious * 0.5) / total) * 100)) : 0,
      malicious,
      suspicious,
      harmless,
      undetected,
      lastAnalysisAt,
      link: `https://www.virustotal.com/gui/url/${vtId(url)}`,
    };
    cache.set(url, { at: Date.now(), value });
    return value;
  } catch {
    return {
      service: "VirusTotal",
      status: "error",
      detail: "VirusTotal could not be reached. The local result stands.",
    };
  }
}


/**
 * Google Safe Browsing, second opinion next to VirusTotal.
 *
 * Google's terms for this API require that any warning derived from it carries
 * the notice "Advisory provided by Google" with a link to the advisory page, and
 * that the wording stays "suspected" rather than "confirmed": the lists are
 * Google's opinion, not a verdict this app can verify.
 */
export async function checkSafeBrowsing(url: string): Promise<IntelStatus | null> {
  if (!GSB_KEY) return null;

  const cached = cache.get(`gsb:${url}`);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${GSB_KEY}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: controller.signal,
      cache: "no-store",
      body: JSON.stringify({
        client: { clientId: "cyberguard-ai", clientVersion: "1.0.0" },
        threatInfo: {
          threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: [{ url }],
        },
      }),
    });
    clearTimeout(timer);

    const advisory = `https://transparencyreport.google.com/safe-browsing/search?url=${encodeURIComponent(url)}`;

    if (!response.ok) {
      const value: IntelStatus = {
        service: "Google Safe Browsing",
        status: "error",
        detail:
          response.status === 400
            ? "Google Safe Browsing rejected the request (400). The other results stand."
            : `Google Safe Browsing returned HTTP ${response.status}. The other results stand.`,
        link: advisory,
      };
      cache.set(`gsb:${url}`, { at: Date.now(), value });
      return value;
    }

    const json = (await response.json()) as { matches?: { threatType?: string }[] };
    const matches = json.matches ?? [];
    const types = [...new Set(matches.map((match) => match.threatType ?? "UNKNOWN"))];

    const value: IntelStatus = matches.length
      ? {
          service: "Google Safe Browsing",
          status: "checked",
          detail: `Google's lists mark this link as a suspected ${types.join(", ").toLowerCase().replace(/_/g, " ")} page. This is an advisory, not a confirmation. Advisory provided by Google.`,
          link: advisory,
        }
      : {
          service: "Google Safe Browsing",
          status: "checked",
          detail: "Google Safe Browsing has no advisory for this link. Advisory provided by Google.",
          link: advisory,
        };
    cache.set(`gsb:${url}`, { at: Date.now(), value });
    return value;
  } catch {
    return {
      service: "Google Safe Browsing",
      status: "error",
      detail: "Google Safe Browsing could not be reached. The other results stand.",
    };
  }
}
