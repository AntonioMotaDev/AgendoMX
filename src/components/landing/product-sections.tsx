import { landingCopy as c } from "@/lib/copy/landing";
import { PhoneProfile, SlotsMock, ThemeSwatches, TimelineMock } from "./mockups";
import { Container, Eyebrow, ExampleTag, SectionTitle } from "./ui";

export function Themes() {
  return (
    <section id={c.themes.id} className="scroll-mt-16 bg-l-deep py-20 sm:py-28">
      <Container className="grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col items-center gap-4 lg:order-2 lg:col-span-5 lg:col-start-8">
          <PhoneProfile
            theme="bloom"
            label={c.themes.phoneLabel}
            name="Salón Lirio"
            kind="Salón de belleza · Ejemplo"
            initials="SL"
            services={[
              { name: "Corte y peinado", meta: "60 min · $350" },
              { name: "Uñas en gel", meta: "90 min · $450" },
              { name: "Tinte completo", meta: "2 h · desde $800" },
            ]}
          />
          <ExampleTag className="text-ink/70" />
        </div>
        <div className="lg:order-1 lg:col-span-6">
          <Eyebrow className="text-brand-ink">{c.themes.eyebrow}</Eyebrow>
          <SectionTitle className="mt-4">{c.themes.title}</SectionTitle>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/80">{c.themes.body}</p>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-ink/70">{c.themes.linkLabel}</p>
          <p className="mt-1 break-all font-display text-2xl font-medium tracking-tight sm:text-3xl">{c.themes.linkExample}</p>
          <div className="mt-8">
            <ThemeSwatches names={c.themes.names} />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function Booking() {
  return (
    <section className="bg-l-night py-20 text-l-on-night sm:py-28">
      <Container className="grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <Eyebrow className="text-brand">{c.booking.eyebrow}</Eyebrow>
          <SectionTitle className="mt-4">{c.booking.title}</SectionTitle>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-l-on-night-muted">{c.booking.body}</p>
          <div className="mt-8 max-w-lg border-l-2 border-brand pl-5">
            <p className="font-display text-2xl font-medium tracking-tight">{c.booking.rule.title}</p>
            <p className="mt-2 leading-relaxed text-l-on-night-muted">{c.booking.rule.body}</p>
          </div>
        </div>
        <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:col-start-8">
          <SlotsMock label={c.booking.mockLabel} />
          <ExampleTag className="text-l-on-night-muted" />
        </div>
      </Container>
    </section>
  );
}

export function PanelSection() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-col items-start gap-4 lg:order-2 lg:col-span-5 lg:col-start-8">
          <TimelineMock label={c.panel.mockLabel} />
          <ExampleTag className="text-ink-muted" />
        </div>
        <div className="lg:order-1 lg:col-span-6">
          <Eyebrow className="text-brand-ink">{c.panel.eyebrow}</Eyebrow>
          <SectionTitle className="mt-4">{c.panel.title}</SectionTitle>
          <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {c.panel.items.map((item) => (
              <div key={item.title}>
                <dt className="font-display text-2xl font-medium tracking-tight">{item.title}</dt>
                <dd className="mt-2 leading-relaxed text-ink/80">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
