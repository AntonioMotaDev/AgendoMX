import { getDb } from "@/db";
import { appointmentEvent } from "@/lib/appointment-calendar";
import { toIcs } from "@/lib/calendar-event";
import { appUrl } from "@/lib/env";
import { getAppointmentByToken } from "@/server/queries/public";

export const dynamic = "force-dynamic";

/**
 * "Agregar a mi calendario": the appointment as an .ics file. Same credential as the page
 * (the token); only pending or confirmed appointments, and never cached or indexed.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const appointment = await getAppointmentByToken(await getDb(), token);
  if (!appointment || (appointment.status !== "pending" && appointment.status !== "confirmed")) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return new Response(toIcs(appointmentEvent(appointment, appUrl()), new Date()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cita.ics"',
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
