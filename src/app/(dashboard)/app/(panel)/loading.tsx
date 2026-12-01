import { AgendaSkeleton } from "@/components/dashboard/loading-skeletons";

// Shown at once while Hoy / Mañana / Semana load (and as the default for any panel page without its own).
export default function Loading() {
  return <AgendaSkeleton />;
}
