import type { getDb } from "@/db";
import type { businesses } from "@/db/schema";
import { categoryLabel } from "@/lib/categories";
import { copy } from "@/lib/copy";
import { appUrl } from "@/lib/env";
import { formatMxnShort } from "@/lib/money";
import { displayLink, initialsOf, summarizeHours, taglineOf, type ShareCardData } from "@/lib/share-card";
import { themeOrDefault } from "@/lib/themes";
import { getPublicHours, listPublicServices } from "@/server/queries/public";

const pub = copy.public.profile;

/** What the share card shows for the owner's business. Plain strings only: it is drawn in the browser. */
export async function loadShareCardData(db: Awaited<ReturnType<typeof getDb>>, business: typeof businesses.$inferSelect): Promise<ShareCardData> {
  const publicUrl = `${appUrl()}/${business.slug}`;
  // One after the other: never more queries in flight than the client's connections (see db/index.ts).
  const services = await listPublicServices(db, business.id);
  const hours = await getPublicHours(db, business.id);
  const kind = categoryLabel(business.category, business.categoryOther, copy.onboarding.categories);
  return {
    name: business.name,
    subtitle: [kind, business.city].filter(Boolean).join(" · ") || null,
    tagline: taglineOf(business.description),
    hours: summarizeHours(hours, copy.panel.profile.link.card.hours),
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
}
