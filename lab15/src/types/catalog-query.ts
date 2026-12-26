import type { Genre } from './album.js';
import type { SortKey } from './filter-state.js';

export interface CatalogQuery {
  query: string;
  genre: Genre | 'all';
  sort: SortKey;
  page: number;
}

export const PER_PAGE = 6;

export const DEFAULT_QUERY: CatalogQuery = {
  query: '',
  genre: 'all',
  sort: 'title-asc',
  page: 1,
};

export interface Page<T> {
  readonly data: readonly T[];
  readonly page: number;
  readonly pages: number;
  readonly total: number;
}
