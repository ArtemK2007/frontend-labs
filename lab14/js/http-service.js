import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isAlbum, isReview, parseList, parseOne } from './parse.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
    }
    return url;
}
export function buildSearchParams(query) {
    const needle = normalize(query);
    if (needle === '') {
        return {};
    }
    return {
        _where: JSON.stringify({
            or: [{ title: { contains: needle } }, { artist: { contains: needle } }],
        }),
    };
}
export async function requestText(fetchFn, url, signal) {
    let response;
    try {
        response = await fetchFn(url, {
            headers: { Accept: 'application/json' },
            signal,
        });
    }
    catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    return response.text();
}
function parseOrThrow(parse) {
    try {
        return parse();
    }
    catch (error) {
        throw new ParseError(undefined, { cause: error });
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, signal);
        return parseOrThrow(() => parseList(text, isItem));
    }
    return {
        getAlbums(signal) {
            return getList('albums', {}, isAlbum, signal);
        },
        async getAlbum(id, signal) {
            const url = buildUrl(baseUrl, `albums/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, signal);
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            const item = parseOrThrow(() => parseOne(text, isAlbum));
            if (item === null) {
                throw new ParseError();
            }
            return item;
        },
        getAlbumsByGenre(genre, signal) {
            return getList('albums', { genre }, isAlbum, signal);
        },
        getAlbumsByArtist(artist, signal) {
            return getList('albums', { artist }, isAlbum, signal);
        },
        searchAlbums(query, signal) {
            return getList('albums', buildSearchParams(query), isAlbum, signal);
        },
        getReviews(albumId, signal) {
            return getList('reviews', { albumId }, isReview, signal);
        },
    };
}
//# sourceMappingURL=http-service.js.map