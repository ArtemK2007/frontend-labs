import { ALBUM_FORMS, formatDate, pluralize } from './format.js';
const numberFormatter = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 });
export const GENRE_LABELS = {
    all: 'Усі жанри',
    'alt-rock': 'Альтернативний рок',
    'pop-rock': 'Поп-рок',
    'hip-hop': 'Хіп-хоп / Реп',
    electronic: 'Електронна музика',
    jazz: 'Джаз',
};
export function renderStats(elements, stats, byGenre) {
    elements.count.textContent = `${stats.count} ${pluralize(stats.count, ALBUM_FORMS)}`;
    elements.averageTracks.textContent =
        stats.averageTracks === null ? '—' : numberFormatter.format(stats.averageTracks);
    elements.tracksRange.textContent =
        stats.minTracks === null ? '—' : `${stats.minTracks} / ${stats.maxTracks}`;
    elements.oldest.textContent = stats.oldestDate === null ? '—' : formatDate(stats.oldestDate);
    elements.newest.textContent = stats.newestDate === null ? '—' : formatDate(stats.newestDate);
    elements.inStock.textContent = `${stats.inStock} ${pluralize(stats.inStock, ALBUM_FORMS)}`;
    const entries = Object.entries(byGenre);
    elements.genres.textContent =
        entries.length === 0
            ? '—'
            : entries.map(([key, count]) => `${GENRE_LABELS[key] ?? key}: ${count}`).join(' · ');
}
//# sourceMappingURL=stats.js.map