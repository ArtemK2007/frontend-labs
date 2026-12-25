import type { AlbumService } from './album-service.js';
import { type CatalogView, renderCatalogState } from './catalog-view.js';
import { filterByCategory, getComparator } from './collection.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { isAbortError } from './errors.js';
import { withTimeout } from './latest-request.js';
import { describeError, toListState } from './load-state.js';
import { retry } from './retry.js';
import type { FilterState } from './types/filter-state.js';

export type { CatalogView };

export async function loadCatalog(
  service: AlbumService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<void> {
  renderCatalogState(view, { status: 'loading' }, state);

  try {
    const matched = await retry(
      () => service.searchAlbums(state.query, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      { attempts: 3, baseDelayMs: 500, signal },
    );
    const filtered = filterByCategory(matched, state.genre).toSorted(
      getComparator(state.sort),
    );
    renderCatalogState(view, toListState(filtered), state);
  } catch (error) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    const info = describeError(error);
    renderCatalogState(
      view,
      { status: 'error', message: info.message, canRetry: info.canRetry },
      state,
    );
    console.error(error);
  }
}
