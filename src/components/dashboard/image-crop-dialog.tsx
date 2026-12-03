"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";
import {
  clampCrop,
  COVER_DESKTOP_ASPECT,
  CROP_ASPECT,
  cropRect,
  cropStyle,
  initialCrop,
  MAX_ZOOM,
  MIN_ZOOM,
  panCrop,
  zoomCrop,
  type CropRect,
  type CropState,
  type Size,
} from "@/lib/crop";
import type { ImageKind } from "@/lib/images";
import { cn } from "@/lib/utils";

const t = copy.panel.profile.images.crop;
const KEY_PAN_PX = 12;
const KEY_ZOOM_STEP = 0.1;

type Point = { x: number; y: number };

/**
 * Frame editor shown before uploading a logo or a cover: the frame has the exact shape the
 * site uses (square drawn as a circle for the logo, 2.5:1 for the cover), and the photo moves
 * and zooms under it with a finger, a mouse, the keyboard or the slider. Nothing is uploaded
 * here: it hands back the rectangle to keep, in the photo's own pixels.
 */
/** `url` is an object URL of the picked file; the caller creates and revokes it (outside effects, so StrictMode cannot revoke it early). */
export function ImageCropDialog({ url, kind, onCancel, onConfirm }: { url: string; kind: ImageKind; onCancel: () => void; onConfirm: (crop: CropRect) => void }) {
  const aspect = CROP_ASPECT[kind];
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [crop, setCrop] = useState<CropState | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  const pointers = useRef(new Map<number, Point>());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);

  const update = useCallback((fn: (state: CropState, image: Size) => CropState) => {
    setCrop((state) => (state && size ? fn(state, size) : state));
  }, [size]);

  function fractionIn(point: Point): Point {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0.5, y: 0.5 };
    return { x: (point.x - rect.left) / rect.width, y: (point.y - rect.top) / rect.height };
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2 && crop) {
      const [a, b] = [...pointers.current.values()] as [Point, Point];
      pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom: crop.zoom };
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const current = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, current);
    const width = frame.current?.getBoundingClientRect().width ?? 0;

    if (pointers.current.size === 1) {
      update((state, image) => panCrop(image, aspect, state, current.x - previous.x, current.y - previous.y, width));
    } else if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()] as [Point, Point];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch.current.distance <= 0) return;
      const focus = fractionIn({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const zoom = pinch.current.zoom * (distance / pinch.current.distance);
      update((state, image) => zoomCrop(image, aspect, state, zoom, focus.x, focus.y));
    }
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  }

  // Wheel zoom needs a non-passive listener to keep the page from scrolling.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const rect = el!.getBoundingClientRect();
      const fx = rect.width ? (event.clientX - rect.left) / rect.width : 0.5;
      const fy = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
      update((state, image) => zoomCrop(image, aspect, state, state.zoom * Math.exp(-event.deltaY * 0.0015), fx, fy));
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [aspect, update]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const width = frame.current?.getBoundingClientRect().width ?? 0;
    const moves: Record<string, Point> = { ArrowLeft: { x: KEY_PAN_PX, y: 0 }, ArrowRight: { x: -KEY_PAN_PX, y: 0 }, ArrowUp: { x: 0, y: KEY_PAN_PX }, ArrowDown: { x: 0, y: -KEY_PAN_PX } };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      update((state, image) => panCrop(image, aspect, state, move.x, move.y, width));
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      update((state, image) => zoomCrop(image, aspect, state, state.zoom + KEY_ZOOM_STEP));
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      update((state, image) => zoomCrop(image, aspect, state, state.zoom - KEY_ZOOM_STEP));
    }
  }

  function onLoad(event: React.SyntheticEvent<HTMLImageElement>) {
    // naturalWidth/Height already follow the EXIF orientation, like createImageBitmap(from-image) does.
    const img = event.currentTarget;
    const image = { width: img.naturalWidth, height: img.naturalHeight };
    if (image.width === 0 || image.height === 0) return;
    setSize(image);
    setCrop(initialCrop(image));
  }

  const ready = size !== null && crop !== null;
  const style = ready ? cropStyle(size, aspect, crop) : undefined;
  const title = kind === "logo" ? t.logoTitle : t.coverTitle;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="crop-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(100vw-1.5rem,560px)] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/60"
    >
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div>
          <h2 id="crop-title" className="text-lg font-bold">
            {title}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{t.hint}</p>
        </div>

        <div
          ref={frame}
          role="group"
          tabIndex={0}
          aria-label={t.frameLabel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className={cn(
            "relative w-full cursor-grab touch-none select-none overflow-hidden rounded-xl bg-paper outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 active:cursor-grabbing",
            kind === "logo" ? "mx-auto aspect-square max-w-[360px]" : "aspect-[5/2]",
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL, never sent anywhere */}
          <img
            src={url}
            alt=""
            draggable={false}
            onLoad={onLoad}
            className={cn("pointer-events-none absolute max-w-none", !ready && "invisible")}
            style={style}
          />
          {!ready ? <p className="absolute inset-0 flex items-center justify-center text-sm text-ink-muted">{t.loading}</p> : null}
          {/* Rule-of-thirds grid. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="border-white/40 [&:nth-child(-n+6)]:border-b [&:not(:nth-child(3n))]:border-r" />
            ))}
          </div>
          {kind === "logo" ? (
            // Outside the circle is dimmed: the avatar is round.
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] ring-2 ring-white/80" />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-y-2 border-dashed border-white/80"
              style={{ top: `${((1 - aspect / COVER_DESKTOP_ASPECT) / 2) * 100}%`, bottom: `${((1 - aspect / COVER_DESKTOP_ASPECT) / 2) * 100}%` }}
            >
              <span className="absolute left-2 top-1 rounded bg-black/55 px-1.5 py-0.5 text-[11px] font-semibold text-white">{t.desktopBand}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t.zoomOut}
            disabled={!ready || crop.zoom <= MIN_ZOOM}
            onClick={() => update((s, image) => zoomCrop(image, aspect, s, s.zoom - 0.25))}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line hover:bg-paper disabled:opacity-40"
          >
            <Minus aria-hidden="true" className="h-5 w-5" />
          </button>
          <label className="flex min-w-0 flex-1 items-center">
            <span className="sr-only">{t.zoom}</span>
            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.01}
              value={crop?.zoom ?? MIN_ZOOM}
              disabled={!ready}
              onChange={(e) => {
                const zoom = Number(e.target.value);
                update((s, image) => zoomCrop(image, aspect, s, zoom));
              }}
              className="h-11 w-full accent-ink"
            />
          </label>
          <button
            type="button"
            aria-label={t.zoomIn}
            disabled={!ready || crop.zoom >= MAX_ZOOM}
            onClick={() => update((s, image) => zoomCrop(image, aspect, s, s.zoom + 0.25))}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line hover:bg-paper disabled:opacity-40"
          >
            <Plus aria-hidden="true" className="h-5 w-5" />
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => size && setCrop(clampCrop(size, aspect, initialCrop(size)))}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-sm font-semibold hover:bg-paper disabled:opacity-40"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            {t.reset}
          </button>
        </div>

        {ready ? (
          <section aria-label={t.previewTitle} className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-ink-muted">{t.previewTitle}</h3>
            {kind === "logo" ? (
              <div className="flex items-center gap-3">
                <div className="relative h-[84px] w-[84px] overflow-hidden rounded-full border-4 border-paper bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                  <img src={url} alt="" className="absolute max-w-none" style={cropStyle(size, aspect, crop)} />
                </div>
                <span className="text-sm text-ink-muted">{t.previewLogo}</span>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-[2fr_3fr] sm:items-end">
                <figure className="flex flex-col gap-1">
                  <div className="relative aspect-[5/2] overflow-hidden rounded-md bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                    <img src={url} alt="" className="absolute max-w-none" style={cropStyle(size, aspect, crop)} />
                  </div>
                  <figcaption className="text-xs text-ink-muted">{t.previewPhone}</figcaption>
                </figure>
                <figure className="flex flex-col gap-1">
                  <div className="relative aspect-[9/2] overflow-hidden rounded-md bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                    <img src={url} alt="" className="absolute max-w-none" style={cropStyle(size, aspect, crop, COVER_DESKTOP_ASPECT)} />
                  </div>
                  <figcaption className="text-xs text-ink-muted">{t.previewDesktop}</figcaption>
                </figure>
              </div>
            )}
          </section>
        ) : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onCancel}>
            {t.cancel}
          </Button>
          <Button disabled={!ready} onClick={() => ready && onConfirm(cropRect(size, aspect, crop))}>
            {t.confirm}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
