import { buildCatalogParams } from './catalog-query.js';
import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isAlbum, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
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
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    const init = { method, headers, signal };
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        init.body = JSON.stringify(body);
    }
    return init;
}
export async function requestText(fetchFn, url, init) {
    let response;
    try {
        response = await fetchFn(url, init ?? { headers: { Accept: 'application/json' } });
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
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }
    return {
        getAlbums(signal) {
            return getList('albums', {}, isAlbum, signal);
        },
        async getPage(query, perPage = PER_PAGE, signal) {
            const url = buildUrl(baseUrl, 'albums', buildCatalogParams(query, perPage));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parseOrThrow(() => parsePageResponse(text, isAlbum));
            if (page === null) {
                throw new ParseError();
            }
            return page;
        },
        async getAlbum(id, signal) {
            const url = buildUrl(baseUrl, `albums/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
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
        async createAlbum(item, signal) {
            const url = buildUrl(baseUrl, 'albums');
            const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
            const created = parseOrThrow(() => parseOne(text, isAlbum));
            if (created === null) {
                throw new ParseError();
            }
            return created;
        },
        async updateAlbum(id, patch, signal) {
            const url = buildUrl(baseUrl, `albums/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('PATCH', patch, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            const updated = parseOrThrow(() => parseOne(text, isAlbum));
            if (updated === null) {
                throw new ParseError();
            }
            return updated;
        },
        async deleteAlbum(id, signal) {
            const url = buildUrl(baseUrl, `albums/${encodeURIComponent(id)}`, {
                _dependent: 'reviews',
            });
            try {
                await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
        },
    };
}
//# sourceMappingURL=http-service.js.map