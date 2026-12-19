import { albums } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { countFavorites, createCatalogClickHandler, renderFavoritesCount } from './actions.js';
import { ALBUM_FORMS, pluralize } from './format.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { DEFAULT_STATE, applyStateToForm, readFilterState, readStateFromUrl, syncStateToUrl, } from './filters.js';
import { debounce } from './debounce.js';
import { GENRE_LABELS, renderStats } from './stats.js';
const form = requireElement('#filter-form');
const list = requireElement('#catalog-list');
const template = requireElement('#card-template');
const status = requireElement('#catalog-status');
const favoritesCount = requireElement('#favorites-count');
const statsElements = {
    count: requireElement('#stats-count'),
    averageTracks: requireElement('#stats-avg-tracks'),
    tracksRange: requireElement('#stats-tracks-range'),
    oldest: requireElement('#stats-oldest'),
    newest: requireElement('#stats-newest'),
    inStock: requireElement('#stats-in-stock'),
    genres: requireElement('#stats-genres'),
};
let state = readStateFromUrl();
applyStateToForm(form, state);
function updatePage() {
    const filtered = applyFilters(albums, state);
    const stats = calculateStats(filtered);
    const byGenre = countByCategory(filtered);
    const count = renderCatalog(filtered, list, template, {
        query: state.query,
        genreLabel: GENRE_LABELS[state.genre] ?? state.genre,
        hasTotalItems: albums.length > 0,
        onReset: () => form.reset(),
    });
    renderStats(statsElements, stats, byGenre);
    status.textContent = `Знайдено ${count} ${pluralize(count, ALBUM_FORMS)}`;
    renderFavoritesCount(favoritesCount, countFavorites(list));
    syncStateToUrl(state);
}
const handleSearchInput = debounce(() => {
    state = readFilterState(form);
    updatePage();
}, 250);
form.addEventListener('input', (event) => {
    if (event.target.name === 'query') {
        handleSearchInput();
    }
});
form.addEventListener('change', (event) => {
    if (event.target.name === 'genre' || event.target.name === 'sort') {
        state = readFilterState(form);
        updatePage();
    }
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    state = readFilterState(form);
    updatePage();
});
form.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    updatePage();
});
list.addEventListener('click', createCatalogClickHandler((selected) => renderFavoritesCount(favoritesCount, selected)));
updatePage();
//# sourceMappingURL=main.js.map