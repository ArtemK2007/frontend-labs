import { filterByCategory, getComparator, matchesQuery, normalize } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { paginate } from './paginate.js';
import { isAlbum, isReview, parseList, parseOne } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
    generateId: () => crypto.randomUUID(),
};
function pickDelay(options) {
    const min = Math.max(0, options.minDelayMs);
    const max = Math.max(min, options.maxDelayMs);
    return min + Math.floor(options.random() * (max - min + 1));
}
async function simulateNetwork(options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
}
export function createMockService(albumsData, reviewsData, options) {
    const resolved = { ...DEFAULT_MOCK_OPTIONS, ...options };
    const albumsStore = parseList(JSON.stringify(albumsData), isAlbum);
    const reviewsStore = parseList(JSON.stringify(reviewsData), isReview);
    return {
        async getAlbums(signal) {
            await simulateNetwork(resolved, signal);
            return parseList(JSON.stringify(albumsStore), isAlbum);
        },
        async getPage(query, perPage = PER_PAGE, signal) {
            await simulateNetwork(resolved, signal);
            const byQuery = albumsStore.filter((album) => matchesQuery(album, query.query));
            const byGenre = filterByCategory(byQuery, query.genre);
            const sorted = byGenre.toSorted(getComparator(query.sort));
            const cloned = parseList(JSON.stringify(sorted), isAlbum);
            return paginate(cloned, query.page, perPage);
        },
        async getAlbum(id, signal) {
            await simulateNetwork(resolved, signal);
            const found = albumsStore.find((album) => album.id === id);
            if (found === undefined) {
                throw new NotFoundError(id);
            }
            const parsed = parseOne(JSON.stringify(found), isAlbum);
            if (parsed === null) {
                throw new ServiceError('Некоректний формат даних альбому');
            }
            return parsed;
        },
        async getAlbumsByGenre(genre, signal) {
            await simulateNetwork(resolved, signal);
            const matched = albumsStore.filter((album) => album.genre === genre);
            return parseList(JSON.stringify(matched), isAlbum);
        },
        async getAlbumsByArtist(artist, signal) {
            await simulateNetwork(resolved, signal);
            const target = normalize(artist);
            const matched = albumsStore.filter((album) => normalize(album.artist) === target);
            return parseList(JSON.stringify(matched), isAlbum);
        },
        async searchAlbums(query, signal) {
            await simulateNetwork(resolved, signal);
            const matched = albumsStore.filter((album) => matchesQuery(album, query));
            return parseList(JSON.stringify(matched), isAlbum);
        },
        async getReviews(albumId, signal) {
            await simulateNetwork(resolved, signal);
            const matched = reviewsStore.filter((review) => review.albumId === albumId);
            return parseList(JSON.stringify(matched), isReview);
        },
        async createAlbum(item, signal) {
            await simulateNetwork(resolved, signal);
            const created = {
                ...item,
                id: resolved.generateId(),
            };
            const parsed = parseOne(JSON.stringify(created), isAlbum);
            if (parsed === null) {
                throw new ServiceError('Некоректний формат даних альбому');
            }
            albumsStore.push(parsed);
            return parseOne(JSON.stringify(parsed), isAlbum) ?? parsed;
        },
        async updateAlbum(id, patch, signal) {
            await simulateNetwork(resolved, signal);
            const index = albumsStore.findIndex((album) => album.id === id);
            const existing = index === -1 ? undefined : albumsStore[index];
            if (existing === undefined) {
                throw new NotFoundError(id);
            }
            const merged = {
                ...existing,
                ...patch,
                id: existing.id,
            };
            const parsed = parseOne(JSON.stringify(merged), isAlbum);
            if (parsed === null) {
                throw new ServiceError('Некоректний формат даних альбому');
            }
            albumsStore[index] = parsed;
            return parseOne(JSON.stringify(parsed), isAlbum) ?? parsed;
        },
        async deleteAlbum(id, signal) {
            await simulateNetwork(resolved, signal);
            const index = albumsStore.findIndex((album) => album.id === id);
            if (index === -1) {
                throw new NotFoundError(id);
            }
            albumsStore.splice(index, 1);
            for (let i = reviewsStore.length - 1; i >= 0; i -= 1) {
                const review = reviewsStore[i];
                if (review !== undefined && review.albumId === id) {
                    reviewsStore.splice(i, 1);
                }
            }
        },
    };
}
export function readMockOptions(search) {
    const params = new URLSearchParams(search);
    const options = { ...DEFAULT_MOCK_OPTIONS };
    const rawDelay = params.get('delay');
    if (rawDelay !== null && rawDelay.trim() !== '') {
        const parsedDelay = Number(rawDelay);
        if (Number.isFinite(parsedDelay) && parsedDelay >= 0) {
            options.minDelayMs = parsedDelay;
            options.maxDelayMs = parsedDelay;
        }
    }
    const rawFailureRate = params.get('failureRate');
    if (rawFailureRate !== null && rawFailureRate.trim() !== '') {
        const parsedRate = Number(rawFailureRate);
        if (Number.isFinite(parsedRate) && parsedRate >= 0 && parsedRate <= 1) {
            options.failureRate = parsedRate;
        }
    }
    return options;
}
//# sourceMappingURL=mock-service.js.map