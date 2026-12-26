# CyberGuard AI

Your intelligent digital security companion. A full-stack Next.js application where a person can create an
account, check a suspicious link, email or live call, read a plain-language explanation of the risk, and keep a
private history of what they checked.

Built as a graduation project with free-tier services only.

---

## What actually works today

| Area | State |
| --- | --- |
| Accounts: sign up, email verification, sign in, forgot/reset password, sign out | Working, against a live Supabase project |
| Protected dashboard with real counts, charts and recent activity | Working |
| URL scanner, email analyzer, live call detector, security assistant | Working, all four |
| Save a result to history, filter history, delete a row | Working |
| Awareness centre (ten guides with sources) | Working |
| Row Level Security on every table | Enabled and verified |
| VirusTotal link reputation | Optional; on when `VIRUSTOTAL_API_KEY` is set |
| Google Safe Browsing | Not implemented (needs a Google Cloud key); the UI says so |
| Vercel deployment | Config ready, not deployed |

---

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS 3.4 · shadcn/ui-style components on Radix · lucide-react ·
Recharts · Supabase (Auth + Postgres with RLS) via `@supabase/ssr` · zod · Node's built-in test runner.

---

## Quick start

```bash
npm install
cp .env.example .env.local     # fill in the Supabase values
npm run dev                    # http://localhost:3000
```

```bash
npm run build      # production build, includes lint and type check
npm run lint
npm run typecheck
npm test           # detector and assistant tests (node:test via tsx)
```

---

## Environment variables

| Variable | Required | Where it comes from | Notes |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase → Project Settings → Data API | Safe in the browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase → Project Settings → API Keys → anon public | Safe **only** because of RLS |
| `NEXT_PUBLIC_SITE_URL` | yes | You set it | `http://localhost:3000` locally, the Vercel URL in production. Used to build confirmation and reset links |
| `VIRUSTOTAL_API_KEY` | optional | virustotal.com → API key | **Server only.** Never prefix it with `NEXT_PUBLIC_` |
| `GOOGLE_SAFE_BROWSING_API_KEY` | optional | Google Cloud Console | Wired but not enabled; no key is set, so nothing calls it |

`.env.local` is git-ignored. Nothing secret is ever bundled into the browser: the only public values are the
Supabase URL, the anon key and the site URL.

### Free-tier limits that shaped the design

| Service | Free tier | How the app respects it |
| --- | --- | --- |
| Supabase | 500 MB database, 50k MAU, **built-in email sender limited to a few messages per hour** | Confirmation is left ON and never bypassed. Do not loop sign-up tests |
| VirusTotal | 4 requests/minute, 500/day, **Community terms exclude commercial use** | Links only, cached 10 minutes, one attempt per lookup, 8s timeout, 429 shown as a notice |
| Vercel Hobby | Non-commercial, 100 GB bandwidth | The project fits; the rate limiter is per-instance, see below |

---

## Supabase setup (once)

1. Create a free project at supabase.com.
2. **Apply the schema**: SQL Editor → New query → paste
   `supabase/migrations/20261226000000_init_schema.sql` → Run. It is idempotent.
3. **Redirect URLs**: Authentication → URL Configuration.
   - Site URL: `http://localhost:3000` (production: your Vercel URL)
   - Redirect URLs: `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`
4. **Email**: Authentication → Providers → Email → keep "Confirm email" ON.
5. Copy the Project URL and the anon key into `.env.local`.
6. Optional: regenerate the types from the live project
   `npx supabase gen types typescript --project-id <ref> --schema public > src/lib/supabase/database.types.ts`

### Verify the schema yourself

```sql
select tablename, rowsecurity from pg_tables where schemaname = 'public';
-- profiles and analyses must both be true

select tablename, policyname, cmd from pg_policies where schemaname = 'public' order by tablename, policyname;
-- 3 policies on profiles, 3 on analyses
```

### What the policies do

| Table | select | insert | update | delete |
| --- | --- | --- | --- | --- |
| `profiles` | own row | own row | own row | none (removed with the account) |
| `analyses` | own rows | own rows, `user_id = auth.uid()` | none (a saved result is immutable) | own rows |

`analysis_summary` is a view with `security_invoker = true`, so it runs with the caller's rights. A trigger
(`on_auth_user_created`) creates the profile row on sign-up, so the client is never trusted to do it.

---

## How the detection works

Four engines, all local, all explainable. No generative model is used anywhere in a verdict.

- **URL** (`src/lib/detection/url.ts`) — reads the address only; it never fetches the URL, so it cannot be used
  as a proxy or to reach an internal host. Signals: IP-literal host, punycode, look-alike spelling
  (`paypa1` → `paypal`), brand outside the registrable domain, risky TLD, shortener, credential wording, odd
  port, executable download, missing TLS, deep subdomain chains. Each signal carries a weight and the reasons are
  shown to the user. The verdict comes from the score band, and the card prints the band it used.
