import { countFavorites, renderFavoritesCount, stopPreviewAudio } from './actions.js';
import type { AlbumService } from './album-service.js';
import { createCard } from './card.js';
import {
  calculateStats,
  countByCategory,
  filterByCategory,
  getComparator,
} from './collection.js';
import { isAbortError } from './errors.js';
import { ALBUM_FORMS, pluralize } from './format.js';
import { withTimeout } from './latest-request.js';
import { GENRE_LABELS, type StatsElements, renderStats } from './stats.js';
import type { Album } from './types/album.js';
import type { FilterState } from './types/filter-state.js';

const REQUEST_TIMEOUT_MS = 5000;

export interface RenderCatalogOptions {
  query?: string;
  genreLabel?: string;
  hasTotalItems?: boolean;
  onReset?: (() => void) | null;
}

export interface CatalogView {
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  favoritesCount: HTMLElement;
  statsElements: StatsElements;
  onReset: () => void;
}

export function createEmptyState(
  message: string,
  onReset: (() => void) | null = null,
): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'catalog-empty';

  const text = document.createElement('p');
  text.textContent = message;
  item.append(text);

  if (onReset !== null) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button--secondary';
    button.textContent = 'Скинути фільтри';
    button.addEventListener('click', onReset);
    item.append(button);
  }

  return item;
}

export function createErrorState(message: string): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'catalog-empty catalog-error';

  const text = document.createElement('p');
  text.textContent = message;
  item.append(text);

  return item;
}

function buildEmptyMessage(query: string, genreLabel: string): string {
  const trimmed = query.trim();
  if (trimmed !== '') {
    return `За запитом «${trimmed}» у жанрі «${genreLabel}» нічого не знайдено.`;
  }
  return `У жанрі «${genreLabel}» нічого не знайдено.`;
}

export function renderCatalog(
  items: readonly Album[],
  list: HTMLElement,
  template: HTMLTemplateElement,
  options: RenderCatalogOptions = {},
): number {
  const {
    query = '',
    genreLabel = 'Усі жанри',
    hasTotalItems = true,
    onReset = null,
  } = options;

  stopPreviewAudio();

  if (items.length === 0) {
    if (!hasTotalItems) {
      list.replaceChildren(createEmptyState('У каталозі поки що немає жодного альбому.'));
    } else {
      list.replaceChildren(createEmptyState(buildEmptyMessage(query, genreLabel), onReset));
    }
    return 0;
  }

  const listItems = items.map((item) => createCard(item, template, query));
  list.replaceChildren(...listItems);
  return listItems.length;
}

export async function loadCatalog(
  service: AlbumService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<void> {
  view.status.textContent = 'Завантаження…';
  view.list.setAttribute('aria-busy', 'true');

  try {
    const matched = await service.searchAlbums(
      state.query,
      withTimeout(signal, REQUEST_TIMEOUT_MS),
    );
    const filtered = filterByCategory(matched, state.genre).toSorted(
      getComparator(state.sort),
    );
    const stats = calculateStats(filtered);
    const byGenre = countByCategory(filtered);

    const count = renderCatalog(filtered, view.list, view.template, {
      query: state.query,
      genreLabel: GENRE_LABELS[state.genre],
      hasTotalItems: true,
      onReset: view.onReset,
    });

    renderStats(view.statsElements, stats, byGenre);
    view.list.removeAttribute('aria-busy');
    view.status.textContent = `Знайдено ${count} ${pluralize(count, ALBUM_FORMS)}`;
    renderFavoritesCount(view.favoritesCount, countFavorites(view.list));
  } catch (error) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }

    view.list.removeAttribute('aria-busy');
    stopPreviewAudio();

    const isTimeout = error instanceof DOMException && error.name === 'TimeoutError';
    const message = isTimeout
      ? 'Час очікування відповіді сервісу вичерпано. Спробуйте оновити сторінку.'
      : 'Не вдалося завантажити каталог альбомів. Спробуйте пізніше.';

    view.status.textContent = message;
    view.list.replaceChildren(createErrorState(message));
    renderFavoritesCount(view.favoritesCount, 0);
    console.error(error);
  }
}
