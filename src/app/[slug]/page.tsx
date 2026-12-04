import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BookBar, BookingCard, InfoPanel, KeyFacts, ProfileCover, ProfileIdentity, QuickActions, ServicesPanel, type OpenLine } from "@/components/public/profile-sections";
import { ProfileTabs } from "@/components/public/profile-tabs";
import { ThemeScope } from "@/components/public/theme-scope";
import { getDb } from "@/db";
import { categoryLabel } from "@/lib/categories";
import { copy } from "@/lib/copy";
import { formatInstantTime, formatRelativeInstant } from "@/lib/dates";
import { appUrl } from "@/lib/env";
import { legalPublished, legalSwitches } from "@/lib/legal";
import { toLocalDate, weekdayOf } from "@/lib/time";
import { getPublicBusinessBySlug, getPublicHours, listPublicServices, loadProfileTimes, type ProfileTimes } from "@/server/queries/public";
import { publicBookingRequirements } from "@/server/services/booking";

const t = copy.public.profile;

/**
 * One load per request, shared by generateMetadata and the page (React `cache`). Running it
 * twice in parallel doubled the queries in flight, and on Workers the metadata half could
 * wait forever for a database connection, leaving the response open.
 */
const load = cache(async (slug: string) => {
  const db = await getDb();
  const found = await getPublicBusinessBySlug(db, slug);
  if (!found) return null;
  const b = found.business;
  const [services, hours, times] = await Promise.all([
    listPublicServices(db, found.businessId),
    getPublicHours(db, found.businessId),
    loadProfileTimes(db, { id: found.businessId, timezone: b.timezone, bookingWindowDays: b.bookingWindowDays, leadTimeMin: found.leadTimeMin }, new Date()),
  ]);
  return { ...b, services, hours, times };
});

/** Server-side labels: dates never travel to the browser, only the text people read. */
function timeLabels(times: ProfileTimes | null, timezone: string, now: Date) {
  if (!times) return { next: null, nextByService: {}, openLine: null };
  const rel = (d: Date) => formatRelativeInstant(d, now, timezone);
  const nextByService: Record<string, string | null> = {};
  for (const [id, start] of times.nextByService) nextByService[id] = start ? rel(start) : null;
  const status = times.status;
  const openLine: OpenLine =
    status.state === "open"
      ? {
          open: true,
          // Closing today reads "cierra 6:00 p.m."; a shift past midnight names the day.
          detail: t.closesAt(rel(status.closesAt).startsWith("hoy ") ? formatInstantTime(status.closesAt, timezone) : rel(status.closesAt)),
        }
      : { open: false, detail: status.opensAt ? t.opensAt(rel(status.opensAt)) : null };
  return { next: times.next ? rel(times.next) : null, nextByService, openLine };
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const business = await load(slug);
  if (!business) return { title: "AgendoMX", robots: { index: false } };
  const kind = categoryLabel(business.category, business.categoryOther, copy.onboarding.categories);
  const description = business.description?.slice(0, 160) ?? `Agenda tu cita en ${business.name}${business.city ? `, ${business.city}` : ""}. ${kind}.`;
  const image = business.coverUrl ?? business.logoUrl;
  return {
    title: `${business.name} — ${t.book}`,
    description,
    alternates: { canonical: `${appUrl()}/${business.slug}` },
    openGraph: {
      title: business.name,
      description,
      url: `${appUrl()}/${business.slug}`,
      siteName: "AgendoMX",
      locale: "es_MX",
      type: "website",
      ...(image ? { images: [{ url: `${appUrl()}${image}` }] } : {}),
    },
  };
}

export default async function PublicProfilePage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const business = await load(slug);
  if (!business) notFound();

  // While the legal texts are published, a business without address and contact cannot take online bookings.
  const identityMissing = publicBookingRequirements(legalSwitches(), business).closed;
  const canBook = business.services.length > 0 && !identityMissing;
  const now = new Date();
  const todayWeekday = weekdayOf(toLocalDate(now, business.timezone));
  const hasHours = business.hours.some((d) => d.ranges.length > 0);
  const all = timeLabels(business.times, business.timezone, now);
  // Next-slot hints only where booking is possible; the open/closed line whenever there are hours.
  const labels = canBook ? all : { next: null, nextByService: {} };
  const openLine = hasHours ? all.openLine : null;

  return (
    <ThemeScope theme={business.theme}>
      <main className={`mx-auto w-full max-w-[1100px] flex-1 sm:px-7 sm:pt-5 lg:px-8 lg:pt-6 ${canBook ? "pb-28 lg:pb-12" : "pb-12"}`}>
        <ProfileCover business={business} />
        <div className="grid gap-6 px-4 sm:px-[22px] lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-x-10 lg:px-6">
          <div className="flex min-w-0 flex-col gap-4">
            <ProfileIdentity business={business} />
            {identityMissing ? <p className="rounded-2xl border border-th-line bg-th-surface px-4 py-3 text-sm text-th-text">{t.bookingClosed}</p> : null}
            <KeyFacts business={business} openLine={openLine} showCancellation={canBook} />
            <QuickActions business={business} />
            <ProfileTabs
              labels={{ group: t.tabsLabel, services: t.tabServices, info: t.tabInfo }}
              services={<ServicesPanel slug={business.slug} services={business.services} bookable={!identityMissing} nextLabels={labels.nextByService} />}
              info={<InfoPanel business={business} hours={business.hours} todayWeekday={todayWeekday} />}
            />
          </div>
          {canBook ? (
            <aside className="hidden lg:mt-5 lg:block">
              <BookingCard slug={business.slug} cancellationMinHours={business.cancellationMinHours} city={business.city} next={labels.next} />
            </aside>
          ) : null}
        </div>
        <footer className="mt-10 flex flex-col items-center gap-1 px-4 text-center text-xs text-th-muted">
          {legalPublished() ? (
            <Link href={`/${business.slug}/privacidad`} className="underline underline-offset-2">
              {t.privacyLink}
            </Link>
          ) : null}
          {t.powered}
        </footer>
      </main>
      {canBook ? <BookBar slug={business.slug} next={labels.next} /> : null}
    </ThemeScope>
  );
}
