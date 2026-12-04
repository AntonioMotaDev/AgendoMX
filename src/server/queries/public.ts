import { and, asc, eq, gt, inArray, isNotNull } from "drizzle-orm";
import { appointments, availabilityExceptions, availabilityRules, businesses, clients, services, user } from "@/db/schema";
import { isUuid } from "@/lib/ids";
import { themeOrDefault, type BusinessTheme } from "@/lib/themes";
import { addDays, toLocalDate } from "@/lib/time";
import { isPublicToken } from "@/server/services/booking";
import type { AvailabilityException, AvailabilityRule, BusyInterval } from "@/server/services/availability";
import { earliest, nextSlotByService, openStatus, type OpenStatus } from "@/server/services/profile-status";
import { getPrimaryStaff, getScheduleRules, type Reader } from "./business";

/**
 * Everything the public pages and the booking flow read. Rows are mapped into
 * explicit DTOs: never spread a database row into something a visitor can see
 * (owner id, plan, staff ids and settings must stay private).
 */

export interface PublicService {
  id: string;
  name: string;
  description: string | null;
  durationMin: number;
  priceCents: number | null;
  priceIsFrom: boolean;
}

export interface PublicBusiness {
  slug: string;
  name: string;
  category: typeof businesses.$inferSelect["category"];
  categoryOther: string | null;
  description: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  mapsUrl: string | null;
  lat: number | null;
  lng: number | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  twitterUrl: string | null;
  tiktokUrl: string | null;
  youtubeUrl: string | null;
  linkedinUrl: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  timezone: string;
  theme: BusinessTheme;
  confirmationMode: "auto" | "manual";
  cancellationMinHours: number;
  cancellationPolicyText: string | null;
  bookingWindowDays: number;
  services: PublicService[];
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

function toPublicService(row: typeof services.$inferSelect): PublicService {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    durationMin: row.durationMin,
    priceCents: row.priceCents,
    priceIsFrom: row.priceIsFrom,
  };
}

/** Bookable services of a business, in display order. */
export async function listPublicServices(db: Reader, businessId: string): Promise<PublicService[]> {
  const rows = await db
    .select()
    .from(services)
    .where(and(eq(services.businessId, businessId), eq(services.isActive, true), eq(services.isBookableOnline, true)))
    .orderBy(asc(services.sortOrder), asc(services.name), asc(services.id));
  return rows.map(toPublicService);
}

/**
 * A business is public once its onboarding is finished. Returns the DTO plus the
 * internal id (kept apart so it cannot leak by serializing the DTO into a page).
 */
export async function getPublicBusinessBySlug(db: Reader, slug: string): Promise<{ businessId: string; leadTimeMin: number; business: PublicBusiness } | null> {
  if (!SLUG_RE.test(slug)) return null;
  const [row] = await db
    .select()
    .from(businesses)
    .where(and(eq(businesses.slug, slug), isNotNull(businesses.onboardingCompletedAt)))
    .limit(1);
  if (!row) return null;
  return {
    businessId: row.id,
    leadTimeMin: row.bookingLeadTimeMin,
    business: {
      slug: row.slug,
      name: row.name,
      category: row.category,
      categoryOther: row.categoryOther,
      description: row.description,
      phone: row.phone,
      whatsapp: row.whatsapp,
      address: row.address,
      city: row.city,
      state: row.state,
      mapsUrl: row.mapsUrl,
      lat: row.lat,
      lng: row.lng,
      facebookUrl: row.facebookUrl,
      instagramUrl: row.instagramUrl,
      twitterUrl: row.twitterUrl,
      tiktokUrl: row.tiktokUrl,
      youtubeUrl: row.youtubeUrl,
      linkedinUrl: row.linkedinUrl,
      logoUrl: row.logoUrl,
      coverUrl: row.coverUrl,
      timezone: row.timezone,
      theme: themeOrDefault(row.theme),
      confirmationMode: row.confirmationMode,
      cancellationMinHours: row.cancellationMinHours,
      cancellationPolicyText: row.cancellationPolicyText,
      bookingWindowDays: row.bookingWindowDays,
      services: [],
    },
  };
}

export interface PublicHoursDay {
  /** 0 = Sunday … 6 = Saturday, like the stored rules. */
  weekday: number;
  /** Local "HH:MM" ranges in the business's zone; empty = closed. */
  ranges: Array<{ start: string; end: string }>;
}

