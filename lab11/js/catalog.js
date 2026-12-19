import { createCard } from './card.js';
export function createEmptyState(message, onReset = null) {
    const item = document.createElement('li');
    item.className = 'catalog-empty';
    const text = document.createElement('p');
    text.textContent = message;
    item.append(text);
    if (typeof onReset === 'function') {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button--secondary';
        button.textContent = 'Скинути фільтри';
        button.addEventListener('click', onReset);
        item.append(button);
    }
    return item;
}
function buildEmptyMessage(query, genreLabel) {
    const trimmed = query.trim();
    if (trimmed !== '') {
        return `За запитом «${trimmed}» у жанрі «${genreLabel}» нічого не знайдено.`;
    }
    return `У жанрі «${genreLabel}» нічого не знайдено.`;
}
export function renderCatalog(items, list, template, options = {}) {
    const { query = '', genreLabel = 'Усі жанри', hasTotalItems = true, onReset = null } = options;
    if (items.length === 0) {
        if (!hasTotalItems) {
            list.replaceChildren(createEmptyState('У каталозі поки що немає жодного альбому.'));
        }
        else {
            list.replaceChildren(createEmptyState(buildEmptyMessage(query, genreLabel), onReset));
        }
        return 0;
    }
    const listItems = items.map((item) => {
        const listItem = document.createElement('li');
        listItem.className = 'catalog-list__item';
        listItem.append(createCard(item, template, query));
        return listItem;
    });
    list.replaceChildren(...listItems);
    return listItems.length;
}
//# sourceMappingURL=catalog.js.map