import { SectionHeading } from "@/components/marketing/section-heading";
import { howItWorks } from "@/lib/site";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 border-t border-line py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps, no jargon"
          body="You do not need to understand the model to use the answer. The reasoning is always shown next to the score."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {howItWorks.map((item, index) => (
            <div key={item.step} className="relative">
              <div className="h-full rounded-2xl border border-line bg-surface/50 p-6">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] font-semibold tracking-widest text-primary-soft">
                    {item.step}
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-r from-primary/40 to-transparent" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-[17px] font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{item.body}</p>
              </div>
              {index < howItWorks.length - 1 ? (
                <span
                  className="absolute -right-2 top-1/2 hidden size-1.5 -translate-y-1/2 rounded-full bg-primary/50 md:block"
                  aria-hidden="true"
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
