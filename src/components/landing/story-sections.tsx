import { landingCopy as c } from "@/lib/copy/landing";
import { ChatMock } from "./mockups";
import { Container, Eyebrow, ExampleTag, SectionTitle } from "./ui";
import { cn } from "@/lib/utils";

export function Problem() {
  return (
    <section className="bg-l-deep py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <Eyebrow className="text-brand-ink">{c.problem.eyebrow}</Eyebrow>
          <SectionTitle className="mt-4">{c.problem.title}</SectionTitle>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/80">{c.problem.body}</p>
          <p className="mt-6 max-w-lg text-lg font-semibold leading-relaxed">{c.problem.closing}</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <ChatMock label={c.problem.mockLabel} messages={c.problem.chat} />
          <ExampleTag className="mt-4 text-ink/70" />
        </div>
      </Container>
    </section>
  );
}

const offsets = ["lg:ml-0", "lg:ml-24", "lg:ml-48"] as const;

export function Steps() {
  return (
    <section id={c.steps.id} className="scroll-mt-16 py-20 sm:py-28">
      <Container>
        <Eyebrow className="text-brand-ink">{c.steps.eyebrow}</Eyebrow>
        <SectionTitle className="mt-4 max-w-2xl">{c.steps.title}</SectionTitle>
        <ol className="mt-14 space-y-12 lg:space-y-14">
          {c.steps.items.map((step, i) => (
            <li key={step.n} className={cn("grid max-w-2xl grid-cols-[auto_1fr] items-baseline gap-x-6 sm:gap-x-9", offsets[i])}>
              <span aria-hidden="true" className="font-display text-[5.5rem] font-medium leading-[0.8] tracking-tighter text-brand sm:text-[7.5rem]">{step.n}</span>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-lg leading-relaxed text-ink/80">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
