import { countFavorites, renderFavoritesCount, stopPreviewAudio } from './actions.js';
import { createCard } from './card.js';
import { calculateStats, countByCategory } from './collection.js';
import { ALBUM_FORMS, pluralize } from './format.js';
import type { LoadState } from './load-state.js';
import { renderPagination } from './pagination-view.js';
import { type StatsElements, renderStats } from './stats.js';
import type { Album } from './types/album.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';

const SKELETON_COUNT = 6;

export interface CatalogView {
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  emptyBox: HTMLElement;
  emptyMessage: HTMLElement;
  errorBox: HTMLElement;
  errorMessage: HTMLElement;
  retryButton: HTMLButtonElement;
  favoritesCount: HTMLElement;
  statsElements: StatsElements;
  pagination: HTMLElement;
}

function createSkeletonLine(modifier: string): HTMLSpanElement {
  const line = document.createElement('span');
  line.className = `skeleton-line skeleton-line--${modifier}`;
  return line;
}

function createSkeletonCard(): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'card card--skeleton';
  item.setAttribute('aria-hidden', 'true');

  const media = document.createElement('span');
  media.className = 'skeleton-media';

  item.append(
    createSkeletonLine('title'),
    media,
    createSkeletonLine('meta'),
    createSkeletonLine('short'),
    createSkeletonLine('meta'),
    createSkeletonLine('footer'),
  );
  return item;
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<Page<Album>>,
  query: CatalogQuery,
): void {
  switch (state.status) {
    case 'loading': {
      stopPreviewAudio();
      view.list.hidden = false;
      view.list.setAttribute('aria-busy', 'true');
      view.list.replaceChildren(...Array.from({ length: SKELETON_COUNT }, createSkeletonCard));
      view.status.textContent = 'Завантаження…';
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.pagination.hidden = true;
      return;
    }

    case 'success': {
      stopPreviewAudio();
      view.list.hidden = false;
      view.list.removeAttribute('aria-busy');
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;

      const { data: items, page, pages, total } = state.data;
      const listItems = items.map((item) => createCard(item, view.template, query.query));
      view.list.replaceChildren(...listItems);

      const stats = calculateStats(items);
      const byGenre = countByCategory(items);
      renderStats(view.statsElements, stats, byGenre);

      const pageSuffix = pages > 1 ? ` — сторінка ${page} з ${pages}` : '';
      view.status.textContent = `Знайдено ${total} ${pluralize(total, ALBUM_FORMS)}${pageSuffix}`;
      renderFavoritesCount(view.favoritesCount, countFavorites(view.list));
      renderPagination(view.pagination, page, pages, { ...query, page });
      return;
    }

    case 'empty': {
      stopPreviewAudio();
      view.list.replaceChildren();
      view.list.hidden = true;
      view.list.removeAttribute('aria-busy');
      view.errorBox.hidden = true;
      view.emptyBox.hidden = false;
      view.pagination.hidden = true;
      view.pagination.replaceChildren();

      const trimmed = query.query.trim();
      view.emptyMessage.textContent =
        trimmed !== ''
          ? `Нічого не знайдено за запитом «${trimmed}»`
          : 'За обраними фільтрами альбомів не знайдено';

      renderStats(view.statsElements, calculateStats([]), countByCategory([]));
      view.status.textContent = `Знайдено 0 ${pluralize(0, ALBUM_FORMS)}`;
      renderFavoritesCount(view.favoritesCount, 0);
      return;
    }

    case 'error': {
      stopPreviewAudio();
      view.list.replaceChildren();
      view.list.hidden = true;
      view.list.removeAttribute('aria-busy');
      view.emptyBox.hidden = true;
      view.errorBox.hidden = false;
      view.errorMessage.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      view.status.textContent = state.message;
      view.pagination.hidden = true;
      view.pagination.replaceChildren();
      renderFavoritesCount(view.favoritesCount, 0);
      return;
    }

    default: {
      const unreachable: never = state;
      return unreachable;
    }
  }
}
