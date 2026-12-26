import type { Album, NewAlbum } from './types/album.js';
import type { AlbumPatch } from './types/album-patch.js';

export const EDITABLE_FIELDS: readonly (keyof NewAlbum)[] = [
  'catalogCode',
  'title',
  'artist',
  'genre',
  'genreLabel',
  'releaseDate',
  'trackCount',
  'totalDuration',
  'price',
  'label',
  'inStock',
  'description',
  'image',
  'imageAlt',
  'tracks',
];

function copyField<K extends keyof NewAlbum>(
  target: AlbumPatch,
  source: NewAlbum,
  key: K,
): void {
  target[key] = source[key];
}

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function diffItem(original: Album, edited: NewAlbum): AlbumPatch {
  const patch: AlbumPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: AlbumPatch): boolean {
  return Object.keys(patch).length === 0;
}
