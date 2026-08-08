/**
 * Floating glassmorphism toolbar: column count slider, sort/filter
 * controls, and batch actions (add more / clear all).
 */
import { useCallback, useRef, type ChangeEvent } from 'react';
import { ArrowLeftRight, ArrowUpDown, Columns3, Filter, ImageIcon, Plus, Trash2 } from 'lucide-react';
import type { LayoutDirection } from './MasonryGrid';

export type SortOption = 'manual' | 'name' | 'size' | 'rating';
export type FilterOption = 'all' | 'liked' | 'rated';

interface HeaderToolbarProps {
  imageCount: number;
  columnCount: number;
  onColumnCountChange: (count: number) => void;
  sortBy: SortOption;
  onSortByChange: (sort: SortOption) => void;
  filterBy: FilterOption;
  onFilterByChange: (filter: FilterOption) => void;
  layoutDirection: LayoutDirection;
  onLayoutDirectionChange: (direction: LayoutDirection) => void;
  onClearAll: () => void;
  onAddMore: (files: FileList) => void;
}

const MIN_COLUMNS = 2;
const MAX_COLUMNS = 8;

export function HeaderToolbar({
  imageCount,
  columnCount,
  onColumnCountChange,
  sortBy,
  onSortByChange,
  filterBy,
  onFilterByChange,
  layoutDirection,
  onLayoutDirectionChange,
  onClearAll,
  onAddMore,
}: HeaderToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAddClick = useCallback(() => inputRef.current?.click(), []);

  const handleToggleDirection = useCallback(
    () => onLayoutDirectionChange(layoutDirection === 'vertical' ? 'horizontal' : 'vertical'),
    [layoutDirection, onLayoutDirectionChange],
  );

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (event.target.files?.length) onAddMore(event.target.files);
      event.target.value = '';
    },
    [onAddMore],
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleInputChange}
      />

      <div className="flex w-full max-w-5xl flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-2.5 shadow-xl shadow-black/40 backdrop-blur-2xl">
        <div className="flex items-center gap-1.5 text-sm font-medium text-white/80">
          <ImageIcon className="h-4 w-4 text-white/40" />
          {imageCount}
        </div>

        <div className="mx-1 h-5 w-px bg-white/10" />

        <div className="flex items-center gap-2">
          <Columns3 className="h-4 w-4 text-white/40" />
          <input
            type="range"
            min={MIN_COLUMNS}
            max={MAX_COLUMNS}
            value={columnCount}
            onChange={(event) => onColumnCountChange(Number(event.target.value))}
            className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
            aria-label="Column count"
          />
          <span className="w-4 text-xs tabular-nums text-white/40">{columnCount}</span>
        </div>

        <div className="mx-1 h-5 w-px bg-white/10" />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleDirection}
            className="rounded-md p-1 text-white/40 transition hover:bg-white/10 hover:text-white/80"
            aria-label={`Switch to ${layoutDirection === 'vertical' ? 'horizontal' : 'vertical'} order`}
            title={layoutDirection === 'vertical' ? 'Vertical order' : 'Horizontal order'}
          >
            {layoutDirection === 'vertical' ? (
              <ArrowUpDown className="h-4 w-4" />
            ) : (
              <ArrowLeftRight className="h-4 w-4" />
            )}
          </button>
          <select
            value={sortBy}
            onChange={(event) => onSortByChange(event.target.value as SortOption)}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/80 outline-none"
            style={{ colorScheme: 'dark' }}
            aria-label="Sort images"
          >
            <option className="bg-neutral-900 text-white" value="manual">Manual</option>
            <option className="bg-neutral-900 text-white" value="name">Name</option>
            <option className="bg-neutral-900 text-white" value="size">Size</option>
            <option className="bg-neutral-900 text-white" value="rating">Rating</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <Filter className="h-4 w-4 text-white/40" />
          <select
            value={filterBy}
            onChange={(event) => onFilterByChange(event.target.value as FilterOption)}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/80 outline-none"
            style={{ colorScheme: 'dark' }}
            aria-label="Filter images"
          >
            <option className="bg-neutral-900 text-white" value="all">All</option>
            <option className="bg-neutral-900 text-white" value="liked">Liked</option>
            <option className="bg-neutral-900 text-white" value="rated">Rated</option>
          </select>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddClick}
            className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/20"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300/90 transition hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>
    </header>
  );
}
