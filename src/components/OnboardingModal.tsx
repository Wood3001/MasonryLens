/**
 * First-run welcome modal. Shown once (persisted via localStorage), on top
 * of the ML_OnboardBG.png background image, with a large dismiss X.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onDismiss: () => void;
}

export function OnboardingModal({ isOpen, onDismiss }: OnboardingModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-300 flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/60"
          >
            {/*
              The source image reserves its own top band as solid black for
              copy, with the photo collage filling the bottom — matching the
              aspect ratio keeps that composition intact instead of cropping
              or forcing text over the photos.
            */}
            <div
              className="relative aspect-1672/941 w-full bg-cover bg-top"
              style={{ backgroundImage: 'url(/images/ML_OnboardBG.png)' }}
            >
              <button
                type="button"
                onClick={onDismiss}
                className="absolute right-4 top-4 rounded-full bg-black/50 p-2.5 text-white/80 backdrop-blur-xl transition hover:bg-black/70 hover:text-white"
                aria-label="Dismiss welcome message"
              >
                <X className="h-7 w-7" strokeWidth={2.5} />
              </button>

              <div className="pointer-events-none absolute inset-x-0 top-[6%] flex flex-col items-center gap-3 px-10 text-center sm:top-[8%]">
                <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Welcome to MasonryLens
                </h1>
                <p className="max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                  Drag and drop your photos to sort, rate, and compare. 100% private—your images
                  process locally and never leave your device.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
