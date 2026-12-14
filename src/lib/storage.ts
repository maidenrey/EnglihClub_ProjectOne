import { put } from "@vercel/blob";

const MAX_EVIDENCE_BYTES = 5 * 1024 * 1024;
const allowedMime = new Set(["image/jpeg", "image/png", "application/pdf"]);

export function validateEvidence(file: File | null) {
  if (!file || file.size <= 0) return { ok: false as const, error: "File bukti wajib diunggah." };
  if (file.size > MAX_EVIDENCE_BYTES) return { ok: false as const, error: "Ukuran bukti maksimal 5MB." };
  if (!allowedMime.has(file.type)) return { ok: false as const, error: "Format bukti hanya JPG, PNG, atau PDF." };
  return { ok: true as const };
}

export async function uploadEvidence(file: File) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("BLOB_READ_WRITE_TOKEN belum dikonfigurasi.");
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const isJpeg = file.type === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = file.type === "image/png" && bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  const isPdf = file.type === "application/pdf" && new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
  if (!isJpeg && !isPng && !isPdf) throw new Error("Tipe file tidak cocok dengan isi file. Gunakan JPEG, PNG, atau PDF asli.");
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "evidence";
  const blob = await put(`evidence/${crypto.randomUUID()}-${safeName}`, file, {
    access: "private",
    addRandomSuffix: false,
    contentType: file.type,
  });
  return { url: blob.url, mime: file.type, size: file.size };
}
