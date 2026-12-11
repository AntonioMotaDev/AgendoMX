"use client";

import { Download, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { copy } from "@/lib/copy";
import { CARD_FORMATS, formatPixels, type CardFormat, type ShareCardData } from "@/lib/share-card";
import { readPalette, renderShareCard } from "./render";

const c = copy.panel.profile.link.card;

type State = { status: "loading" } | { status: "error" } | { status: "ready"; file: File; url: string; canShare: boolean };

function canShareFile(file: File): boolean {
  try {
    return typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/**
 * The share kit: one image per format (story, portrait, square, poster, bare QR), drawn in the owner's browser (no server CPU, nothing stored). The image is
 * ready before any button is pressed: iPhone only opens the share sheet if `navigator.share`
 * runs right after the tap, with no drawing in between: picking a format redraws it then.
 */
export function ShareCardSection({ data, slug, shareText }: { data: ShareCardData; slug: string; shareText: string }) {
  const scope = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [format, setFormat] = useState<CardFormat>("story");
  const f = c.formats[format];
  const px = formatPixels(format);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    const el = scope.current;
    if (!el) return;
    setState({ status: "loading" });
    renderShareCard(
      data,
      readPalette(el),
      {
        services: c.services,
        service: c.service,
        posterTitle: c.posterTitle,
        posterHint: c.posterHint,
      more: c.more,
      ctaTitle: c.ctaTitle,
      ctaHint: c.ctaHint,
        footer: c.footer,
        brand: c.brand,
      },
      format,
    )
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        const file = new File([blob], `${c.formats[format].file}-${slug}.png`, { type: "image/png" });
        setState({ status: "ready", file, url: objectUrl, canShare: canShareFile(file) });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [data, slug, attempt, format]);

  function download() {
    if (state.status !== "ready") return;
    const link = document.createElement("a");
    link.href = state.url;
    link.download = state.file.name;
    link.click();
  }

  async function share() {
    if (state.status !== "ready") return;
    try {
      await navigator.share({ files: [state.file], text: `${shareText} ${data.url}` });
    } catch (error) {
      // Dismissing the sheet is not an error; anything else falls back to saving the image.
      if (!(error instanceof DOMException && error.name === "AbortError")) download();
    }
  }

  return (
    <section aria-labelledby="card-label" className="flex flex-col items-center gap-3 rounded-lg border border-line bg-surface p-4 text-center">
      {/* Theme tokens for the canvas: the card wears the business theme, the panel stays neutral. */}
      <div ref={scope} data-theme-biz={data.theme} hidden />
      <h2 id="card-label" className="text-base font-semibold text-ink">
        {c.title}
      </h2>
      <p className="text-sm text-ink-muted">{c.hint}</p>
      <div role="radiogroup" aria-label={c.formatLabel} className="flex flex-wrap justify-center gap-2">
        {CARD_FORMATS.map((id) => (
          <Chip key={id} selected={format === id} onSelect={() => setFormat(id)}>
            {c.formats[id].label}
          </Chip>
        ))}
      </div>
      <p className="text-sm text-ink-muted" aria-live="polite">
        {f.hint}
      </p>
      {/* Same visual height for every format, so switching does not make the page jump. */}
      <div className="flex h-[384px] items-center justify-center" aria-busy={state.status === "loading"}>
        {state.status === "ready" ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL drawn in the browser
          <img
            src={state.url}
            alt={c.previewAlt(data.name, f.label)}
            width={px.width}
            height={px.height}
            style={{ aspectRatio: `${px.width} / ${px.height}` }}
            className="h-auto max-h-full w-auto max-w-[min(100%,384px)] rounded-xl border border-line shadow-sm"
          />
        ) : (
          <div
            style={{ aspectRatio: `${px.width} / ${px.height}` }}
            className="flex h-full max-w-full items-center justify-center rounded-xl border border-line bg-paper p-4 text-sm text-ink-muted"
          >
            {state.status === "loading" ? (
              <span className="animate-pulse">{c.loading}</span>
            ) : (
              <span role="alert">{c.error}</span>
            )}
          </div>
        )}
      </div>
      {state.status === "error" ? (
        <Button
          variant="secondary"
          onClick={() => setAttempt((n) => n + 1)}
        >
          {c.retry}
        </Button>
      ) : (
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          {state.status === "ready" && state.canShare ? (
            <Button onClick={share}>
              <Share2 aria-hidden="true" className="h-5 w-5" />
              {c.share}
            </Button>
          ) : null}
          <Button variant={state.status === "ready" && state.canShare ? "secondary" : "primary"} onClick={download} disabled={state.status !== "ready"}>
            <Download aria-hidden="true" className="h-5 w-5" />
            {c.download}
          </Button>
        </div>
      )}
      <p className="text-xs text-ink-muted">{c.auto}</p>
    </section>
  );
}
