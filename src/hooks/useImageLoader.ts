/**
 * Handles blob creation & RAM cleanup for the working image set.
 *
 * Owns the `ImageItem[]` list end-to-end: creating Blob URLs on drop,
 * reading basic dimensions via `Image()` (never full EXIF — that's lazy,
 * see useExifReader), and revoking Blob URLs whenever an item is removed,
 * replaced, or the whole set is cleared/unmounted.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ImageItem } from '../types/image';
import { computeAspectRatio, formatFileSize } from '../utils/formatters';
import { revokeObjectUrl } from '../utils/memory';

let idCounter = 0;
function createId(): string {
  idCounter += 1;
  return `img-${Date.now()}-${idCounter}`;
}

function readDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error(`Failed to read dimensions for ${url}`));
    img.src = url;
  });
}

export function useImageLoader() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const imagesRef = useRef<ImageItem[]>(images);
  imagesRef.current = images;

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const incoming = Array.from(files).filter((file) => file.type.startsWith('image/'));
    if (incoming.length === 0) return;

    const created = await Promise.all(
      incoming.map(async (file): Promise<ImageItem | null> => {
        const previewUrl = URL.createObjectURL(file);
        try {
          const { width, height } = await readDimensions(previewUrl);
          return {
            id: createId(),
            file,
            previewUrl,
            name: file.name,
            sizeFormatted: formatFileSize(file.size),
            dimensions: { width, height, aspectRatio: computeAspectRatio(width, height) },
            rating: 0,
            isLiked: false,
            metadataLoaded: false,
          };
        } catch {
          // Corrupt/unreadable image — drop it and free the URL immediately.
          revokeObjectUrl(previewUrl);
          return null;
        }
      }),
    );

    const validItems = created.filter((item): item is ImageItem => item !== null);
    if (validItems.length > 0) setImages((prev) => [...prev, ...validItems]);
  }, []);

  const removeImage = useCallback((id: string) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      revokeObjectUrl(target?.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const clearAll = useCallback(() => {
    setImages((prev) => {
      for (const item of prev) revokeObjectUrl(item.previewUrl);
      return [];
    });
  }, []);

  const reorderImages = useCallback((activeId: string, overId: string) => {
    if (activeId === overId) return;
    setImages((prev) => {
      const oldIndex = prev.findIndex((item) => item.id === activeId);
      const newIndex = prev.findIndex((item) => item.id === overId);
      if (oldIndex === -1 || newIndex === -1) return prev;

      const next = prev.slice();
      const [moved] = next.splice(oldIndex, 1);
      next.splice(newIndex, 0, moved);
      return next;
    });
  }, []);

  const updateImage = useCallback((id: string, updates: Partial<ImageItem>) => {
    setImages((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  }, []);

  // Replaces the manual order wholesale — e.g. to "bake in" a sorted view
  // as the new manual order when the user switches back to Manual sort.
  const commitOrder = useCallback((newOrder: ImageItem[]) => {
    setImages(newOrder);
  }, []);

  // Belt-and-braces: free every remaining Blob URL if the app unmounts.
  useEffect(() => {
    return () => {
      for (const item of imagesRef.current) revokeObjectUrl(item.previewUrl);
    };
  }, []);

  return { images, addFiles, removeImage, clearAll, reorderImages, updateImage, commitOrder };
}
