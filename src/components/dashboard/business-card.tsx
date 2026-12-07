"use client";

import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";
import { BusinessAvatar } from "./business-avatar";
import { ImageCropDialog } from "./image-crop-dialog";
import { ImageEditButton } from "./image-edit-button";
import { useImageUpload, type ImageUpload } from "./use-image-upload";

const t = copy.panel.profile.images;

interface Props {
  name: string;
  /** "Barbería · Guadalajara". */
  subtitle: string;
  /** "agendomx.com/barberia-juan". */
  address: string;
  logoUrl: string | null;
  coverUrl: string | null;
  /** What to draw while there is no cover photo (the theme's time-block art, rendered on the server). */
  coverFallback: ReactNode;
}

const statusText = (up: ImageUpload) => (up.status === "processing" ? t.processing : up.status === "uploading" ? t.uploading : up.status === "removing" ? t.removing : "");

/** Spinner laid over an image while it is being prepared, uploaded or removed. */
function Busy({ show, className }: { show: boolean; className?: string }) {
  return show ? (
    <span aria-hidden="true" className={cn("absolute inset-0 flex items-center justify-center bg-ink/35", className)}>
      <LoaderCircle className="h-6 w-6 animate-spin text-paper motion-reduce:animate-none" />
    </span>
  ) : null;
}

/**
 * The business card at the top of Perfil: cover and logo as the public page shows them,
 * each with its own edit control, so the photos change right here (no separate screen).
 */
export function BusinessCard({ name, subtitle, address, logoUrl, coverUrl, coverFallback }: Props) {
  const logo = useImageUpload("logo", logoUrl);
  const cover = useImageUpload("cover", coverUrl);
  const editing = [logo, cover].find((up) => up.picked);
  const feedback = [cover, logo].find((up) => up.error) ?? [cover, logo].find((up) => up.message);

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-card border border-line/80 bg-surface shadow-card [contain:paint]">
        <div className="relative aspect-[5/2] bg-th-cover">
          {cover.shown ? (
            // eslint-disable-next-line @next/next/no-img-element -- served by our own /media route, already compressed
            <img src={cover.shown} alt={t.altCover(name)} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            coverFallback
          )}
          <Busy show={cover.busy} />
          <ImageEditButton variant="pill" label={t.whatCover} hasImage={cover.shown !== null} busy={cover.busy} onChoose={cover.openPicker} onRemove={cover.remove} className="right-2.5 top-2.5" />
        </div>
        <div className="px-4 pb-4">
          <div className="relative -mt-9 h-[72px] w-[72px]">
            <BusinessAvatar name={name} logoUrl={logo.shown} className="h-[72px] w-[72px] border-4 border-surface text-2xl shadow-card" />
            <Busy show={logo.busy} className="rounded-full" />
            <ImageEditButton variant="badge" label={t.whatLogo} hasImage={logo.shown !== null} busy={logo.busy} onChoose={logo.openPicker} onRemove={logo.remove} className="-bottom-1 -right-1" />
          </div>
          <p className="mt-2 truncate text-lg font-extrabold tracking-tight text-ink">{name}</p>
          <p className="text-sm text-ink-muted">{subtitle}</p>
          <p className="mt-1 break-all text-sm font-semibold text-brand-ink">{address}</p>
        </div>
      </div>

      {feedback?.error ? <Alert tone="error">{feedback.error}</Alert> : feedback?.message ? <Alert tone="success">{feedback.message}</Alert> : null}
      <p role="status" aria-live="polite" className="sr-only">
        {statusText(cover) || statusText(logo)}
      </p>

      {([["logo", logo, t.whatLogo], ["cover", cover, t.whatCover]] as const).map(([kind, up, what]) => (
        <input key={kind} ref={up.input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label={`${t.choose}: ${what}`} data-testid={`${kind}-file`} onChange={up.onPick} />
      ))}
      {editing?.picked ? (
        <ImageCropDialog url={editing.picked.url} kind={editing === logo ? "logo" : "cover"} onCancel={editing.closeEditor} onConfirm={(crop) => void editing.upload(editing.picked!.file, crop)} />
      ) : null}
    </div>
  );
}
