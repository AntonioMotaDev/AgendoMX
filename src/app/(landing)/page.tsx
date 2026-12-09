import type { Metadata } from "next";
import { LandingHeader } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { Audience, Closing, Faq, NotDoing, Pilot } from "@/components/landing/closing-sections";
import { LandingFooter } from "@/components/landing/footer";
import { Booking, PanelSection, Themes } from "@/components/landing/product-sections";
import { Problem, Steps } from "@/components/landing/story-sections";
import { landingCopy } from "@/lib/copy/landing";

export const metadata: Metadata = {
  title: landingCopy.meta.title,
  description: landingCopy.meta.description,
  openGraph: { title: landingCopy.meta.title, description: landingCopy.meta.description, locale: "es_MX", type: "website" },
};

// Read per request because the footer's legal links follow a runtime switch (LEGAL_PUBLISHED); a prerendered
// page would freeze it at build time. The page does no data fetching, so this is cheap; revisit in the polish stage.
export const dynamic = "force-dynamic";

export default function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main id="contenido" className="flex-1">
        <Hero />
        <Problem />
        <Steps />
        <Themes />
        <Booking />
        <PanelSection />
        <NotDoing />
        <Audience />
        <Pilot />
        <Faq />
        <Closing />
      </main>
      <LandingFooter />
    </>
  );
}
