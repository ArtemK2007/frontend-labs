import { countFavorites, renderFavoritesCount, stopPreviewAudio } from './actions.js';
import { createCard } from './card.js';
import { calculateStats, countByCategory } from './collection.js';
import { ALBUM_FORMS, pluralize } from './format.js';
import { renderStats } from './stats.js';
const SKELETON_COUNT = 6;
function createSkeletonLine(modifier) {
    const line = document.createElement('span');
    line.className = `skeleton-line skeleton-line--${modifier}`;
    return line;
}
function createSkeletonCard() {
    const item = document.createElement('li');
    item.className = 'card card--skeleton';
    item.setAttribute('aria-hidden', 'true');
    const media = document.createElement('span');
    media.className = 'skeleton-media';
    item.append(createSkeletonLine('title'), media, createSkeletonLine('meta'), createSkeletonLine('short'), createSkeletonLine('meta'), createSkeletonLine('footer'));
    return item;
}
export function renderCatalogState(view, state, filterState) {
    switch (state.status) {
        case 'loading': {
            stopPreviewAudio();
            view.list.hidden = false;
            view.list.setAttribute('aria-busy', 'true');
            view.list.replaceChildren(...Array.from({ length: SKELETON_COUNT }, createSkeletonCard));
            view.status.textContent = 'Завантаження…';
            view.emptyBox.hidden = true;
            view.errorBox.hidden = true;
            return;
        }
        case 'success': {
            stopPreviewAudio();
            view.list.hidden = false;
            view.list.removeAttribute('aria-busy');
            view.emptyBox.hidden = true;
            view.errorBox.hidden = true;
            const items = state.data;
            const listItems = items.map((item) => createCard(item, view.template, filterState.query));
            view.list.replaceChildren(...listItems);
            const stats = calculateStats(items);
            const byGenre = countByCategory(items);
            renderStats(view.statsElements, stats, byGenre);
            view.status.textContent = `Знайдено ${items.length} ${pluralize(items.length, ALBUM_FORMS)}`;
            renderFavoritesCount(view.favoritesCount, countFavorites(view.list));
            return;
        }
        case 'empty': {
            stopPreviewAudio();
            view.list.replaceChildren();
            view.list.hidden = true;
            view.list.removeAttribute('aria-busy');
            view.errorBox.hidden = true;
            view.emptyBox.hidden = false;
            const trimmed = filterState.query.trim();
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
            renderFavoritesCount(view.favoritesCount, 0);
            return;
        }
        default: {
            const unreachable = state;
            return unreachable;
        }
    }
}
//# sourceMappingURL=catalog-view.js.map