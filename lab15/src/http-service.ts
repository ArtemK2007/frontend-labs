import type { AlbumService } from './album-service.js';
import { buildCatalogParams } from './catalog-query.js';
import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isAlbum, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
import type { Album, Genre, NewAlbum } from './types/album.js';
import type { AlbumPatch } from './types/album-patch.js';
import { type CatalogQuery, PER_PAGE, type Page } from './types/catalog-query.js';
import type { Review } from './types/review.js';

export type FetchFn = typeof fetch;
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Record<string, string> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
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

export function createRequestInit(
  method: HttpMethod,
  body: unknown,
  signal?: AbortSignal,
): RequestInit {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const init: RequestInit = { method, headers, signal };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  return init;
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  init?: RequestInit,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, init ?? { headers: { Accept: 'application/json' } });
  } catch (error) {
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

function parseOrThrow<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new ParseError(undefined, { cause: error });
  }
}

export function createHttpService(baseUrl: string, fetchFn: FetchFn = fetch): AlbumService {
  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<readonly T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
    return parseOrThrow(() => parseList(text, isItem));
  }

  return {
    getAlbums(signal?: AbortSignal): Promise<readonly Album[]> {
      return getList('albums', {}, isAlbum, signal);
    },

    async getPage(
      query: CatalogQuery,
      perPage = PER_PAGE,
      signal?: AbortSignal,
    ): Promise<Page<Album>> {
      const url = buildUrl(baseUrl, 'albums', buildCatalogParams(query, perPage));
      const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
      const page = parseOrThrow(() => parsePageResponse(text, isAlbum));
      if (page === null) {
        throw new ParseError();
      }
      return page;
    },

    async getAlbum(id: string, signal?: AbortSignal): Promise<Album> {
      const url = buildUrl(baseUrl, `albums/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
      } catch (error) {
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

    getAlbumsByGenre(genre: Genre, signal?: AbortSignal): Promise<readonly Album[]> {
      return getList('albums', { genre }, isAlbum, signal);
    },

    getAlbumsByArtist(artist: string, signal?: AbortSignal): Promise<readonly Album[]> {
      return getList('albums', { artist }, isAlbum, signal);
    },

    searchAlbums(query: string, signal?: AbortSignal): Promise<readonly Album[]> {
      return getList('albums', buildSearchParams(query), isAlbum, signal);
    },

    getReviews(albumId: string, signal?: AbortSignal): Promise<readonly Review[]> {
      return getList('reviews', { albumId }, isReview, signal);
    },

    async createAlbum(item: NewAlbum, signal?: AbortSignal): Promise<Album> {
      const url = buildUrl(baseUrl, 'albums');
      const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
      const created = parseOrThrow(() => parseOne(text, isAlbum));
      if (created === null) {
        throw new ParseError();
      }
      return created;
    },

    async updateAlbum(id: string, patch: AlbumPatch, signal?: AbortSignal): Promise<Album> {
      const url = buildUrl(baseUrl, `albums/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, createRequestInit('PATCH', patch, signal));
      } catch (error) {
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

    async deleteAlbum(id: string, signal?: AbortSignal): Promise<void> {
      const url = buildUrl(baseUrl, `albums/${encodeURIComponent(id)}`, {
        _dependent: 'reviews',
      });
      try {
        await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
    },
  };
}
