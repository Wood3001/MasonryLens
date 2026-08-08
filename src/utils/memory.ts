/**
 * URL.revokeObjectURL safety wrappers.
 *
 * Every ImageItem's `previewUrl` is a Blob URL created with
 * `URL.createObjectURL`. Browsers keep those alive in RAM until explicitly
 * revoked, so any code path that removes, replaces, or clears an ImageItem
 * MUST route through these helpers to avoid leaking memory across large
 * batches.
 */
import type { ImageItem } from '../types/image';

/** Revokes a single Blob URL. Safe to call with an empty/undefined value. */
export function revokeObjectUrl(url?: string | null): void {
  if (!url) return;
  try {
    URL.revokeObjectURL(url);
  } catch {
    // Already revoked or never a blob: URL — nothing to clean up.
  }
}

/** Revokes the preview URLs for a whole batch of images. */
export function revokeImageUrls(images: ImageItem[]): void {
  for (const image of images) revokeObjectUrl(image.previewUrl);
}
