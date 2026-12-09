import { Check } from "lucide-react";
import { landingCopy as c } from "@/lib/copy/landing";
import { PhoneProfile } from "./mockups";
import { SessionSwitch } from "./session-switch";
import { Container, ExampleTag, LandingButton } from "./ui";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Container className="grid gap-14 pb-20 pt-10 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-28 lg:pt-20">
        <div className="lg:col-span-7">
          <h1 className="font-display text-[3.1rem] font-medium leading-[0.96] tracking-[-0.035em] sm:text-[5rem] lg:text-[5.75rem]">
            {c.hero.lines.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
            <span className="l-accent block text-brand-ink">{c.hero.accent}</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink/80 sm:text-xl">{c.hero.sub}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <SessionSwitch
              guest={<LandingButton href="/registro" className="sm:min-w-[15rem]">{c.hero.cta}</LandingButton>}
              member={<LandingButton href="/app" className="sm:min-w-[15rem]">{c.hero.ctaPanel}</LandingButton>}
            />
            <LandingButton href={`#${c.themes.id}`} variant="outline">{c.hero.secondary}</LandingButton>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] font-medium text-ink/80">
            {c.hero.perks.map((perk) => (
              <li key={perk} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {perk}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-center gap-4 lg:col-span-5">
          <PhoneProfile
            theme="noir"
            label={c.hero.phoneLabel}
            name="Barbería Don Ruy"
            kind="Barbería · Ejemplo"
            initials="DR"
            services={[
              { name: "Corte de cabello", meta: "30 min · $150" },
              { name: "Corte + barba", meta: "45 min · $220" },
              { name: "Afeitado clásico", meta: "30 min · $120" },
            ]}
          />
          <ExampleTag className="text-ink-muted" />
        </div>
      </Container>
    </section>
  );
}
