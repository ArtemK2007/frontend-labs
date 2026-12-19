export const GENRES = [
  'alt-rock',
  'pop-rock',
  'hip-hop',
  'electronic',
  'jazz',
] as const;

export type Genre = (typeof GENRES)[number];

export interface Track {
  number: number;
  title: string;
  durationSeconds: number;
}

export interface Album {
  readonly id: string;
  catalogCode?: string;
  title: string;
  artist: string;
  genre: Genre;
  genreLabel: string;
  releaseDate: string;
  trackCount: number;
  totalDuration?: string;
  price: number | null;
  label: string | null;
  inStock: boolean;
  description: string;
  image: string;
  imageAlt: string;
  readonly tracks: readonly Track[];
}

export type NewAlbum = Omit<Album, 'id'>;
