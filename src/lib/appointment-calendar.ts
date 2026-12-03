import { copy } from "@/lib/copy";
import type { ClientAppointment } from "@/server/queries/public";
import { isSensitiveCategory } from "@/server/services/booking";
import type { CalendarEvent } from "./calendar-event";

const t = copy.public.appointment;

/** The client's appointment as a calendar event. Health categories keep the service out of the title. */
export function appointmentEvent(a: ClientAppointment, appUrl: string): CalendarEvent {
  const b = a.business;
  const profileUrl = `${appUrl.replace(/\/$/, "")}/${b.slug}`;
  const location = [b.address, b.city, b.state].filter(Boolean).join(", ");
  return {
    uid: `${a.id}@agendomx.com`,
    title: t.eventTitle(b.name, isSensitiveCategory(b.category) ? null : a.serviceName),
    start: a.startsAt,
    end: a.endsAt,
    location: location || null,
    description: t.eventDescription(b.name, profileUrl),
    url: profileUrl,
  };
}
