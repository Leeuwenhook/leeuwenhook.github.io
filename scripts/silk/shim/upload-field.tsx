"use client";

// 代替原来的上传组件：图片只在浏览器里读取和显示（blob:），不发送到任何地方。
import { useState } from "react";

export type Uploaded = { id: string; name: string; kind: "png" | "jpg" | "tiff" | "pdf"; width: number | null; height: number | null; hasPreview: boolean };

const MAX = 50 * 1024 * 1024;
const files = new Map<string, Uploaded & { url: string }>();
let count = 0;

export const findUpload = (id: string) => files.get(id) ?? null;
export const previewUrl = (id: string) => files.get(id)?.url ?? "";

export async function uploadFile(file: File, _purpose?: "design" | "quote"): Promise<Uploaded> {
  if (file.size > MAX) throw new Error("Files must be 50 MB or smaller.");
  const kind = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : null;
  if (!kind) throw new Error("This demo previews PNG and JPG only. TIFF and PDF files need the full version.");
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error("That image could not be read.");
  }
  const upload = { id: `local-${++count}`, name: file.name, kind, width: image.naturalWidth, height: image.naturalHeight, hasPreview: true, url } as const;
  files.set(upload.id, upload);
  return upload;
}

/** 站内的示例图。CSP 不允许任何 fetch，所以经由画布读出来。 */
export async function sampleFile(): Promise<File> {
  const image = new Image();
  image.src = "/images/sample-artwork.png";
  await image.decode();
  const canvas = Object.assign(document.createElement("canvas"), { width: image.naturalWidth, height: image.naturalHeight });
  canvas.getContext("2d")!.drawImage(image, 0, 0);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  return new File([blob!], "sample-artwork.png", { type: "image/png" });
}

export function useUpload(purpose: "design" | "quote", onDone: (u: Uploaded) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const send = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onDone(await uploadFile(file, purpose));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, send };
}

export const ACCEPT = ".png,.jpg,.jpeg,.tif,.tiff,.pdf,image/png,image/jpeg,image/tiff,application/pdf";
