import type { Page } from './types/catalog-query.js';

export function paginate<T>(items: readonly T[], page: number, perPage: number): Page<T> {
  const safePerPage = Math.max(1, Math.trunc(perPage));
  const total = items.length;
  if (total === 0) {
    return {
      data: [],
      page: 1,
      pages: 0,
      total: 0,
    };
  }

  const pages = Math.ceil(total / safePerPage);
  const rawPage = Number.isFinite(page) ? Math.trunc(page) : 1;
  const clampedPage = Math.min(Math.max(1, rawPage), pages);
  const start = (clampedPage - 1) * safePerPage;

  return {
    data: items.slice(start, start + safePerPage),
    page: clampedPage,
    pages,
    total,
  };
}
