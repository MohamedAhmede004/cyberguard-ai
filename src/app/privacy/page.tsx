import type { Metadata } from "next";

import { LegalSection, PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What CyberGuard AI collects, why, and how to remove it.",
};

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="Privacy"
      title="Privacy policy"
      intro="The short version: your account holds your email and your own checks. Nothing is sold, nothing is shared with advertisers, and you can delete your history whenever you want."
      updated="December 2026"
    >
      <LegalSection title="What we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Account data:</strong> full name, email address and authentication metadata held by Supabase
            Auth.
          </li>
          <li>
            <strong>Analysis data:</strong> the URL, email text or transcript you submit, the result, the score,
            the reasons and the timestamp.
          </li>
          <li>
            <strong>Technical data:</strong> standard server logs needed to run the service (request time, status
            code). These are kept by the hosting provider, not by the application.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What we do not collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>Audio recordings. The live detector transcribes in the browser and does not upload the audio.</li>
          <li>Passwords, one-time codes or card numbers. No tool asks for them, and the assistant refuses them.</li>
          <li>Contact lists, location history, or anything from other apps on your device.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Why we keep it">
        <p>
          History exists so you can see what you checked and notice a pattern, for example the same sender trying
          three times. It is also what the dashboard counts. Without an account there is no history at all.
        </p>
      </LegalSection>

      <LegalSection title="Who can see it">
        <p>
          You, and nobody else through the application. Row Level Security means a query only returns rows owned
          by the signed-in account. Database administrators of the Supabase project can access the database at the
          infrastructure level, as with any hosted database.
        </p>
      </LegalSection>

      <LegalSection title="Deleting your data">
        <p>
          You can delete a single history entry or your whole history from the dashboard once that stage ships.
          Deleting your account removes the account and its rows. If you need a deletion done before then, ask and
          it will be done manually.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          Only the session cookie issued by Supabase Auth is used, and it is required to stay signed in. There are
          no advertising or analytics cookies.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>
          If this policy changes, the date at the top changes with it. A material change will be announced in the
          product, not buried here.
        </p>
      </LegalSection>
    </PageShell>
  );
}
