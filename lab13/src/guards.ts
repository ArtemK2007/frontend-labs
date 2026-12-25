import { GENRES, type Genre } from './types/album.js';
import { SORT_KEYS, type SortKey } from './types/filter-state.js';

export function isGenre(value: string): value is Genre {
  return GENRES.some((item) => item === value);
}

export function isGenreFilter(value: string): value is Genre | 'all' {
  return value === 'all' || isGenre(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((item) => item === value);
}
