# CyberGuard AI - six-minute demo

Run this on a laptop with the dev server already started (`npm run dev`) and a browser signed in. Have the
Supabase dashboard open in a second tab if you want to show the rows.

---

## 0. Before the committee arrives (2 minutes, alone)

- [ ] `npm run dev` is running and `http://localhost:3000` loads.
- [ ] You are signed in with your own account (not a test one).
- [ ] At least one saved check exists, so the dashboard is not empty.
- [ ] Microphone permission is already granted for localhost (start and stop a listening session once).
- [ ] If the room has no working microphone, have the typed-transcript path ready - it produces the same analysis.

---

## 1. The problem, in one sentence (30 seconds)

> "Most people who get scammed did not ignore a warning - they never got one they could understand. CyberGuard AI
> gives a score, the reasons behind it, and the next step, in plain language."

Open `/` and scroll once, slowly: hero, the four tools, the live-detection section, the security section.

---

## 2. Account and dashboard (45 seconds)

1. Sign in at `/login`.
2. Land on `/dashboard`. Point at the numbers: "these are rows in Postgres, not placeholders".
3. Point at the sidebar: "every tool lives here; the assistant writes nothing to the database, and its card says
   so".

---

## 3. The URL scanner (1 minute)

1. Go to **Website Scanner**.
2. Paste `http://secure-login.paypa1-verify.com/verify`.
3. Click **Run the check**.
4. Read the result out loud: "52 out of 100, high risk, because the brand is spelled with a digit, because the
   address asks for a sign-in, and because there is no encryption."
5. Say: "it never opened that link. It only read the address, so a malicious site cannot reach the network this
   runs on."
6. Point at the VirusTotal line: "no report exists for this URL yet, so the verdict is from our own model - the
   page says that instead of pretending an external service agreed."
7. Click **Save to history**.

---

## 4. The email analyzer (45 seconds)

1. Go to **Email Analyzer**.
2. Subject `Urgent: verify your account`, sender `security@paypa1-support.com`, body:
   > Dear customer, your account will be suspended. Verify your account and enter your card details here:
   > http://paypa1-verify.com/login
3. Run it. Point at the separate reasons: urgency, threat of suspension, credential request, sender mismatch, and
   the scored link.
4. Say: "each reason is a named pattern with a weight, not a black box."

---

## 5. The live call detector (1 minute)

1. Go to **Scam Call Detector**.
2. Click **Start listening** and say, in a normal voice:
   > "Hello, I am calling from your bank security department. We detected a suspicious transfer. Read me the six
   > digit code we just sent to your phone and I will stop it."
3. Watch the transcript fill and the risk climb.
4. Click **Stop listening**, then **Analyse the call**.
5. Point at: one-time code (+40), bank impersonation (+30), high risk.
6. Say: "the audio never leaves the browser. Only text is stored, and only if the user saves it."

If the microphone is unavailable: type the same sentence into "Or type what the caller said" and run the
analysis. Say plainly: "this browser has no speech engine in this environment, so I am using the typed path; the
detection is identical."

---

## 6. The assistant (1 minute)

1. Go to **AI Security Assistant**.
2. Ask `I clicked a link and I transferred the money`.
3. Point at the red urgent block first: "before anything else, the money path - call the bank, report it, keep
   the evidence - and it says this page cannot confirm it happened."
4. Then the playbook: steps, do-nots, when to escalate, and the sources.
5. Ask something unrelated, for example `what is the weather tomorrow`. It says it is not sure instead of
   inventing an answer. That is the point.

---

## 7. History and privacy (45 seconds)

1. Go to **My History**. Show the saved rows and delete one.
2. Open a second browser profile, sign in as a different account, and show `/history` is empty.
3. Say: "Row Level Security enforces that in the database, not just in the interface."

---

## 8. Close (30 seconds)

> "Everything here runs on free tiers: Vercel Hobby for hosting, Supabase Free for auth and Postgres, and an
> optional VirusTotal key for reputation. The detection is local and explainable, the assistant refuses to guess,
> and the app says when a service is not configured instead of faking it."

---

## Questions to expect

- **"Is this AI?"** The detectors are rule-based models with weighted, named features; the assistant is retrieval
  over reviewed playbooks. No generative model produces a verdict, and the app says so. That is deliberate: an
  unexplainable security verdict is worse than no verdict.
- **"What if it is wrong?"** Every result is advisory, shows its reasons, and the interface never claims a site is
  guaranteed safe.
- **"How is my data protected?"** RLS on every table, server-only keys, httpOnly session cookies, no audio stored.
- **"What would you do next?"** Train the URL classifier on a labelled phishing corpus, add Safe Browsing when a
  key exists, and add account deletion in the UI.
