import { ALBUM_FORMS, pluralize } from './format.js';
export function countFavorites(list) {
    return list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
}
export function renderFavoritesCount(output, count) {
    output.textContent = `У вибраному ${count} ${pluralize(count, ALBUM_FORMS)}`;
}
function toggleFavorite(button) {
    const pressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!pressed));
    button.textContent = pressed ? 'У вибране' : 'У вибраному';
}
function toggleDescription(button, card) {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    const description = card.querySelector(`#${CSS.escape(button.getAttribute('aria-controls'))}`);
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
    description.hidden = expanded;
}
export function createCatalogClickHandler(onFavoritesChange) {
    return function handleCatalogClick(event) {
        const button = event.target.closest('[data-action]');
        if (button === null || !event.currentTarget.contains(button)) {
            return;
        }
        const card = button.closest('.card');
        if (button.dataset.action === 'favorite') {
            toggleFavorite(button);
            onFavoritesChange(countFavorites(event.currentTarget));
        }
        else if (button.dataset.action === 'toggle-description') {
            toggleDescription(button, card);
        }
    };
}
//# sourceMappingURL=actions.js.map