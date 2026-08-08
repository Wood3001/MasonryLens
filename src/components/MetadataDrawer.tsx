/**
 * EXIF and file attribute inspector — a slide-in side panel shown from
 * ImageInspector. Reads whatever is already on the ImageItem; the actual
 * lazy EXIF fetch happens in useExifReader / ImageInspector.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import type { ImageItem } from '../types/image';

interface MetadataDrawerProps {
  image: ImageItem;
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
}

function Row({ label, value }: { label: string; value?: string | number }) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 py-2 text-sm">
      <span className="text-white/40">{label}</span>
      <span className="truncate font-medium text-white/85">{value}</span>
    </div>
  );
}

export function MetadataDrawer({ image, isOpen, isLoading, onClose }: MetadataDrawerProps) {
  const meta = image.metadata;
  const hasExif = Boolean(
    meta && (meta.make || meta.model || meta.exposureTime || meta.fNumber || meta.iso || meta.focalLength),
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="relative z-10 flex h-full w-80 shrink-0 flex-col overflow-y-auto border-l border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white/70">Details</h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white"
              aria-label="Close details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <section className="mb-6">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/30">File</h3>
            <Row label="Name" value={image.name} />
            <Row label="Size" value={image.sizeFormatted} />
            <Row label="Dimensions" value={`${image.dimensions.width} × ${image.dimensions.height}`} />
            <Row label="Aspect Ratio" value={image.dimensions.aspectRatio.toFixed(2)} />
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/30">EXIF</h3>

            {isLoading && (
              <div className="flex items-center gap-2 py-4 text-sm text-white/40">
                <Loader2 className="h-4 w-4 animate-spin" />
                Reading metadata…
              </div>
            )}

            {!isLoading && meta && (
              <>
                <Row label="Camera Make" value={meta.make} />
                <Row label="Camera Model" value={meta.model} />
                <Row label="Exposure" value={meta.exposureTime} />
                <Row label="Aperture" value={meta.fNumber ? `f/${meta.fNumber}` : undefined} />
                <Row label="ISO" value={meta.iso} />
                <Row label="Focal Length" value={meta.focalLength} />
                <Row label="Color Space" value={meta.colorSpace} />
                <Row label="Date Taken" value={meta.createdDate} />
                <Row label="Software" value={meta.software} />
                {!hasExif && <p className="py-3 text-sm text-white/30">No EXIF data found.</p>}
              </>
            )}
          </section>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
