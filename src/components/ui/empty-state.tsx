import type { ReactNode } from "react";
import { Illustration, type IllustrationKind } from "@/components/illustrations/illustration";
import { cn } from "@/lib/utils";

/** Illustrations drawn as one centered object (not a strip of bars), so they are shown small and gently animated. */
const OBJECT_KINDS: ReadonlySet<IllustrationKind> = new Set(["emptyDay"]);

/** Empty list: a small illustration, what happened, and what to do next (docs/BRAND.md §12.7). */
export function EmptyState({ kind, title, hint, children, className }: { kind: IllustrationKind; title: string; hint?: string; children?: ReactNode; className?: string }) {
  const isObject = OBJECT_KINDS.has(kind);
  return (
    <div className={cn("flex flex-col items-center rounded-card border border-line/80 bg-surface px-5 pb-5 pt-5 text-center shadow-card", className)}>
      <Illustration
        kind={kind}
        animated={isObject}
        className={cn("mb-3", isObject ? "max-w-[176px]" : "max-w-xs [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]")}
      />
      <p className="text-lg font-extrabold tracking-tight text-ink">{title}</p>
      {hint ? <p className="mt-1 max-w-xs text-sm text-ink-muted">{hint}</p> : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}
