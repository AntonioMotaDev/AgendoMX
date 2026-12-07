"use client";

import { Camera, ImagePlus, Pencil, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";

const t = copy.panel.profile.images;

interface Props {
  /** Accessible name of the target: "portada" / "logo". */
  label: string;
  hasImage: boolean;
  busy: boolean;
  onChoose: () => void;
  onRemove: () => void;
  /** "pill": text button over the cover. "badge": round pencil on the corner of the logo. */
  variant: "pill" | "badge";
  className?: string;
}

/**
 * The edit control of one image. Without a photo it opens the file picker straight away;
 * with one it opens a two-item list (change / remove). Closes on Escape, outside tap or choosing.
 */
export function ImageEditButton({ label, hasImage, busy, onChoose, onRemove, variant, className }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const name = hasImage ? t.editLabel(label) : t.addLabel(label);
  const item = "flex min-h-11 w-full items-center gap-2.5 px-3.5 text-left text-sm font-semibold transition-colors duration-150 hover:bg-paper active:bg-paper";

  return (
    <div ref={root} className={cn("absolute z-10", className)}>
      <button
        ref={trigger}
        type="button"
        disabled={busy}
        aria-label={name}
        aria-expanded={hasImage ? open : undefined}
        aria-controls={hasImage ? listId : undefined}
        onClick={() => (hasImage ? setOpen(!open) : onChoose())}
        className={cn(
          "relative inline-flex items-center justify-center font-bold transition-[transform,background-color] duration-150 active:scale-[0.95] disabled:opacity-60",
          variant === "pill"
            ? "min-h-11 gap-1.5 rounded-full bg-ink/75 px-3.5 text-[13px] text-paper backdrop-blur-sm hover:bg-ink/85"
            : "h-[30px] w-[30px] rounded-full border-2 border-surface bg-ink text-paper shadow-card hover:bg-ink/90 before:absolute before:-inset-2 before:content-['']",
        )}
      >
        {variant === "pill" ? (
          <>
            {hasImage ? <Pencil aria-hidden="true" className="h-4 w-4" /> : <ImagePlus aria-hidden="true" className="h-4 w-4" />}
            {hasImage ? t.changeShort : t.addShort}
          </>
        ) : hasImage ? (
          <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
        ) : (
          <Camera aria-hidden="true" className="h-3.5 w-3.5" />
        )}
      </button>

      {open ? (
        <div id={listId} className={cn("absolute top-full mt-1.5 w-48 overflow-hidden rounded-control border border-line bg-surface text-ink shadow-lift", variant === "pill" ? "right-0" : "left-0")}>
          <button
            type="button"
            className={item}
            onClick={() => {
              setOpen(false);
              onChoose();
            }}
          >
            <Camera aria-hidden="true" className="h-4 w-4" />
            {t.replace}
          </button>
          <button
            type="button"
            className={cn(item, "border-t border-line text-danger")}
            onClick={() => {
              setOpen(false);
              onRemove();
            }}
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            {t.removeFull}
          </button>
        </div>
      ) : null}
    </div>
  );
}
