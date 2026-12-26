const titleCollator = new Intl.Collator('uk-UA');
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === '') {
        return true;
    }
    return normalize(item.title).includes(needle) || normalize(item.artist).includes(needle);
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return [...items];
    }
    return items.filter((item) => normalize(item.title).includes(needle) || normalize(item.artist).includes(needle));
}
export function filterByCategory(items, genre) {
    if (genre === 'all') {
        return [...items];
    }
    return items.filter((item) => item.genre === genre);
}
export function compareByTitle(a, b) {
    return titleCollator.compare(a.title, b.title);
}
export function compareByArtist(a, b) {
    return titleCollator.compare(a.artist, b.artist);
}
export function compareByTracksAsc(a, b) {
    return a.trackCount - b.trackCount;
}
export function compareByTracksDesc(a, b) {
    return b.trackCount - a.trackCount;
}
export function compareByDateDesc(a, b) {
    return b.releaseDate.localeCompare(a.releaseDate);
}
export function compareByDateAsc(a, b) {
    return a.releaseDate.localeCompare(b.releaseDate);
}
export const COMPARATORS = {
    'title-asc': compareByTitle,
    'artist-asc': compareByArtist,
    'tracks-asc': compareByTracksAsc,
    'tracks-desc': compareByTracksDesc,
    'date-desc': compareByDateDesc,
    'date-asc': compareByDateAsc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.genre).toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = {
        count: 0,
        totalTracks: 0,
        minTracks: Infinity,
        maxTracks: -Infinity,
        oldestDate: null,
        newestDate: null,
        inStock: 0,
    };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        totalTracks: result.totalTracks + item.trackCount,
        minTracks: Math.min(result.minTracks, item.trackCount),
        maxTracks: Math.max(result.maxTracks, item.trackCount),
        oldestDate: result.oldestDate === null || item.releaseDate < result.oldestDate
            ? item.releaseDate
            : result.oldestDate,
        newestDate: result.newestDate === null || item.releaseDate > result.newestDate
            ? item.releaseDate
            : result.newestDate,
        inStock: result.inStock + (item.inStock ? 1 : 0),
    }), initial);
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
function createEmptyCounts() {
    return {
        'alt-rock': 0,
        'pop-rock': 0,
        'hip-hop': 0,
        electronic: 0,
        jazz: 0,
    };
}
export function countByCategory(items) {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.genre] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    if (id === null || id.trim() === '') {
        return { status: 'not-found', id };
    }
    const item = findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
//# sourceMappingURL=collection.js.map