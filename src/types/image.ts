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
