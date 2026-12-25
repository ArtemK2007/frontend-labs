import type { AlbumService } from './album-service.js';
import { matchesQuery, normalize } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isAlbum, isReview, parseList, parseOne } from './parse.js';
import type { Album, Genre } from './types/album.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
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

  return {
    async getAlbums(signal?: AbortSignal): Promise<readonly Album[]> {
      await simulateNetwork(resolved, signal);
      return parseList(JSON.stringify(albumsData), isAlbum);
    },

    async getAlbum(id: string, signal?: AbortSignal): Promise<Album> {
      await simulateNetwork(resolved, signal);
      const found = albumsData.find((album) => album.id === id);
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
      const matched = albumsData.filter((album) => album.genre === genre);
      return parseList(JSON.stringify(matched), isAlbum);
    },

    async getAlbumsByArtist(artist: string, signal?: AbortSignal): Promise<readonly Album[]> {
      await simulateNetwork(resolved, signal);
      const target = normalize(artist);
      const matched = albumsData.filter((album) => normalize(album.artist) === target);
      return parseList(JSON.stringify(matched), isAlbum);
    },

    async searchAlbums(query: string, signal?: AbortSignal): Promise<readonly Album[]> {
      await simulateNetwork(resolved, signal);
      const matched = albumsData.filter((album) => matchesQuery(album, query));
      return parseList(JSON.stringify(matched), isAlbum);
    },

    async getReviews(albumId: string, signal?: AbortSignal): Promise<readonly Review[]> {
      await simulateNetwork(resolved, signal);
      const matched = reviewsData.filter((review) => review.albumId === albumId);
      return parseList(JSON.stringify(matched), isReview);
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