/** The weekly hours people see on the profile, Monday first. Exceptions (holidays) are not part of this summary. */
export async function getPublicHours(db: Reader, businessId: string): Promise<PublicHoursDay[]> {
  const staff = await getPrimaryStaff(db, businessId);
  return hoursFromRules(staff ? await getScheduleRules(db, staff.id) : []);
}

export type BusinessRow = typeof businesses.$inferSelect;

export interface AvailabilityContext {
  staffId: string;
  rules: AvailabilityRule[];
  exceptions: AvailabilityException[];
  busy: BusyInterval[];
}

/**
 * Inputs of the availability engine for the business's staff: weekly rules,
 * exceptions inside the booking window and the busy ranges of pending/confirmed
 * appointments that have not ended yet.
 */
export async function loadAvailabilityContext(db: Reader, business: Pick<BusinessRow, "id" | "timezone" | "bookingWindowDays">, now: Date): Promise<AvailabilityContext | null> {
  const staff = await getPrimaryStaff(db, business.id);
  if (!staff || !staff.isActive) return null;

  const today = toLocalDate(now, business.timezone);
  const lastDay = addDays(today, business.bookingWindowDays);

  const [rules, exceptionRows, busyRows] = await Promise.all([
    db
      .select({ weekday: availabilityRules.weekday, startTime: availabilityRules.startTime, endTime: availabilityRules.endTime })
      .from(availabilityRules)
      .where(eq(availabilityRules.staffId, staff.id)),
    db
      .select({ date: availabilityExceptions.date, type: availabilityExceptions.type, startTime: availabilityExceptions.startTime, endTime: availabilityExceptions.endTime })
      .from(availabilityExceptions)
      .where(eq(availabilityExceptions.staffId, staff.id)),
    db
      .select({ start: appointments.startsAt, end: appointments.blockedUntil })
      .from(appointments)
      .where(and(eq(appointments.staffId, staff.id), inArray(appointments.status, ["pending", "confirmed"]), gt(appointments.blockedUntil, now))),
  ]);

  const exceptions: AvailabilityException[] = [];
  for (const e of exceptionRows) {
    if (e.date < today || e.date > lastDay) continue;
    if (e.type === "closed") exceptions.push({ date: e.date, type: "closed" });
    else if (e.startTime && e.endTime) exceptions.push({ date: e.date, type: "custom_hours", startTime: e.startTime, endTime: e.endTime });
  }

  return { staffId: staff.id, rules, exceptions, busy: busyRows };
}

/** A service a visitor may book: active, bookable online and owned by this business. Foreign or malformed ids are "not found". */
export async function getBookableService(db: Reader, businessId: string, serviceId: unknown) {
  if (!isUuid(serviceId)) return null;
  const [row] = await db
    .select()
    .from(services)
    .where(and(eq(services.id, serviceId), eq(services.businessId, businessId), eq(services.isActive, true), eq(services.isBookableOnline, true)))
    .limit(1);
  return row ?? null;
}

/** Full row of a published business, for server-side booking logic only. Never send this to the browser. */
export async function getBookingBusinessBySlug(db: Reader, slug: unknown): Promise<BusinessRow | null> {
  if (typeof slug !== "string" || !SLUG_RE.test(slug)) return null;
  const [row] = await db
    .select()
    .from(businesses)
    .where(and(eq(businesses.slug, slug), isNotNull(businesses.onboardingCompletedAt)))
    .limit(1);
  return row ?? null;
}

/** Where owner notices go: the account that owns the business. */
export async function getOwnerContact(db: Reader, businessId: string): Promise<{ name: string; email: string } | null> {
  const [row] = await db
    .select({ name: user.name, email: user.email })
    .from(businesses)
    .innerJoin(user, eq(user.id, businesses.ownerUserId))
    .where(eq(businesses.id, businessId))
    .limit(1);
  return row ?? null;
}

export interface ClientAppointment {
  id: string;
  status: typeof appointments.$inferSelect["status"];
  startsAt: Date;
  endsAt: Date;
  serviceName: string;
  priceCents: number | null;
  clientName: string;
  business: {
    id: string;
    slug: string;
    name: string;
    category: BusinessRow["category"];
    timezone: string;
    theme: BusinessTheme;
    address: string | null;
    city: string | null;
    state: string | null;
    mapsUrl: string | null;
    phone: string | null;
    whatsapp: string | null;
    cancellationMinHours: number;
    cancellationPolicyText: string | null;
  };
}

