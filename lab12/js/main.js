import { countFavorites, handleCatalogClick, renderFavoritesCount } from './actions.js';
import { renderCatalog } from './catalog.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { albums } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { DEFAULT_STATE, applyStateToForm, readFilterState, readStateFromUrl, syncStateToUrl, } from './filters.js';
import { ALBUM_FORMS, pluralize } from './format.js';
import { GENRE_LABELS, renderStats } from './stats.js';
const form = requireElement('#filter-form', HTMLFormElement);
const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const status = requireElement('#catalog-status', HTMLElement);
const favoritesCount = requireElement('#favorites-count', HTMLElement);
const statsElements = {
    count: requireElement('#stats-count', HTMLElement),
    averageTracks: requireElement('#stats-avg-tracks', HTMLElement),
    tracksRange: requireElement('#stats-tracks-range', HTMLElement),
    oldest: requireElement('#stats-oldest', HTMLElement),
    newest: requireElement('#stats-newest', HTMLElement),
    inStock: requireElement('#stats-in-stock', HTMLElement),
    genres: requireElement('#stats-genres', HTMLElement),
};
let state = readStateFromUrl();
applyStateToForm(form, state);
function updatePage() {
    const filtered = applyFilters(albums, state);
    const stats = calculateStats(filtered);
    const byGenre = countByCategory(filtered);
    const count = renderCatalog(filtered, list, template, {
        query: state.query,
        genreLabel: GENRE_LABELS[state.genre],
        hasTotalItems: albums.length > 0,
        onReset: () => form.reset(),
    });
    renderStats(statsElements, stats, byGenre);
    status.textContent = `Знайдено ${count} ${pluralize(count, ALBUM_FORMS)}`;
    renderFavoritesCount(favoritesCount, countFavorites(list));
    syncStateToUrl(state);
}
const handleSearchInput = debounce(() => {
    state = readFilterState(new FormData(form));
    updatePage();
}, 250);
form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
        handleSearchInput();
    }
});
form.addEventListener('change', (event) => {
    if ((event.target instanceof HTMLInputElement && event.target.name === 'genre') ||
        (event.target instanceof HTMLSelectElement && event.target.name === 'sort')) {
        state = readFilterState(new FormData(form));
        updatePage();
    }
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    state = readFilterState(new FormData(form));
    updatePage();
});
form.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    updatePage();
});
list.addEventListener('click', (event) => {
    handleCatalogClick(event, list, (selected) => {
        renderFavoritesCount(favoritesCount, selected);
    });
});
updatePage();
//# sourceMappingURL=main.js.map