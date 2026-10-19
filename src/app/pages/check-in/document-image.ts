import { DOCUMENT_UPLOAD_CONTENT_TYPES, DOCUMENT_UPLOAD_MAX_BYTES } from '@hapu/guest-contracts';
import type { LocaleFallback } from '../../core/format/locale-fallback';

export type ImageProblem = 'wrong_type' | 'too_large';

export class DocumentImageError extends Error {
  constructor(readonly problem: ImageProblem) {
    super(problem);
    this.name = 'DocumentImageError';
  }
}

/** Long edge of re-encoded photos: sharp enough to read a document, light on roaming data. */
const MAX_EDGE = 2560;
const JPEG_QUALITY = 0.88;

function accepted(type: string): boolean {
  return (DOCUMENT_UPLOAD_CONTENT_TYPES as readonly string[]).includes(type);
}

/**
 * Readies a document photo for upload. Where the browser can decode images,
 * the photo is re-encoded as JPEG at most 2560 px wide: modern phone photos
 * shrink well under the 10 MB limit, and the camera's metadata (including
 * GPS location) is not sent along. Otherwise the original is sent if the API
 * accepts its type and size.
 */
export async function prepareDocumentImage(file: Blob): Promise<Blob> {
  if (!accepted(file.type)) throw new DocumentImageError('wrong_type');
  const reencoded = await reencode(file).catch(() => null);
  const result = reencoded ?? file;
  if (result.size > DOCUMENT_UPLOAD_MAX_BYTES) throw new DocumentImageError('too_large');
  return result;
}

async function reencode(file: Blob): Promise<Blob | null> {
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') return null;
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
    );
  } finally {
    bitmap.close();
  }
}

/** "10 MB" in the interface locale. */
export function formatMegabytes(
  locale: string,
  bytes: number,
  fallback: LocaleFallback | null = null,
): string {
  if (fallback) return fallback.megabytes(bytes / (1024 * 1024));
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'megabyte',
    maximumFractionDigits: 0,
  }).format(bytes / (1024 * 1024));
}
