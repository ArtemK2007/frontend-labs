import { isGenreFilter, isSortKey } from './guards.js';
import { type CatalogQuery, DEFAULT_QUERY } from './types/catalog-query.js';
import type { SortKey } from './types/filter-state.js';

export const SORT_PARAMS = {
  'title-asc': 'title',
  'artist-asc': 'artist',
  'tracks-asc': 'trackCount',
  'tracks-desc': '-trackCount',
  'date-desc': '-releaseDate',
  'date-asc': 'releaseDate',
} satisfies Record<SortKey, string>;

export function parsePage(raw: string | null): number {
  if (raw === null) {
    return 1;
  }
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) {
    return 1;
  }
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const query = params.get('q') ?? params.get('query') ?? DEFAULT_QUERY.query;
  const rawGenre = params.get('genre') ?? params.get('category') ?? '';
  const rawSort = params.get('sort') ?? '';
  const page = parsePage(params.get('page'));

  return {
    query,
    genre: isGenreFilter(rawGenre) ? rawGenre : DEFAULT_QUERY.genre,
    sort: isSortKey(rawSort) ? rawSort : DEFAULT_QUERY.sort,
    page,
  };
}

export function writeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  const trimmedQuery = query.query.trim();

  if (trimmedQuery !== '') {
    params.set('q', trimmedQuery);
  }
  if (query.genre !== DEFAULT_QUERY.genre) {
    params.set('genre', query.genre);
  }
  if (query.sort !== DEFAULT_QUERY.sort) {
    params.set('sort', query.sort);
  }
  if (query.page > 1) {
    params.set('page', String(query.page));
  }

  const serialized = params.toString();
  return serialized === '' ? '' : `?${serialized}`;
}

export function buildWhere(query: CatalogQuery): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};

  if (query.genre !== 'all') {
    where.genre = { eq: query.genre };
  }

  const needle = query.query.trim();
  if (needle !== '') {
    where.or = [{ title: { contains: needle } }, { artist: { contains: needle } }];
  }

  return Object.keys(where).length === 0 ? null : where;
}

export function buildCatalogParams(query: CatalogQuery, perPage: number): Record<string, string> {
  const safePage = Math.max(1, Math.trunc(query.page));
  const safePerPage = Math.max(1, Math.trunc(perPage));
  const params: Record<string, string> = {
    _sort: SORT_PARAMS[query.sort],
    _page: String(safePage),
    _per_page: String(safePerPage),
  };

  const where = buildWhere(query);
  if (where !== null) {
    params._where = JSON.stringify(where);
  }

  return params;
}
