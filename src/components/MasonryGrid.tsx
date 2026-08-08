/**
 * dnd-kit sortable container in masonry style.
 *
 * Supports two reading orders, toggled from HeaderToolbar:
 * - "vertical": native CSS multi-column layout — each column fills
 *   top-to-bottom before the next column starts (DOM order == column-major).
 * - "horizontal": images are distributed round-robin into `columnCount`
 *   flex columns, so consecutive images read left-to-right across a row
 *   before wrapping down (DOM order == row-major).
 *
 * Either way, dnd-kit's sortable context drives reordering by array
 * position, not true bin-packing.
 */
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import type { ImageItem } from '../types/image';
import { ImageCard } from './ImageCard';

export type LayoutDirection = 'vertical' | 'horizontal';

interface MasonryGridProps {
  images: ImageItem[];
  columnCount: number;
  direction: LayoutDirection;
  onReorder: (activeId: string, overId: string) => void;
  onSelect: (id: string) => void;
  onRate: (id: string, rating: number) => void;
  onToggleLike: (id: string) => void;
  onRemove: (id: string) => void;
}

/** Splits images into `columnCount` buckets in row-major (left-to-right) order. */
function distributeRowMajor(images: ImageItem[], columnCount: number): ImageItem[][] {
  const columns: ImageItem[][] = Array.from({ length: columnCount }, () => []);
  images.forEach((image, index) => columns[index % columnCount].push(image));
  return columns;
}

export function MasonryGrid({
  images,
  columnCount,
  direction,
  onReorder,
  onSelect,
  onRate,
  onToggleLike,
  onRemove,
}: MasonryGridProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      onReorder(String(active.id), String(over.id));
    }
  }

  function renderCard(image: ImageItem) {
    return (
      <div key={image.id} className="mb-4 break-inside-avoid">
        <ImageCard
          image={image}
          onSelect={() => onSelect(image.id)}
          onRate={(rating) => onRate(image.id, rating)}
          onToggleLike={() => onToggleLike(image.id)}
          onRemove={() => onRemove(image.id)}
        />
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={images.map((image) => image.id)} strategy={rectSortingStrategy}>
        {direction === 'vertical' ? (
          <div className="w-full px-6 pb-24 pt-28" style={{ columnCount, columnGap: '1rem' }}>
            {images.map(renderCard)}
          </div>
        ) : (
          <div className="flex w-full gap-4 px-6 pb-24 pt-28">
            {distributeRowMajor(images, columnCount).map((column, columnIndex) => (
              <div key={columnIndex} className="flex min-w-0 flex-1 flex-col">
                {column.map(renderCard)}
              </div>
            ))}
          </div>
        )}
      </SortableContext>
    </DndContext>
  );
}
