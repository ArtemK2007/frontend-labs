import type { AlbumService } from './album-service.js';
import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isAlbum, isReview, parseList, parseOne } from './parse.js';
import type { Album, Genre } from './types/album.js';
import type { Review } from './types/review.js';

export type FetchFn = typeof fetch;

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

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, {
      headers: { Accept: 'application/json' },
      signal,
    });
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
    const text = await requestText(fetchFn, url, signal);
    return parseOrThrow(() => parseList(text, isItem));
  }

  return {
    getAlbums(signal?: AbortSignal): Promise<readonly Album[]> {
      return getList('albums', {}, isAlbum, signal);
    },

    async getAlbum(id: string, signal?: AbortSignal): Promise<Album> {
      const url = buildUrl(baseUrl, `albums/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, signal);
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
  };
}
