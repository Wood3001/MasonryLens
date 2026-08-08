/**
 * Individual grid tile with star/like overlays. Uses dnd-kit's `useSortable`
 * for drag reordering, applying a GPU-accelerated transform for 60fps drags.
 */
import type { CSSProperties, MouseEvent } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Heart, Star, X } from 'lucide-react';
import type { ImageItem } from '../types/image';

interface ImageCardProps {
  image: ImageItem;
  onSelect: () => void;
  onRate: (rating: number) => void;
  onToggleLike: () => void;
  onRemove: () => void;
}

export function ImageCard({ image, onSelect, onRate, onToggleLike, onRemove }: ImageCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: image.id,
  });

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    willChange: 'transform',
  };

  function stop(event: MouseEvent) {
    event.stopPropagation();
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 shadow-lg shadow-black/30 ${
        isDragging ? 'z-50 scale-[1.02] opacity-80 shadow-2xl' : ''
      }`}
    >
      <img
        src={image.previewUrl}
        alt={image.name}
        loading="lazy"
        draggable={false}
        onClick={onSelect}
        className="block w-full cursor-zoom-in select-none"
        style={{ aspectRatio: image.dimensions.aspectRatio || undefined }}
      />

      <button
        type="button"
        onClick={(event) => {
          stop(event);
          onRemove();
        }}
        className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white/70 opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-black/70 hover:text-white"
        aria-label="Remove image"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={(event) => {
          stop(event);
          onToggleLike();
        }}
        className={`absolute left-2 top-2 rounded-full bg-black/50 p-1.5 backdrop-blur transition hover:bg-black/70 ${
          image.isLiked ? 'text-red-400 opacity-100' : 'text-white/70 opacity-0 group-hover:opacity-100'
        }`}
        aria-label="Toggle like"
      >
        <Heart className="h-3.5 w-3.5" fill={image.isLiked ? 'currentColor' : 'none'} />
      </button>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2.5 pt-6 opacity-0 transition group-hover:opacity-100">
        <span className="truncate text-xs font-medium text-white/90">{image.name}</span>
        <div className="flex shrink-0 gap-0.5" onClick={stop}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onRate(star === image.rating ? 0 : star)}
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={`h-3 w-3 transition ${
                  star <= image.rating ? 'fill-amber-400 text-amber-400' : 'text-white/40 hover:text-white/70'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
