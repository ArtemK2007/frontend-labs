import type { AlbumService } from './album-service.js';
import { filterByCategory, getComparator, matchesQuery, normalize } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { paginate } from './paginate.js';
import { isAlbum, isReview, parseList, parseOne } from './parse.js';
import type { Album, Genre, NewAlbum } from './types/album.js';
import type { AlbumPatch } from './types/album-patch.js';
import { type CatalogQuery, PER_PAGE, type Page } from './types/catalog-query.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
  generateId: () => string;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
  generateId: () => crypto.randomUUID(),
};

function pickDelay(options: MockOptions): number {
  const min = Math.max(0, options.minDelayMs);
  const max = Math.max(min, options.maxDelayMs);
  return min + Math.floor(options.random() * (max - min + 1));
}

async function simulateNetwork(options: MockOptions, signal?: AbortSignal): Promise<void> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
}

export function createMockService(
  albumsData: readonly Album[],
  reviewsData: readonly Review[],
  options?: Partial<MockOptions>,
): AlbumService {
  const resolved: MockOptions = { ...DEFAULT_MOCK_OPTIONS, ...options };
  const albumsStore: Album[] = parseList(JSON.stringify(albumsData), isAlbum);
  const reviewsStore: Review[] = parseList(JSON.stringify(reviewsData), isReview);

  return {
    async getAlbums(signal?: AbortSignal): Promise<readonly Album[]> {
      await simulateNetwork(resolved, signal);
      return parseList(JSON.stringify(albumsStore), isAlbum);
    },

    async getPage(
      query: CatalogQuery,
      perPage = PER_PAGE,
      signal?: AbortSignal,
    ): Promise<Page<Album>> {
      await simulateNetwork(resolved, signal);
      const byQuery = albumsStore.filter((album) => matchesQuery(album, query.query));
      const byGenre = filterByCategory(byQuery, query.genre);
      const sorted = byGenre.toSorted(getComparator(query.sort));
      const cloned = parseList(JSON.stringify(sorted), isAlbum);
      return paginate(cloned, query.page, perPage);
    },

    async getAlbum(id: string, signal?: AbortSignal): Promise<Album> {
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

    async getAlbumsByGenre(genre: Genre, signal?: AbortSignal): Promise<readonly Album[]> {
      await simulateNetwork(resolved, signal);
      const matched = albumsStore.filter((album) => album.genre === genre);
      return parseList(JSON.stringify(matched), isAlbum);
    },

    async getAlbumsByArtist(artist: string, signal?: AbortSignal): Promise<readonly Album[]> {
      await simulateNetwork(resolved, signal);
      const target = normalize(artist);
      const matched = albumsStore.filter((album) => normalize(album.artist) === target);
      return parseList(JSON.stringify(matched), isAlbum);
    },

    async searchAlbums(query: string, signal?: AbortSignal): Promise<readonly Album[]> {
      await simulateNetwork(resolved, signal);
      const matched = albumsStore.filter((album) => matchesQuery(album, query));
      return parseList(JSON.stringify(matched), isAlbum);
    },

    async getReviews(albumId: string, signal?: AbortSignal): Promise<readonly Review[]> {
      await simulateNetwork(resolved, signal);
      const matched = reviewsStore.filter((review) => review.albumId === albumId);
      return parseList(JSON.stringify(matched), isReview);
    },

    async createAlbum(item: NewAlbum, signal?: AbortSignal): Promise<Album> {
      await simulateNetwork(resolved, signal);
      const created: Album = {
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

    async updateAlbum(id: string, patch: AlbumPatch, signal?: AbortSignal): Promise<Album> {
      await simulateNetwork(resolved, signal);
      const index = albumsStore.findIndex((album) => album.id === id);
      const existing = index === -1 ? undefined : albumsStore[index];
      if (existing === undefined) {
        throw new NotFoundError(id);
      }
      const merged: Album = {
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

    async deleteAlbum(id: string, signal?: AbortSignal): Promise<void> {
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

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const options: MockOptions = { ...DEFAULT_MOCK_OPTIONS };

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
