/**
 * Lazy exifr parser hook.
 *
 * Per the "Lazy EXIF Reading" architectural rule, this is never run for the
 * whole batch on drop — only invoked on-demand (hover/inspect/select) by
 * callers such as ImageInspector.
 */
import { useCallback, useState } from 'react';
import exifr from 'exifr';
import type { ImageItem, ImageMetadata } from '../types/image';
import { formatExposureTime, formatFocalLength } from '../utils/formatters';

interface RawExif {
  Make?: string;
  Model?: string;
  ExposureTime?: number;
  FNumber?: number;
  ISO?: number;
  FocalLength?: number;
  ColorSpace?: number | string;
  DateTimeOriginal?: Date | string;
  Software?: string;
  [key: string]: unknown;
}

export function useExifReader() {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const readExif = useCallback(async (item: ImageItem): Promise<ImageMetadata> => {
    setLoadingId(item.id);
    try {
      const raw = ((await exifr.parse(item.file, { tiff: true, exif: true, gps: false })) ??
        {}) as RawExif;

      return {
        make: raw.Make,
        model: raw.Model,
        exposureTime:
          typeof raw.ExposureTime === 'number' ? formatExposureTime(raw.ExposureTime) : undefined,
        fNumber: raw.FNumber,
        iso: raw.ISO,
        focalLength:
          typeof raw.FocalLength === 'number' ? formatFocalLength(raw.FocalLength) : undefined,
        colorSpace: raw.ColorSpace !== undefined ? String(raw.ColorSpace) : undefined,
        createdDate: raw.DateTimeOriginal ? new Date(raw.DateTimeOriginal).toLocaleString() : undefined,
        software: raw.Software,
        rawExif: raw as Record<string, unknown>,
      };
    } catch {
      // Unreadable/absent EXIF is not an error state — just no metadata.
      return {};
    } finally {
      setLoadingId((current) => (current === item.id ? null : current));
    }
  }, []);

  return { readExif, loadingId };
}
