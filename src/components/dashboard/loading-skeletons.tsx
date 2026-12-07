import { LoadingRegion, Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/lib/copy";

/** Shape of the agenda screens (Hoy, Mañana): title, tabs, stats and a few time-line rows. */
export function AgendaSkeleton() {
  return (
    <LoadingRegion label={copy.panel.loading} className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-3.5 w-36" />
        </div>
        <Skeleton className="h-11 w-32 rounded-control" />
      </div>
      <div className="grid grid-cols-3 gap-2.5 lg:gap-4">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[112px] rounded-card lg:h-[124px]" />
        ))}
      </div>
      <Skeleton className="h-[50px] w-full rounded-control lg:max-w-md" />
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="mt-1 h-12 w-12 shrink-0 rounded-full" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

/** Shape of list and form screens (servicios, horarios, perfil, nueva cita): title and a few cards. */
export function ListSkeleton() {
  return (
    <LoadingRegion label={copy.panel.loading} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-64 max-w-full" />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-20 w-full rounded-2xl" />
      ))}
    </LoadingRegion>
  );
}
