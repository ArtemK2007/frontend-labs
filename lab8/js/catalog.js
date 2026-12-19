import { createCard } from './card.js';

export function createEmptyState(message) {
  const item = document.createElement('li');
  item.className = 'catalog-empty';
  item.textContent = message;
  return item;
}

export function renderCatalog(items, list, template) {
  if (items.length === 0) {
    list.replaceChildren(createEmptyState('Нічого не знайдено'));
    return 0;
  }

  const listItems = items.map((item) => {
    const listItem = document.createElement('li');
    listItem.className = 'catalog-list__item';
    listItem.append(createCard(item, template));
    return listItem;
  });

  list.replaceChildren(...listItems);
  return listItems.length;
}
