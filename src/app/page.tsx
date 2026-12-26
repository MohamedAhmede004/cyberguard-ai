import type { Metadata } from "next";

import { CtaSection } from "@/components/marketing/cta-section";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { LiveDetection } from "@/components/marketing/live-detection";
import { SecuritySection } from "@/components/marketing/security-section";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export const metadata: Metadata = {
  title: "CyberGuard AI - your intelligent digital security companion",
  description:
    "Check suspicious links, emails and live calls. Get a 0-100 risk score, the reasons behind it, and the next step that helps.",
};

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <FeatureGrid />
        <HowItWorks />
        <LiveDetection />
        <SecuritySection />
        <CtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
