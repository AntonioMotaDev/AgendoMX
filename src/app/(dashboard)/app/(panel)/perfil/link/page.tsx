import type { Metadata } from "next";
import { ChangeSlugForm } from "@/components/dashboard/change-slug-form";
import { ProfileSubpage } from "@/components/dashboard/profile-subpage";
import { ShareCardSection } from "@/components/dashboard/share-card/share-card-section";
import { QrCard, ShareLinkCard } from "@/components/dashboard/share-cards";
import { getDb } from "@/db";
import { categoryLabel } from "@/lib/categories";
import { copy } from "@/lib/copy";
import { appUrl } from "@/lib/env";
import { formatMxnShort } from "@/lib/money";
import { getCurrentBusiness } from "@/lib/session";
import { displayLink, initialsOf, type ShareCardData } from "@/lib/share-card";
import { themeOrDefault } from "@/lib/themes";
import { listPublicServices } from "@/server/queries/public";

export const metadata: Metadata = { title: "Tu link y código QR — AgendoMX", robots: { index: false } };

const pub = copy.public.profile;

export default async function LinkPage() {
  const business = (await getCurrentBusiness())!;
  const host = new URL(appUrl()).host;
  const publicUrl = `${appUrl()}/${business.slug}`;
  const services = await listPublicServices(await getDb(), business.id);
  const kind = categoryLabel(business.category, business.categoryOther, copy.onboarding.categories);
  // Plain strings only: the card is drawn in the browser and needs no ids or dates.
  const card: ShareCardData = {
    name: business.name,
    subtitle: [kind, business.city].filter(Boolean).join(" · ") || null,
    initials: initialsOf(business.name),
    logoUrl: business.logoUrl,
    coverUrl: business.coverUrl,
    theme: themeOrDefault(business.theme),
    services: services.map((s) => ({
      name: s.name,
      detail: pub.minutes(s.durationMin),
      price: s.priceCents === null ? null : `${s.priceIsFrom ? `${pub.from} ` : ""}${formatMxnShort(s.priceCents)}`,
    })),
    link: displayLink(publicUrl),
    url: publicUrl,
  };
  return (
    <ProfileSubpage title={copy.panel.profile.link.title}>
      <ShareLinkCard publicUrl={publicUrl} publicHost={host} slug={business.slug} businessName={business.name} />
      <ShareCardSection data={card} slug={business.slug} shareText={copy.onboarding.done.shareText(business.name)} />
      <QrCard publicUrl={publicUrl} publicHost={host} slug={business.slug} />
      <ChangeSlugForm key={business.slug} currentSlug={business.slug} publicHost={host} />
    </ProfileSubpage>
  );
}
