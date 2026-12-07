import { Plus } from "lucide-react";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";

/** The agenda's primary action, shared by Hoy / Mañana and Semana. Accent follows the business theme (`pa`). */
export function NewAppointmentLink({ label = copy.panel.agenda.newAppointment, className }: { label?: string; className?: string }) {
  return (
    <Link
      href="/app/citas/nueva"
      className={cn(
        "group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-control bg-pa pl-3 pr-4 text-sm font-bold text-pa-on shadow-card",
        "transition-[transform,background-color,box-shadow] duration-150 hover:bg-pa/90 hover:shadow-lift active:scale-[0.97] active:shadow-none",
        className,
      )}
    >
      <Plus aria-hidden="true" className="h-[18px] w-[18px] transition-transform duration-200 group-hover:rotate-90 motion-reduce:transition-none" />
      {label}
    </Link>
  );
}
