"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  BookOpenCheck,
  Bot,
  Globe2,
  History,
  LayoutDashboard,
  LogOut,
  MailCheck,
  Menu,
  Settings,
  X,
} from "lucide-react";

import { signOutAction } from "@/app/actions/auth";
import { Logo, LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const primary = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/call-detector", label: "Scam Call Detector", icon: AudioLines },
  { href: "/scanner", label: "Website Scanner", icon: Globe2 },
  { href: "/email-analyzer", label: "Email Analyzer", icon: MailCheck },
  { href: "/assistant", label: "AI Security Assistant", icon: Bot },
];

const library = [
  { href: "/history", label: "My History", icon: History },
  { href: "/awareness", label: "Security Awareness", icon: BookOpenCheck },
];

const account = [{ href: "/profile", label: "Profile Settings", icon: Settings }];

function NavLink({
  href,
  label,
  icon: Icon,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      prefetch={false}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors",
        active
          ? "bg-primary/[0.14] text-ink shadow-[inset_0_0_0_1px_rgba(124,92,252,0.28)]"
          : "text-muted hover:bg-white/[0.05] hover:text-ink",
      )}
    >
      <Icon
        className={cn("size-4 shrink-0 transition-colors", active ? "text-primary-soft" : "text-muted group-hover:text-ink/80")}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
    </Link>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-1 pt-1">
        <Logo />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto" aria-label="Workspace">
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">Workspace</p>
          {primary.map((item) => (
            <NavLink key={item.href} {...item} onNavigate={onNavigate} />
          ))}
        </div>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">Library</p>
          {library.map((item) => (
            <NavLink key={item.href} {...item} onNavigate={onNavigate} />
          ))}
        </div>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/60">Account</p>
          {account.map((item) => (
            <NavLink key={item.href} {...item} onNavigate={onNavigate} />
          ))}
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-muted transition-colors hover:bg-danger/[0.08] hover:text-danger"
            >
              <LogOut className="size-4 shrink-0" aria-hidden="true" />
              Logout
            </button>
          </form>
        </div>
      </nav>

      <div className="rounded-xl border border-line bg-surface/60 p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-ink/90">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          Private workspace
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">
          Every row is scoped to your account by Row Level Security.
        </p>
      </div>
    </div>
  );
}

export function AppShell({
  user,
  children,
}: {
  user: { email: string; name: string; initials: string };
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-surface/40 backdrop-blur-xl lg:block">
        <SidebarBody />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl">
          <div className="flex h-[64px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open navigation"
                className="grid size-10 place-items-center rounded-xl border border-line-strong text-ink"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>
              <LogoMark />
            </div>

            <div className="hidden items-center gap-2 text-[12.5px] text-muted lg:flex">
              <span className="rounded-full border border-line-strong bg-white/[0.03] px-2.5 py-1">
                Free plan
              </span>
              <span>Your checks are private to this account</span>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/profile"
                prefetch={false}
                className="flex items-center gap-2 rounded-full border border-line-strong bg-white/[0.03] py-1 pl-1 pr-3 transition-colors hover:border-primary/40"
              >
                <span className="grid size-7 place-items-center rounded-full bg-gradient-brand text-[11px] font-semibold text-white">
                  {user.initials}
                </span>
                <span className="hidden max-w-[170px] truncate text-[12.5px] text-ink/90 sm:block">{user.email}</span>
              </Link>
            </div>
          </div>
        </header>

        <main id="main" className="px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-surface">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-lg text-muted hover:bg-white/[0.06] hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
