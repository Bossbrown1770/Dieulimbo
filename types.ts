import React from 'react';

export interface ServiceItem {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export type GalleryCategory = 'All' | 'Tiling' | 'Plumbing' | 'Decor' | 'Videos' | 'Renovation';

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  category: GalleryCategory;
  isVideo?: boolean;
  description?: string;
}

export enum AspectRatio {
  Landscape = '16:9',
  Portrait = '9:16',
}

export enum ImageResolution {
  Res1K = '1K',
  Res2K = '2K',
  Res4K = '4K',
}