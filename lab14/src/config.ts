export const API_BASE_URL = 'http://localhost:3000/';

export const REQUEST_TIMEOUT_MS = 5000;

export type DataSource = 'api' | 'mock';

export function readDataSource(url: URL): DataSource {
  const param = url.searchParams.get('source');
  if (param === 'api' || param === 'mock') {
    return param;
  }
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return 'api';
  }
  return 'mock';
}
