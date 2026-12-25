import type { CatalogStats } from './collection.js';
import { ALBUM_FORMS, formatDate, genreLabel, pluralize } from './format.js';
import { GENRES, type Genre } from './types/album.js';

const numberFormatter = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 });

export const GENRE_LABELS: Record<Genre | 'all', string> = {
  all: 'Усі жанри',
  'alt-rock': genreLabel('alt-rock'),
  'pop-rock': genreLabel('pop-rock'),
  'hip-hop': genreLabel('hip-hop'),
  electronic: genreLabel('electronic'),
  jazz: genreLabel('jazz'),
};

export interface StatsElements {
  count: HTMLElement;
  averageTracks: HTMLElement;
  tracksRange: HTMLElement;
  oldest: HTMLElement;
  newest: HTMLElement;
  inStock: HTMLElement;
  genres: HTMLElement;
}

export function renderStats(
  elements: StatsElements,
  stats: CatalogStats,
  byGenre: Readonly<Record<Genre, number>>,
): void {
  elements.count.textContent = `${stats.count} ${pluralize(stats.count, ALBUM_FORMS)}`;
  elements.averageTracks.textContent =
    stats.averageTracks === null ? '—' : numberFormatter.format(stats.averageTracks);
  elements.tracksRange.textContent =
    stats.minTracks === null || stats.maxTracks === null
      ? '—'
      : `${stats.minTracks} / ${stats.maxTracks}`;
  elements.oldest.textContent = stats.oldestDate === null ? '—' : formatDate(stats.oldestDate);
  elements.newest.textContent = stats.newestDate === null ? '—' : formatDate(stats.newestDate);
  elements.inStock.textContent = `${stats.inStock} ${pluralize(stats.inStock, ALBUM_FORMS)}`;

  elements.genres.textContent = GENRES.map(
    (genre) => `${genreLabel(genre)}: ${byGenre[genre]}`,
  ).join(' · ');
}