- **Email** (`email.ts`) — nine manipulation pattern groups in English and Arabic, shouting and punctuation,
  sender-versus-brand mismatch, reply-to mismatch, and every link scored with the URL model.
- **Call** (`call.ts`) — ten patterns (one-time code, password, bank impersonation, payment pressure, suspension
  threat, remote access, secrecy, urgency, prize, personal data), in English and Egyptian Arabic, matched after
  Arabic spelling normalization (hamza, diacritics, ta-marbuta) so a live transcript still hits. Scored per
  transcript segment and combined, and re-scored live as each finished line arrives.
- **Assistant** (`assistant.ts`) — ten reviewed playbooks, BM25 retrieval with Arabic normalisation, an abstain
  path below a score threshold, an ambiguous path when two playbooks are close, a refusal path for offensive
  requests, and an urgent block for money / card / code that respects negation.

### One scale: bands, weights, and why 79 is high risk

Every detector uses the same bands, printed on the result card next to the score:

| score | verdict |
| --- | --- |
| 0-39 | safe |
| 40-69 | suspicious |
| 70-100 | high risk |

The score is the sum of the signal weights, capped at 100, and **the verdict is read off the band alone**. There
is no separate override, so the number and the label cannot disagree.

A few signals are **decisive**. One of them alone scores **75 (high risk)**, because no legitimate caller or page
ever needs it; with any second signal behind it the score goes to **90**. Both stay inside the same bands, so the
verdict is still read off the number:

| detector | decisive signals |
| --- | --- |
| URL | look-alike brand spelling, brand outside the registrable domain, IP-literal host, punycode host, executable download, credentials in the URL |
| Email | a request for credentials or card data, a sender that lies about the brand it claims |
| Call | a one-time-code request, a password request, remote-access software, bank impersonation together with payment pressure |

The score is the sum of the weights, with the decisive floor applied on top: 75 for one decisive signal alone, 90
once anything else corroborates it. The card says which path produced the verdict:

> "Verdict from the score band: 0-39 safe, 40-69 suspicious, 70-100 high risk."

> "Score sums the signals, but the look-alike spelling of paypal is decisive on its own: a decisive signal scores
> 75, and with a second signal behind it 90. Both are high risk."

Main weights, so the number can be recomputed by hand:

- **URL**: decisive signals 75 (90 corroborated); risky TLD 18, credential wording 8 per word up to 18, shortener 14,
  unicode host 15, deep subdomain 10, many hyphens 8, digits in host 10, long host 8, `@` trick 12, odd port 12,
  repeated slashes 8, encoded path 10, no TLS 6, very long address 6. Relief: 6 for https, 4 for a short clean
  registrable domain.
- **Email**: credentials 75, sender-versus-brand mismatch 75; payment request 18, threat 16, urgency 14,
  secrecy 14, reward 12, authority 10, generic greeting 6, "click here" 6, shouting 6, exclamations 4, reply-to
  mismatch 16, and 45% of the riskiest embedded link's URL score.
- **Call**: OTP 75, password 75, remote access 75, card-number/PIN request 75, national-ID request 75; bank impersonation 40, payment pressure 40, personal data 24,
  suspension threat 22, secrecy 20, prize 16, urgency 14. The worst signal dominates and each additional distinct
  signal adds 35% of its weight, capped at 18.

Worked example: `http://secure-login.paypa1-verify.com/verify` scores **79** — look-alike "paypal" 55, sign-in
wording 18, no TLS 6 — and the card reads "Verdict from the score band".

The weights are relative, not probabilities: a 79 means "this much evidence", not "79% likely to be phishing".

### The live call demo (Arabic and English)

The call page has a language selector that sets `SpeechRecognition.lang` (`ar-EG` or `en-US`), defaulting to the
browser's language. Set it to the language the call is actually in; an Arabic call transcribed as English comes
out as nonsense and scores nothing.

Browser requirements, also printed on the page: Chrome or Edge, a secure page (https or localhost), and
microphone permission. The detector scores the transcript again as each finished line arrives, so the number
moves while the call is still going. Tested against Egyptian-Arabic lines: OTP request, bank impersonation,
payment pressure, suspension threat, secrecy, remote access and card-data requests all fire; the full
five-line scam script scores 95.

### Tests

```bash
npm test
```

27 tests cover the look-alike URL, the allow-listed domain, IP hosts, shorteners, executable downloads, invalid
input, a phishing email, a benign email, an OTP call, combined-signal weighting, a benign call, both edges of
each band (39/40 and 69/70), the decisive floor, a decisive signal alone versus corroborated, English and
Egyptian-Arabic retrieval, abstention, refusal, negation-aware urgent flags, and a structural check that every
playbook has steps and sources.

---

## Routes

