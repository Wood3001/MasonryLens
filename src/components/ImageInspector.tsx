/**
 * Fullscreen overlay with PanZoom controls.
 *
 * Owns navigation (arrows/Escape/ArrowKeys), rating/like shortcuts, and
 * triggers the lazy EXIF read the moment an image is opened for inspection
 * — never before.
 */
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { ChevronLeft, ChevronRight, Heart, Info, Star, X } from 'lucide-react';
import type { ImageItem, ImageMetadata } from '../types/image';
import { MetadataDrawer } from './MetadataDrawer';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

interface ImageInspectorProps {
  images: ImageItem[];
  selectedId: string | null;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onRate: (id: string, rating: number) => void;
  onToggleLike: (id: string) => void;
  readExif: (item: ImageItem) => Promise<ImageMetadata>;
  onMetadataLoaded: (id: string, metadata: ImageMetadata) => void;
}

export function ImageInspector({
  images,
  selectedId,
  onClose,
  onNavigate,
  onRate,
  onToggleLike,
  readExif,
  onMetadataLoaded,
}: ImageInspectorProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);

  const index = images.findIndex((item) => item.id === selectedId);
  const image = index >= 0 ? images[index] : null;

  const goNext = useCallback(() => {
    if (index >= 0 && index < images.length - 1) onNavigate(images[index + 1].id);
  }, [index, images, onNavigate]);

  const goPrev = useCallback(() => {
    if (index > 0) onNavigate(images[index - 1].id);
  }, [index, images, onNavigate]);

  useKeyboardShortcuts({
    enabled: Boolean(image),
    onEscape: onClose,
    onNext: goNext,
    onPrev: goPrev,
    onToggleLike: () => image && onToggleLike(image.id),
    onRate: (rating) => image && onRate(image.id, rating),
    onSpace: () => setDrawerOpen((open) => !open),
  });

  // Lazy EXIF read: fires only once, the instant an image is inspected.
  useEffect(() => {
    if (!image || image.metadataLoaded) return;
    let cancelled = false;
    setIsLoadingMeta(true);
    readExif(image)
      .then((metadata) => {
        if (!cancelled) onMetadataLoaded(image.id, metadata);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingMeta(false);
      });
    return () => {
      cancelled = true;
    };
  }, [image, readExif, onMetadataLoaded]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-200 flex bg-black/95 backdrop-blur-2xl"
        >
          <div className="relative flex-1 overflow-hidden">
            <TransformWrapper key={image.id} centerOnInit doubleClick={{ mode: 'toggle' }} wheel={{ step: 0.15 }}>
              <TransformComponent
                wrapperClass="!h-full !w-full"
                contentClass="!h-full !w-full !flex !items-center !justify-center"
              >
                <img
                  src={image.previewUrl}
                  alt={image.name}
                  draggable={false}
                  className="max-h-screen max-w-full select-none object-contain"
                />
              </TransformComponent>
            </TransformWrapper>

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
              <div className="pointer-events-auto rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-xl">
                {index + 1} / {images.length}
              </div>
              <div className="pointer-events-auto flex gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen((open) => !open)}
                  className={`rounded-full p-2 backdrop-blur-xl transition ${
                    drawerOpen ? 'bg-white/25 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }`}
                  aria-label="Toggle metadata"
                >
                  <Info className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-white/10 p-2 text-white/70 backdrop-blur-xl transition hover:bg-white/20 hover:text-white"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {index > 0 && (
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white/70 backdrop-blur-xl transition hover:bg-white/20 hover:text-white"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            {index < images.length - 1 && (
              <button
                type="button"
                onClick={goNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white/70 backdrop-blur-xl transition hover:bg-white/20 hover:text-white"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4">
              <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 backdrop-blur-xl">
                <button type="button" onClick={() => onToggleLike(image.id)} aria-label="Toggle like">
                  <Heart
                    className={`h-4 w-4 transition ${
                      image.isLiked ? 'fill-red-400 text-red-400' : 'text-white/60 hover:text-white'
                    }`}
                  />
                </button>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => onRate(image.id, star === image.rating ? 0 : star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-4 w-4 transition ${
                          star <= image.rating ? 'fill-amber-400 text-amber-400' : 'text-white/40 hover:text-white/70'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <MetadataDrawer image={image} isOpen={drawerOpen} isLoading={isLoadingMeta} onClose={() => setDrawerOpen(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
