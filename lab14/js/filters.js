import { readText } from './form-values.js';
import { isGenreFilter, isSortKey } from './guards.js';
import { DEFAULT_STATE } from './types/filter-state.js';
export { DEFAULT_STATE };
export function readFilterState(data) {
    const query = readText(data, 'query');
    const rawGenre = readText(data, 'genre');
    const rawSort = readText(data, 'sort');
    return {
        query,
        genre: isGenreFilter(rawGenre) ? rawGenre : DEFAULT_STATE.genre,
        sort: isSortKey(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function readStateFromUrl(search = window.location.search) {
    const params = new URLSearchParams(search);
    const query = params.get('query') ?? params.get('q') ?? DEFAULT_STATE.query;
    const rawGenre = params.get('genre') ?? '';
    const rawSort = params.get('sort') ?? '';
    return {
        query,
        genre: isGenreFilter(rawGenre) ? rawGenre : DEFAULT_STATE.genre,
        sort: isSortKey(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput instanceof HTMLInputElement) {
        queryInput.value = state.query;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect instanceof HTMLSelectElement) {
        sortSelect.value = state.sort;
    }
    for (const radio of form.querySelectorAll('input[name="genre"]')) {
        if (radio instanceof HTMLInputElement) {
            radio.checked = radio.value === state.genre;
        }
    }
}
export function syncStateToUrl(state) {
    const url = new URL(window.location.href);
    url.searchParams.delete('q');
    if (state.query.trim() === '') {
        url.searchParams.delete('query');
    }
    else {
        url.searchParams.set('query', state.query);
    }
    if (state.genre === DEFAULT_STATE.genre) {
        url.searchParams.delete('genre');
    }
    else {
        url.searchParams.set('genre', state.genre);
    }
    if (state.sort === DEFAULT_STATE.sort) {
        url.searchParams.delete('sort');
    }
    else {
        url.searchParams.set('sort', state.sort);
    }
    window.history.replaceState(null, '', url.href);
}
//# sourceMappingURL=filters.js.map