Public: `/` · `/signup` · `/login` · `/forgot-password` · `/reset-password` · `/verify-email` · `/security` ·
`/privacy` · `/terms` · 404.

Signed in: `/dashboard` · `/scanner` · `/email-analyzer` · `/call-detector` · `/assistant` · `/history` ·
`/awareness` · `/profile`.

API: `POST /api/analyze` (url, email, call) and `POST /api/assistant`, both zod-validated and rate limited per
user (or per IP when signed out): 30/min for analysis, 20/min for the assistant.

---

## Deployment (Vercel Hobby)

1. Push the repository to GitHub.
2. Vercel → Add New Project → import the repo. Framework is detected as Next.js.
3. Set the environment variables for Production and Preview:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (= `https://<project>.vercel.app`),
   and optionally `VIRUSTOTAL_API_KEY`.
4. Deploy. Then add `https://<project>.vercel.app/auth/callback` to Supabase → Authentication → URL Configuration
   and set the Site URL to the same domain.
5. `vercel.json` pins functions to `fra1` (same region as the database) and sets `X-Frame-Options: DENY`,
   `X-Content-Type-Options: nosniff`, a referrer policy and `Permissions-Policy: microphone=(self)`.

---

## Security model

- **Passwords.** The app never stores one. The sign-up, sign-in and reset forms pass the password straight to
  Supabase Auth, which keeps it as a bcrypt hash with a per-user salt in its own `auth.users` table. This
  codebase reads that table nowhere: its own schema has 21 columns across `profiles`, `analyses` and
  `analysis_summary`, and none of them is password-like (checked against `information_schema` on the live
  project). There is no `console.*` call anywhere in `src/`, so nothing is logged, error messages are mapped to
  fixed text and never echo the input, no cookie or browser storage holds a password, and neither API route
  accepts one. A reset link carries a one-time token that `/auth/callback` exchanges for a session; the token is
  not logged and not stored.
- Sessions are httpOnly cookies refreshed by middleware; protected routes redirect to `/login?next=…`.
- Every query is filtered by `user_id` in the code **and** by RLS in the database.
- The URL scanner never fetches the submitted address (no SSRF surface).
- All form input is validated with zod on the client and again on the server.
- Results are rendered as text, never as HTML.
- API keys live in server-only environment variables.

---

## What is intentionally not implemented

- **A generative LLM answer, unless you add a key.** With no `GEMINI_API_KEY`, the assistant is retrieval over
  reviewed playbooks and nothing is sent anywhere. Add a free key from Google AI Studio
  (https://aistudio.google.com/apikey) as `GEMINI_API_KEY` and the model (`GEMINI_MODEL`, default
  `gemini-2.0-flash`) writes the reply; the urgent steps and the sources still come from the playbooks, and the
  page says before you ask that the question goes to Google's API. If the call fails the answer falls back to the
  playbooks silently.
- **Google Safe Browsing, unless you add a key.** With `GOOGLE_SAFE_BROWSING_API_KEY` set, the URL scanner also
  calls `threatMatches:find` and shows the result on its own line, next to VirusTotal. Google's terms are honoured
  in the UI: any warning from it carries "Advisory provided by Google" with a link to the advisory page, and the
  wording stays "suspected", never "confirmed". Without a key the scanner behaves exactly as before.
- **Audio storage.** The call detector uses the browser's own speech service, so in Chrome and Edge the audio
  goes to that vendor's service for transcription. This app records no audio, stores none and uploads none to
  our servers; only the transcript text is sent for scoring, and only the text you choose to save is kept.
- **A distributed rate limiter.** The limiter is in-memory and per-instance: it slows abuse on one serverless
  instance, it does not stop a determined attacker across many. A hosted Redis would fix it and is out of scope
  for the free tier.
- **Account deletion and email change from the UI.** Both exist in Supabase Auth; the app does not expose them
  yet. Deletion is done from the Supabase dashboard.
- **OAuth providers.** Email and password only.

---

## Project structure

```
src/
  app/
    (auth)/            signup, login, forgot, reset, verify-email + split-screen layout
    (app)/             dashboard, scanner, email-analyzer, call-detector, assistant, history, awareness, profile
    api/               analyze (url | email | call), assistant
    actions/           auth, profile, analyses (save, delete)
    auth/callback/     exchanges Supabase codes and token hashes for a session
  components/
    ui/                design-system primitives
    marketing/         landing page sections
    tools/             the four tool screens and the shared result card
    app/               sidebar shell, profile form, placeholder
  lib/
    detection/         url, email, call, assistant (pure, tested)
    supabase/          clients, config, middleware, database types
    data/              dashboard queries
    threat-intel/      optional VirusTotal
supabase/migrations/   the schema and its policies
tests/                 detector and assistant tests
scripts/               screenshot automation used during the build
```

---

## Demo

See `DEMO.md` for a six-minute walkthrough to run in front of a committee, including what to say and what to do
if the microphone is unavailable.
