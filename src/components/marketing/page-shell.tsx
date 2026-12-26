import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

export function PageShell({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="relative pb-24 pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10 grid-pattern" aria-hidden="true" />
        <div className="container-page">
          <header className="max-w-3xl border-b border-line pb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-soft">{eyebrow}</p>
            <h1 className="mt-3 font-display text-[2.2rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.8rem]">
              {title}
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">{intro}</p>
            {updated ? <p className="mt-4 text-[12px] text-muted/70">Last updated {updated}</p> : null}
          </header>

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
            <article className="max-w-3xl space-y-10">{children}</article>
            <aside className="hidden lg:block">
              <div className="sticky top-24 rounded-2xl border border-line bg-surface/40 p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/80">Questions</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                  This is a graduation project by Mohamed Ahmed. For anything about your data or the build, use
                  the contact on the profile page of the repository.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-[1.25rem] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
      <div className="space-y-3 text-[14px] leading-relaxed text-muted [&_li]:marker:text-muted/50 [&_strong]:font-medium [&_strong]:text-ink/90">
        {children}
      </div>
    </section>
  );
}
