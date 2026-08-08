import { useCallback, useMemo, useState } from 'react';
import { Dropzone } from './components/Dropzone';
import { HeaderToolbar, type FilterOption, type SortOption } from './components/HeaderToolbar';
import { MasonryGrid, type LayoutDirection } from './components/MasonryGrid';
import { ImageInspector } from './components/ImageInspector';
import { OnboardingModal } from './components/OnboardingModal';
import { useImageLoader } from './hooks/useImageLoader';
import { useExifReader } from './hooks/useExifReader';
import type { ImageMetadata } from './types/image';

const ONBOARDING_STORAGE_KEY = 'masonrylens:onboarding-dismissed';

function App() {
  const { images, addFiles, removeImage, clearAll, reorderImages, updateImage, commitOrder } = useImageLoader();
  const { readExif } = useExifReader();

  const [columnCount, setColumnCount] = useState(4);
  const [sortBy, setSortBy] = useState<SortOption>('manual');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [layoutDirection, setLayoutDirection] = useState<LayoutDirection>('vertical');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(() => {
    try {
      return localStorage.getItem(ONBOARDING_STORAGE_KEY) !== 'true';
    } catch {
      // Storage unavailable (e.g. private browsing) — default to showing it.
      return true;
    }
  });

  const dismissOnboarding = useCallback(() => {
    setIsOnboardingOpen(false);
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // Nothing to persist to — the modal simply reappears next visit.
    }
  }, []);

  const handleFilesAdded = useCallback((files: FileList) => void addFiles(files), [addFiles]);

  const handleRate = useCallback((id: string, rating: number) => updateImage(id, { rating }), [updateImage]);

  const handleToggleLike = useCallback(
    (id: string) => {
      const target = images.find((image) => image.id === id);
      if (target) updateImage(id, { isLiked: !target.isLiked });
    },
    [images, updateImage],
  );

  const handleMetadataLoaded = useCallback(
    (id: string, metadata: ImageMetadata) => updateImage(id, { metadata, metadataLoaded: true }),
    [updateImage],
  );

  const handleRemove = useCallback(
    (id: string) => {
      setSelectedId((current) => (current === id ? null : current));
      removeImage(id);
    },
    [removeImage],
  );

  // Sorted against the *full* set (never the filtered view) so that
  // switching back to Manual can "bake in" the full sorted order below —
  // not just whatever happened to be visible under the active filter.
  const sortedImages = useMemo(() => {
    if (sortBy === 'name') return [...images].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'size') return [...images].sort((a, b) => b.file.size - a.file.size);
    if (sortBy === 'rating') return [...images].sort((a, b) => b.rating - a.rating);
    return images; // manual — already reflects the current manual order
  }, [images, sortBy]);

  const visibleImages = useMemo(() => {
    if (filterBy === 'liked') return sortedImages.filter((image) => image.isLiked);
    if (filterBy === 'rated') return sortedImages.filter((image) => image.rating > 0);
    return sortedImages;
  }, [sortedImages, filterBy]);

  // Switching to Manual should freeze the images right where the current
  // sort left them, rather than snapping back to the old drag order.
  const handleSortByChange = useCallback(
    (next: SortOption) => {
      if (next === 'manual' && sortBy !== 'manual') commitOrder(sortedImages);
      setSortBy(next);
    },
    [sortBy, sortedImages, commitOrder],
  );

  return (
    <div className="relative min-h-screen bg-neutral-950 text-white">
      <Dropzone onFilesAdded={handleFilesAdded} hasImages={images.length > 0} />

      {images.length > 0 && (
        <>
          <HeaderToolbar
            imageCount={images.length}
            columnCount={columnCount}
            onColumnCountChange={setColumnCount}
            sortBy={sortBy}
            onSortByChange={handleSortByChange}
            filterBy={filterBy}
            onFilterByChange={setFilterBy}
            layoutDirection={layoutDirection}
            onLayoutDirectionChange={setLayoutDirection}
            onClearAll={clearAll}
            onAddMore={handleFilesAdded}
          />
          <MasonryGrid
            images={visibleImages}
            columnCount={columnCount}
            direction={layoutDirection}
            onReorder={reorderImages}
            onSelect={setSelectedId}
            onRate={handleRate}
            onToggleLike={handleToggleLike}
            onRemove={handleRemove}
          />
        </>
      )}

      <ImageInspector
        images={visibleImages}
        selectedId={selectedId}
        onClose={() => setSelectedId(null)}
        onNavigate={setSelectedId}
        onRate={handleRate}
        onToggleLike={handleToggleLike}
        readExif={readExif}
        onMetadataLoaded={handleMetadataLoaded}
      />

      <OnboardingModal isOpen={isOnboardingOpen} onDismiss={dismissOnboarding} />
    </div>
  );
}

export default App;
