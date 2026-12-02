import { cn } from "@/lib/utils";

/**
 * Placeholder block shown while a page loads. Decorative (aria-hidden); the wrapping
 * `LoadingRegion` announces the busy state. The pulse is off under reduced motion.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("rounded-xl bg-ink/[0.07] motion-safe:animate-pulse", className)} />;
}

/** Wraps a loading skeleton so assistive tech hears "cargando" once, not every block. */
export function LoadingRegion({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
