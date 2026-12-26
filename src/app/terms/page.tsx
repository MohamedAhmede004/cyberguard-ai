import type { Metadata } from "next";

import { LegalSection, PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms that apply to a CyberGuard AI account.",
};

export default function TermsPage() {
  return (
    <PageShell
      eyebrow="Terms"
      title="Terms of use"
      intro="These terms keep the service usable for everyone and set expectations honestly: CyberGuard AI helps you judge risk, it does not replace your own judgement or a professional security response."
      updated="December 2026"
    >
      <LegalSection title="Your account">
        <p>
          You need an accurate email address and a password you do not reuse elsewhere. You are responsible for
          what happens under your account. One person, one account: do not share credentials or resell access.
        </p>
      </LegalSection>

      <LegalSection title="Acceptable use">
        <ul className="list-disc space-y-2 pl-5">
          <li>Use the tools to check content that concerns you or that you are authorised to analyse.</li>
          <li>Do not use the service to attack, scan or probe systems you do not own.</li>
          <li>Do not upload other people&apos;s private data without a lawful reason.</li>
          <li>Do not attempt to bypass rate limits, access controls or quotas.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Results are advisory">
        <p>
          Every verdict is a best-effort assessment with its reasons shown. A &quot;safe&quot; result is not a
          guarantee, and a &quot;phishing&quot; result is not proof of a crime. Decisions you take on the basis of
          a result remain yours.
        </p>
      </LegalSection>

      <LegalSection title="Availability">
        <p>
          The service runs on free-tier infrastructure. It may be rate limited, paused, or briefly unavailable
          while a quota resets. When a check cannot be completed, the interface says so rather than returning a
          made-up answer.
        </p>
      </LegalSection>

      <LegalSection title="Ending use">
        <p>
          You can stop using the service and delete your account at any time. Access may be suspended for abuse of
          the rules above, and where possible you will be told why.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          CyberGuard AI is a graduation project built by Mohamed Ahmed. Questions about these terms can go to the
          contact details published with the project repository.
        </p>
      </LegalSection>
    </PageShell>
  );
}
