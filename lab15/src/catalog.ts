import type { AlbumService } from './album-service.js';
import { type CatalogView, renderCatalogState } from './catalog-view.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import { retry } from './retry.js';
import { type CatalogQuery, PER_PAGE } from './types/catalog-query.js';

export type { CatalogView };

export interface LoadCatalogOptions {
  onPageNormalized?: (page: number) => void;
}

export async function loadCatalog(
  service: AlbumService,
  view: CatalogView,
  query: CatalogQuery,
  signal: AbortSignal,
  options: LoadCatalogOptions = {},
): Promise<boolean> {
  renderCatalogState(view, { status: 'loading' }, query);

  try {
    const result = await retry(
      () => service.getPage(query, PER_PAGE, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      { attempts: 3, baseDelayMs: 500, signal },
    );

    if (result.page !== query.page && options.onPageNormalized !== undefined) {
      options.onPageNormalized(result.page);
    }

    const effectiveQuery: CatalogQuery =
      result.page !== query.page ? { ...query, page: result.page } : query;

    if (result.data.length === 0) {
      renderCatalogState(view, { status: 'empty' }, effectiveQuery);
    } else {
      renderCatalogState(view, { status: 'success', data: result }, effectiveQuery);
    }
    return true;
  } catch (error) {
    if (isAbortError(error) && signal.aborted) {
      return false;
    }
    const info = describeError(error);
    renderCatalogState(
      view,
      { status: 'error', message: info.message, canRetry: info.canRetry },
      query,
    );
    console.error(error);
    return false;
  }
}
