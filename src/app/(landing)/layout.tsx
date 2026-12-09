import { fraunces, frauncesItalic } from "@/components/landing/fonts";
import { cn } from "@/lib/utils";
import "./landing.css";

/** The public front door ("/"). Its own tree so the legal pages (marketing) keep their plain reading column. */
export default function LandingLayout({ children }: LayoutProps<"/">) {
  return <div className={cn("landing flex min-h-full flex-1 flex-col", fraunces.variable, frauncesItalic.variable)}>{children}</div>;
}
