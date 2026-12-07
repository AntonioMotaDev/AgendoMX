"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CropRect } from "@/lib/crop";
import { compressImage, MAX_SOURCE_BYTES } from "@/lib/image-compress";
import { copy } from "@/lib/copy";
import type { ImageKind } from "@/lib/images";
import { removeBusinessImageAction, uploadBusinessImageAction } from "@/server/actions/media";

const t = copy.panel.profile.images;

type Status = "idle" | "processing" | "uploading" | "removing";

/**
 * Pick a photo, frame it (crop editor), shrink it in the browser, upload it and show it at once.
 * One instance per image (logo, cover). The caller renders the file input, the crop dialog and the feedback.
 */
export function useImageUpload(kind: ImageKind, currentUrl: string | null) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  // Local preview of what was just uploaded, until the refreshed page brings the real URL.
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  // The photo waiting in the crop editor, with its local object URL.
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function closeEditor() {
    if (picked) URL.revokeObjectURL(picked.url);
    setPicked(null);
  }

  function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // lets the same photo be picked again
    if (!file) return;
    setError(null);
    setMessage(null);
    // Same early checks as compressImage, so an unusable file never opens the editor.
    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") return setError(t.errors.not_image);
    if (file.size > MAX_SOURCE_BYTES) return setError(t.errors.source_too_large);
    setPicked({ file, url: URL.createObjectURL(file) });
  }

  async function upload(file: File, crop: CropRect) {
    closeEditor();
    setStatus("processing");
    const compressed = await compressImage(file, kind, crop);
    if (!compressed.ok) {
      setStatus("idle");
      return setError(t.errors[compressed.error]);
    }

    setStatus("uploading");
    const form = new FormData();
    form.set("kind", kind);
    form.set("file", new File([compressed.blob], `${kind}.${compressed.blob.type === "image/webp" ? "webp" : "jpg"}`, { type: compressed.blob.type }));
    const result = await uploadBusinessImageAction(form);
    setStatus("idle");
    if (!result.ok) return setError(result.error.message);

    setPreview(URL.createObjectURL(compressed.blob));
    setRemoved(false);
    setMessage(t.saved);
    router.refresh();
  }

  async function remove() {
    setError(null);
    setMessage(null);
    setStatus("removing");
    const result = await removeBusinessImageAction(kind);
    setStatus("idle");
    if (!result.ok) return setError(result.error.message);
    setPreview(null);
    setRemoved(true);
    setMessage(t.removed);
    router.refresh();
  }

  return {
    input,
    /** The URL to show now: what was just uploaded, else the saved one (nothing right after removing it). */
    shown: removed ? null : (preview ?? currentUrl),
    busy: status !== "idle",
    status,
    error,
    message,
    picked,
    onPick,
    openPicker: () => input.current?.click(),
    closeEditor,
    upload,
    remove,
  };
}

export type ImageUpload = ReturnType<typeof useImageUpload>;
