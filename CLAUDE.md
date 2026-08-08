# Blueprint: MasonryLens (Lightweight Batch Image Inspector)

## Overview
An ultra-fast, deployment-ready Single Page Application (SPA) for viewing, reordering, rating, and inspecting batches of local images without any backend server.

---

## Technical Stack
- **Framework:** Vite + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide Icons
- **Grid & Drag-Drop:** `@dnd-kit/core` + `@dnd-kit/sortable`
- **Zoom & Pan:** `react-zoom-pan-pinch`
- **Metadata Engine:** `exifr`
- **Animations:** `framer-motion`

---

## Architectural & Performance Rules
1. **Zero Network Requests:** All file operations must run client-side in browser RAM using Blob URLs (`URL.createObjectURL`).
2. **Memory Safety:** Always invoke `URL.revokeObjectURL()` when an image item is removed, cleared, or replaced to avoid RAM leaks with large image sets.
3. **Lazy EXIF Reading:** Do NOT parse EXIF metadata for all images on drop. Read basic dimensions via `Image()` load. Parse EXIF via `exifr` strictly on-demand (hover/inspect/select).
4. **Smooth Performance:** Maintain 60fps scrolling and dragging. Use GPU hardware acceleration (`transform: translate3d(...)`) for drag cards.
5. **UI Aesthetics:** Dark mode by default, floating glassmorphism toolbars, minimal chrome, crisp feedback.

---

## Data Schema (`src/types/image.ts`)

```ts
export interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  sizeFormatted: string;
  dimensions: { width: number; height: number; aspectRatio: number };
  rating: number; // 0 to 5 stars
  isLiked: boolean;
  metadata?: ImageMetadata;
  metadataLoaded: boolean;
}

export interface ImageMetadata {
  make?: string;
  model?: string;
  exposureTime?: string;
  fNumber?: number;
  iso?: number;
  focalLength?: string;
  colorSpace?: string;
  createdDate?: string;
  software?: string;
  rawExif?: Record<string, unknown>;
}

## Folder Architecture

├── src/
│   ├── components/
│   │   ├── Dropzone.tsx          # Full-screen drag/drop target
│   │   ├── HeaderToolbar.tsx     # Column count slider, filter/sort controls
│   │   ├── MasonryGrid.tsx       # dnd-kit sortable container in masonry style
│   │   ├── ImageCard.tsx         # Individual grid tile with star/like overlays
│   │   ├── ImageInspector.tsx    # Fullscreen overlay with PanZoom controls
│   │   └── MetadataDrawer.tsx    # EXIF and file attribute inspector
│   ├── hooks/
│   │   ├── useImageLoader.ts     # Handles blob creation & RAM cleanup
│   │   ├── useExifReader.ts      # Lazy exifr parser hook
│   │   └── useKeyboardShortcuts.ts # Navigation (Space, 1-5 stars, Esc, Arrows)
│   ├── types/
│   │   └── image.ts
│   ├── utils/
│   │   ├── formatters.ts         # File size formatting & math
│   │   └── memory.ts             # URL.revokeObjectURL safety wrappers
│   ├── App.tsx
│   └── main.tsx