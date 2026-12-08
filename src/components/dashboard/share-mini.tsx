"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import { copy } from "@/lib/copy";

const c = copy.onboarding.done;
const t = copy.panel.agenda;

interface Props {
  publicUrl: string;
  publicHost: string;
  slug: string;
  businessName: string;
  /** SVG of the QR code, drawn on the server. */
  qrSvg: string;
}

/** Compact "share my page" card for the agenda: QR, link, copy and (where the device has it) the share sheet. */
export function ShareMini({ publicUrl, publicHost, slug, businessName, qrSvg }: Props) {
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: the link stays on screen for manual copy.
    }
  }

  async function share() {
    try {
      await navigator.share({ title: businessName, text: c.shareText(businessName), url: publicUrl });
    } catch {
      // The user dismissed the share sheet.
    }
  }

  const btn = "inline-flex min-h-11 items-center gap-1.5 rounded-control px-3.5 text-[13px] font-bold transition-[transform,background-color] duration-150 active:scale-[0.97]";
  return (
    <section id="compartir" aria-labelledby="share-title" className="panel-hero relative scroll-mt-4 overflow-hidden rounded-card p-4 text-pa-on shadow-lift">
      {/* Decoration only: a glow of the theme's accent and the brand's time-block bars, behind the content. */}
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-10 h-44 w-44 rounded-full bg-th-accent/30 blur-2xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-3 right-6 h-3 w-24 rounded-full bg-white/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-3 right-36 h-3 w-12 rounded-full bg-white/[0.07]" />
      <div className="relative flex items-center gap-4">
        {/* The QR keeps dark modules on white so it scans on any screen. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- inline data URL */}
        <img
          src={`data:image/svg+xml;utf8,${encodeURIComponent(qrSvg)}`}
          alt={t.qrAlt(`${publicHost}/${slug}`)}
          width={96}
          height={96}
          className="h-24 w-24 shrink-0 rounded-2xl bg-white shadow-[0_0_0_4px_rgb(255_255_255/0.08)]"
        />
        <div className="min-w-0 flex-1">
          <h2 id="share-title" className="text-xs font-bold uppercase tracking-[0.08em] text-pa-on">
            {t.shareTitle}
          </h2>
          <p className="mt-1 text-[17px] font-extrabold leading-snug tracking-tight text-pa-on [overflow-wrap:anywhere]">
            {publicHost}/{slug}
          </p>
          <p className="mt-0.5 text-[13px] text-pa-on">{t.shareHint}</p>
        </div>
      </div>
      <div className="relative mt-3.5 flex flex-wrap gap-2">
        <button type="button" className={`${btn} bg-pa-on text-pa hover:bg-pa-on/90`} onClick={copyLink}>
          {copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
          {copied ? c.copied : c.copy}
        </button>
        {canShare ? (
          <button type="button" className={`${btn} border border-pa-on/30 bg-pa-on/10 text-pa-on hover:bg-pa-on/20`} onClick={share}>
            <Share2 aria-hidden="true" className="h-4 w-4" />
            {c.share}
          </button>
        ) : null}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {copied ? c.copied : ""}
      </p>
    </section>
  );
}
