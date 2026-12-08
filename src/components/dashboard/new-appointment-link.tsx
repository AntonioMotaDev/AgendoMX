import { PanelPrimaryLink } from "@/components/dashboard/panel-primary-link";
import { copy } from "@/lib/copy";

/** The agenda's primary action, shared by Hoy / Mañana and Semana. */
export function NewAppointmentLink({ label = copy.panel.agenda.newAppointment, className }: { label?: string; className?: string }) {
  return <PanelPrimaryLink href="/app/citas/nueva" label={label} className={className} />;
}