/**
 * The appointment behind a private link. The token is the only credential, so a
 * malformed one is "not found" without touching the database. Exposes the
 * client's own name, never their phone or email.
 */
export async function getAppointmentByToken(db: Reader, token: unknown): Promise<ClientAppointment | null> {
  if (!isPublicToken(token)) return null;
  const [row] = await db
    .select({ appointment: appointments, business: businesses, clientName: clients.name })
    .from(appointments)
    .innerJoin(businesses, eq(businesses.id, appointments.businessId))
    .innerJoin(clients, eq(clients.id, appointments.clientId))
    .where(eq(appointments.publicToken, token))
    .limit(1);
  if (!row) return null;
  const { appointment: a, business: b } = row;
  return {
    id: a.id,
    status: a.status,
    startsAt: a.startsAt,
    endsAt: a.endsAt,
    serviceName: a.serviceNameSnapshot,
    priceCents: a.priceCentsSnapshot,
    clientName: row.clientName,
    business: {
      id: b.id,
      slug: b.slug,
      name: b.name,
      category: b.category,
      timezone: b.timezone,
      theme: themeOrDefault(b.theme),
      address: b.address,
      city: b.city,
      state: b.state,
      mapsUrl: b.mapsUrl,
      phone: b.phone,
      whatsapp: b.whatsapp,
      cancellationMinHours: b.cancellationMinHours,
      cancellationPolicyText: b.cancellationPolicyText,
    },
  };
}

export interface ProfileTimes {
  /** First bookable start per service id (null: nothing within the next days). */
  nextByService: Map<string, Date | null>;
  /** Soonest of them: the profile's "Próximo horario". */
  next: Date | null;
  status: OpenStatus;
}

/**
 * The profile's time hints, from the same inputs the booking wizard uses. Server-only:
 * callers turn the dates into labels before anything reaches the browser.
 */
export interface PublicProfileData {
  services: PublicService[];
  hours: PublicHoursDay[];
  times: ProfileTimes;
}

/** Weekly hours for the profile summary, Monday first, ranges in start order. */
export function hoursFromRules(rules: readonly AvailabilityRule[]): PublicHoursDay[] {
  const sorted = [...rules].sort((a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime));
  return [1, 2, 3, 4, 5, 6, 0].map((weekday) => ({
    weekday,
    ranges: sorted.filter((r) => r.weekday === weekday).map((r) => ({ start: r.startTime.slice(0, 5), end: r.endTime.slice(0, 5) })),
  }));
}

/**
 * Everything the public profile shows besides the business row: services, weekly hours and
 * the time hints, from the same inputs the booking wizard uses. Server-only: callers turn the
 * dates into labels before anything reaches the browser.
 *
 * Never more queries in flight than the client's `max` connections (see `db/index.ts`): past
 * that, postgres.js pipelines them on one connection, and behind Hyperdrive that hangs the
 * response for good. So services first, then the availability context (staff, then 3 at once).
 */
export async function loadPublicProfile(
  db: Reader,
  business: { id: string; timezone: string; bookingWindowDays: number; leadTimeMin: number },
  now: Date,
): Promise<PublicProfileData> {
  const serviceRows = await db
    .select()
    .from(services)
    .where(and(eq(services.businessId, business.id), eq(services.isActive, true), eq(services.isBookableOnline, true)))
    .orderBy(asc(services.sortOrder), asc(services.name), asc(services.id));
  const context = await loadAvailabilityContext(db, business, now);
  const publicServices = serviceRows.map(toPublicService);
  if (!context) return { services: publicServices, hours: hoursFromRules([]), times: { nextByService: new Map(), next: null, status: { state: "closed", opensAt: null } } };
  const schedule = {
    timezone: business.timezone,
    rules: context.rules,
    exceptions: context.exceptions,
    busy: context.busy,
    leadTimeMin: business.leadTimeMin,
    windowDays: business.bookingWindowDays,
  };
  const nextByService = nextSlotByService(schedule, serviceRows, now);
  return {
    services: publicServices,
    hours: hoursFromRules(context.rules),
    times: { nextByService, next: earliest(nextByService.values()), status: openStatus(schedule, now) },
  };
}
