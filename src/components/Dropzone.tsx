/**
 * Full-screen drag/drop target.
 *
 * Renders the empty-state call-to-action when there are no images yet, and
 * a full-viewport glassmorphism overlay whenever files are being dragged
 * over the window (on top of the grid, once images exist).
 */
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { UploadCloud } from 'lucide-react';

interface DropzoneProps {
  onFilesAdded: (files: FileList) => void;
  hasImages: boolean;
}

export function Dropzone({ onFilesAdded, hasImages }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function isFileDrag(event: DragEvent) {
      return Boolean(event.dataTransfer?.types.includes('Files'));
    }

    function handleDragEnter(event: DragEvent) {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      dragDepth.current += 1;
      setIsDragging(true);
    }

    function handleDragOver(event: DragEvent) {
      if (!isFileDrag(event)) return;
      event.preventDefault();
    }

    function handleDragLeave(event: DragEvent) {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setIsDragging(false);
    }

    function handleDrop(event: DragEvent) {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      dragDepth.current = 0;
      setIsDragging(false);
      if (event.dataTransfer?.files.length) onFilesAdded(event.dataTransfer.files);
    }

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);
    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, [onFilesAdded]);

  const handleBrowseClick = useCallback(() => inputRef.current?.click(), []);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (event.target.files?.length) onFilesAdded(event.target.files);
      event.target.value = '';
    },
    [onFilesAdded],
  );

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleInputChange}
      />

      {!hasImages && (
        <div className="flex h-screen w-full flex-col items-center justify-center px-6 text-center">
          <button
            type="button"
            onClick={handleBrowseClick}
            className="flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-white/15 bg-white/5 px-16 py-20 backdrop-blur-xl transition hover:border-white/30 hover:bg-white/[0.07]"
          >
            <UploadCloud className="h-14 w-14 text-white/40" strokeWidth={1.5} />
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-white/90">Drop images here</p>
              <p className="mt-1 text-sm text-white/40">or click to browse your files</p>
            </div>
          </button>
        </div>
      )}

      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-md"
          >
            <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-white/30 bg-white/5 px-20 py-16">
              <UploadCloud className="h-16 w-16 text-white/80" strokeWidth={1.5} />
              <p className="font-display text-2xl font-bold tracking-tight text-white/90">Drop to add images</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
