import type { AlbumService } from './album-service.js';
import { API_BASE_URL, type DataSource } from './config.js';
import { albums } from './data.js';
import { createHttpService } from './http-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService, readMockOptions } from './mock-service.js';
import { reviews } from './reviews-data.js';

export function createService(source: DataSource, search = ''): AlbumService {
  if (source === 'api') {
    return createHttpService(API_BASE_URL);
  }
  const options = search !== '' ? readMockOptions(search) : DEFAULT_MOCK_OPTIONS;
  return createMockService(albums, reviews, options);
}
