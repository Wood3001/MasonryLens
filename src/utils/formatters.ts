/**
 * File size formatting & numeric helpers.
 */

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** Formats a byte count into a human-readable string, e.g. "4.32 MB". */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';

  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    SIZE_UNITS.length - 1,
  );
  const value = bytes / 1024 ** exponent;
  const precision = exponent === 0 ? 0 : value < 10 ? 2 : 1;

  return `${value.toFixed(precision)} ${SIZE_UNITS[exponent]}`;
}

/** Formats an EXIF exposure time (in seconds) as e.g. "1/125s" or "2s". */
export function formatExposureTime(seconds: number): string | undefined {
  if (!Number.isFinite(seconds) || seconds <= 0) return undefined;
  if (seconds >= 1) return `${Number(seconds.toFixed(1))}s`;
  return `1/${Math.round(1 / seconds)}s`;
}

/** Formats an EXIF focal length (in mm) as e.g. "50mm". */
export function formatFocalLength(mm: number): string | undefined {
  if (!Number.isFinite(mm) || mm <= 0) return undefined;
  return `${Math.round(mm)}mm`;
}

/** Computes width/height aspect ratio, guarding against a zero height. */
export function computeAspectRatio(width: number, height: number): number {
  return height > 0 ? width / height : 1;
}
