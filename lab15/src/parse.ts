import { isGenre } from './guards.js';
import type { Album, Track } from './types/album.js';
import type { Page } from './types/catalog-query.js';
import type { Review } from './types/review.js';

export interface RawPageResponse {
  readonly first: number;
  readonly prev: number | null;
  readonly next: number | null;
  readonly last: number | null;
  readonly pages: number;
  readonly items: number;
  readonly data: readonly unknown[];
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isTrack(value: unknown): value is Track {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.number === 'number' &&
    Number.isFinite(value.number) &&
    typeof value.title === 'string' &&
    typeof value.durationSeconds === 'number' &&
    Number.isFinite(value.durationSeconds)
  );
}

export function isAlbum(value: unknown): value is Album {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    (value.catalogCode === undefined || typeof value.catalogCode === 'string') &&
    typeof value.title === 'string' &&
    typeof value.artist === 'string' &&
    typeof value.genre === 'string' &&
    isGenre(value.genre) &&
    typeof value.genreLabel === 'string' &&
    typeof value.releaseDate === 'string' &&
    typeof value.trackCount === 'number' &&
    Number.isFinite(value.trackCount) &&
    (value.totalDuration === undefined || typeof value.totalDuration === 'string') &&
    (value.price === null || (typeof value.price === 'number' && Number.isFinite(value.price))) &&
    (value.label === null || typeof value.label === 'string') &&
    typeof value.inStock === 'boolean' &&
    typeof value.description === 'string' &&
    typeof value.image === 'string' &&
    typeof value.imageAlt === 'string' &&
    Array.isArray(value.tracks) &&
    value.tracks.every(isTrack)
  );
}

export function isReview(value: unknown): value is Review {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.albumId === 'string' &&
    typeof value.author === 'string' &&
    typeof value.rating === 'number' &&
    Number.isFinite(value.rating) &&
    typeof value.date === 'string' &&
    typeof value.text === 'string'
  );
}

export function parseList<T>(json: string, isItem: (value: unknown) => value is T): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  return data.filter(isItem);
}

export function parseOne<T>(json: string, isItem: (value: unknown) => value is T): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}

export function isPageResponse(value: unknown): value is RawPageResponse {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.first === 'number' &&
    Number.isInteger(value.first) &&
    (value.prev === null || (typeof value.prev === 'number' && Number.isInteger(value.prev))) &&
    (value.next === null || (typeof value.next === 'number' && Number.isInteger(value.next))) &&
    (value.last === null || (typeof value.last === 'number' && Number.isInteger(value.last))) &&
    typeof value.pages === 'number' &&
    Number.isInteger(value.pages) &&
    value.pages >= 0 &&
    typeof value.items === 'number' &&
    Number.isInteger(value.items) &&
    value.items >= 0 &&
    Array.isArray(value.data)
  );
}

export function parsePageResponse<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): Page<T> | null {
  const raw: unknown = JSON.parse(json);
  if (!isPageResponse(raw)) {
    return null;
  }
  const page = raw.prev !== null ? raw.prev + 1 : raw.first;
  return {
    data: raw.data.filter(isItem),
    page,
    pages: raw.pages,
    total: raw.items,
  };
}
