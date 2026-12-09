import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold transition-[transform,background-color,color,border-color] duration-200 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100";

const variants = {
  /** Charcoal pill on paper. */
  solid: "bg-ink text-paper hover:bg-ink/90",
  /** Paper pill on a dark or terracotta section. */
  light: "bg-paper text-ink hover:bg-white",
  /** Terracotta pill on a dark section (charcoal text: 5:1). */
  accent: "bg-brand text-l-night hover:bg-[#e07b61]",
  outline: "border border-ink/30 text-ink hover:border-ink hover:bg-ink/5",
} as const;

export type LandingButtonVariant = keyof typeof variants;

export function LandingButton({ variant = "solid", className, ...props }: ComponentProps<typeof Link> & { variant?: LandingButtonVariant }) {
  return <Link className={cn(base, variants[variant], className)} {...props} />;
}

/** Centered column with the landing's horizontal rhythm. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>{children}</div>;
}

/** Small label above a section title. `tone` follows the section background. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-sm font-semibold uppercase tracking-[0.14em]", className)}>{children}</p>;
}

/** Section title in the display face. */
export function SectionTitle({ children, className, as: Tag = "h2" }: { children: ReactNode; className?: string; as?: "h1" | "h2" | "h3" }) {
  return <Tag className={cn("font-display text-[2.1rem] font-medium leading-[1.05] tracking-[-0.025em] sm:text-5xl", className)}>{children}</Tag>;
}

/** Marks a mock as an example, so no one takes it for a real customer. */
export function ExampleTag({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex rounded-full border border-current/30 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider", className)}>Ejemplo</span>
  );
}
