import type { Album, Genre } from './types/album.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export type Comparator<T> = (a: T, b: T) => number;

export interface CatalogStats {
  count: number;
  averageTracks: number | null;
  minTracks: number | null;
  maxTracks: number | null;
  oldestDate: string | null;
  newestDate: string | null;
  inStock: number;
}

export type LookupResult =
  | { status: 'found'; item: Album }
  | { status: 'not-found'; id: string | null };

const titleCollator = new Intl.Collator('uk-UA');

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item: Album, query: string): boolean {
  const needle = normalize(query);
  if (needle === '') {
    return true;
  }
  return normalize(item.title).includes(needle) || normalize(item.artist).includes(needle);
}

export function filterByQuery(items: readonly Album[], query: string): Album[] {
  const needle = normalize(query);
  if (needle === '') {
    return [...items];
  }
  return items.filter(
    (item) => normalize(item.title).includes(needle) || normalize(item.artist).includes(needle),
  );
}

export function filterByCategory(items: readonly Album[], genre: Genre | 'all'): Album[] {
  if (genre === 'all') {
    return [...items];
  }
  return items.filter((item) => item.genre === genre);
}

export function compareByTitle(a: Album, b: Album): number {
  return titleCollator.compare(a.title, b.title);
}

export function compareByArtist(a: Album, b: Album): number {
  return titleCollator.compare(a.artist, b.artist);
}

export function compareByTracksAsc(a: Album, b: Album): number {
  return a.trackCount - b.trackCount;
}

export function compareByTracksDesc(a: Album, b: Album): number {
  return b.trackCount - a.trackCount;
}

export function compareByDateDesc(a: Album, b: Album): number {
  return b.releaseDate.localeCompare(a.releaseDate);
}

export function compareByDateAsc(a: Album, b: Album): number {
  return a.releaseDate.localeCompare(b.releaseDate);
}

export const COMPARATORS = {
  'title-asc': compareByTitle,
  'artist-asc': compareByArtist,
  'tracks-asc': compareByTracksAsc,
  'tracks-desc': compareByTracksDesc,
  'date-desc': compareByDateDesc,
  'date-asc': compareByDateAsc,
} satisfies Record<SortKey, Comparator<Album>>;

export function getComparator(sortKey: SortKey): Comparator<Album> {
  return COMPARATORS[sortKey];
}

export function applyFilters(items: readonly Album[], state: FilterState): Album[] {
  return filterByCategory(filterByQuery(items, state.query), state.genre).toSorted(
    getComparator(state.sort),
  );
}

interface StatsAccumulator {
  count: number;
  totalTracks: number;
  minTracks: number;
  maxTracks: number;
  oldestDate: string | null;
  newestDate: string | null;
  inStock: number;
}

export function calculateStats(items: readonly Album[]): CatalogStats {
  const initial: StatsAccumulator = {
    count: 0,
    totalTracks: 0,
    minTracks: Infinity,
    maxTracks: -Infinity,
    oldestDate: null,
    newestDate: null,
    inStock: 0,
  };

  const acc = items.reduce(
    (result, item) => ({
      count: result.count + 1,
      totalTracks: result.totalTracks + item.trackCount,
      minTracks: Math.min(result.minTracks, item.trackCount),
      maxTracks: Math.max(result.maxTracks, item.trackCount),
      oldestDate:
        result.oldestDate === null || item.releaseDate < result.oldestDate
          ? item.releaseDate
          : result.oldestDate,
      newestDate:
        result.newestDate === null || item.releaseDate > result.newestDate
          ? item.releaseDate
          : result.newestDate,
      inStock: result.inStock + (item.inStock ? 1 : 0),
    }),
    initial,
  );

  return {
    count: acc.count,
    averageTracks: acc.count === 0 ? null : acc.totalTracks / acc.count,
    minTracks: acc.count === 0 ? null : acc.minTracks,
    maxTracks: acc.count === 0 ? null : acc.maxTracks,
    oldestDate: acc.oldestDate,
    newestDate: acc.newestDate,
    inStock: acc.inStock,
  };
}

function createEmptyCounts(): Record<Genre, number> {
  return {
    'alt-rock': 0,
    'pop-rock': 0,
    'hip-hop': 0,
    electronic: 0,
    jazz: 0,
  };
}

export function countByCategory(items: readonly Album[]): Record<Genre, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.genre] += 1;
  }
  return counts;
}

export function findById<T extends { id: string }>(
  items: readonly T[],
  id: string,
): T | undefined {
  return items.find((item) => item.id === id);
}

export function lookupItem(items: readonly Album[], id: string | null): LookupResult {
  if (id === null || id.trim() === '') {
    return { status: 'not-found', id };
  }
  const item = findById(items, id);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}
