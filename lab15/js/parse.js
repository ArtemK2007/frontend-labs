import { isGenre } from './guards.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function isTrack(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.number === 'number' &&
        Number.isFinite(value.number) &&
        typeof value.title === 'string' &&
        typeof value.durationSeconds === 'number' &&
        Number.isFinite(value.durationSeconds));
}
export function isAlbum(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.id === 'string' &&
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
        value.tracks.every(isTrack));
}
export function isReview(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.id === 'string' &&
        typeof value.albumId === 'string' &&
        typeof value.author === 'string' &&
        typeof value.rating === 'number' &&
        Number.isFinite(value.rating) &&
        typeof value.date === 'string' &&
        typeof value.text === 'string');
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    return data.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    return isItem(data) ? data : null;
}
export function isPageResponse(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.first === 'number' &&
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
        Array.isArray(value.data));
}
export function parsePageResponse(json, isItem) {
    const raw = JSON.parse(json);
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
//# sourceMappingURL=parse.js.map