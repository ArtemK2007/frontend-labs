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
//# sourceMappingURL=parse.js.map