import type { LucideIcon } from "lucide-react";
import {
  AudioLines,
  BookOpenCheck,
  Bot,
  Globe2,
  MailCheck,
  ShieldCheck,
} from "lucide-react";

export const siteConfig = {
  name: "CyberGuard AI",
  tagline: "Your intelligent digital security companion",
  description:
    "CyberGuard AI checks suspicious calls, links and emails, explains the risk in plain language, and tells you what to do next. Private accounts, private history.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export type Feature = {
  id: string;
  title: string;
  href: string;
  description: string;
  icon: LucideIcon;
  tag: string;
  status: "live" | "building" | "planned";
};

export const features: Feature[] = [
  {
    id: "call",
    title: "Live scam call detector",
    href: "/call-detector",
    description:
      "Start listening and CyberGuard transcribes the call as it happens, flags OTP requests, bank impersonation and pressure tactics, and keeps a running risk score.",
    icon: AudioLines,
    tag: "Real-time",
    status: "building",
  },
  {
    id: "url",
    title: "Website & URL scanner",
    href: "/scanner",
    description:
      "Paste any link before you open it. CyberGuard reads the URL itself (host, punycode, look-alike patterns) and scores it Safe, Suspicious or Phishing with the reasons spelled out.",
    icon: Globe2,
    tag: "Scanner",
    status: "building",
  },
  {
    id: "email",
    title: "Email phishing analyzer",
    href: "/email-analyzer",
    description:
      "Paste the message, the sender and the subject. It finds urgency and manipulation language, checks embedded links and explains exactly which patterns tripped the result.",
    icon: MailCheck,
    tag: "Analyzer",
    status: "building",
  },
  {
    id: "assistant",
    title: "AI security assistant",
    href: "/assistant",
    description:
      "Ask what to do after a wrong click, a leaked code or a suspicious attachment. Answers come from a reviewed playbook library, and it says when it is not sure.",
    icon: Bot,
    tag: "Assistant",
    status: "building",
  },
  {
    id: "awareness",
    title: "Awareness center",
    href: "/awareness",
    description:
      "Short, practical guides on phishing, password hygiene, social engineering, online scams and recovering from an account takeover.",
    icon: BookOpenCheck,
    tag: "Learn",
    status: "building",
  },
  {
    id: "privacy",
    title: "Private by design",
    href: "/security",
    description:
      "Every row is scoped to your account by Postgres Row Level Security. Your analysis history is yours alone, and you can delete it at any time.",
    icon: ShieldCheck,
    tag: "Privacy",
    status: "live",
  },
];

export const howItWorks = [
  {
    step: "01",
    title: "Describe what you have",
    body: "A link you were sent, the text of an email, or a call you are on right now. No account details and no passwords needed.",
  },
  {
    step: "02",
    title: "CyberGuard reads the signals",
    body: "Text and URL features are scored by the classifier, then cross-checked against threat intelligence where it is available and within quota.",
  },
  {
    step: "03",
    title: "You get a verdict and a next step",
    body: "A 0-100 risk score, the plain-language reasons behind it, and the specific actions that help: block, report, change, or nothing at all.",
  },
];

export const trustPoints = [
  {
    title: "Row Level Security on every table",
    body: "Postgres policies scope each query to the signed-in user, so history cannot leak between accounts even if an API call is wrong.",
  },
  {
    title: "Keys stay on the server",
    body: "Threat-intelligence and AI keys live in server environment variables. The browser only ever holds the public anon key.",
  },
  {
    title: "No silent data collection",
    body: "Audio is processed in your browser and is not stored. Analysis history is saved only for signed-in users, and you can delete it.",
  },
  {
    title: "Honest about limits",
    body: "No detector is perfect. Results are advisory, every verdict shows its reasons, and the assistant says when it does not know.",
  },
];
