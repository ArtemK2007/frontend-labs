import { stopPreviewAudio } from './actions.js';
import { createCard } from './card.js';
import type { Album } from './types/album.js';

export interface RenderCatalogOptions {
  query?: string;
  genreLabel?: string;
  hasTotalItems?: boolean;
  onReset?: (() => void) | null;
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
