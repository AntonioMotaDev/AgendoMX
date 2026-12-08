import { Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** The panel's primary "add" action (New appointment, New service). Accent follows the business theme (`pa`). */
export function PanelPrimaryLink({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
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
