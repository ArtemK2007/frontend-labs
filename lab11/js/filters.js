import { DEFAULT_STATE } from './types/filter-state.js';
export { DEFAULT_STATE };
const VALID_GENRES = new Set(['all', 'alt-rock', 'pop-rock', 'hip-hop', 'electronic', 'jazz']);
const VALID_SORTS = new Set(['title-asc', 'tracks-asc', 'tracks-desc', 'date-desc', 'date-asc']);
function validateGenre(value) {
    return VALID_GENRES.has(value) ? value : DEFAULT_STATE.genre;
}
function validateSort(value) {
    return VALID_SORTS.has(value) ? value : DEFAULT_STATE.sort;
}
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        genre: validateGenre(String(data.get('genre') ?? DEFAULT_STATE.genre)),
        sort: validateSort(String(data.get('sort') ?? DEFAULT_STATE.sort)),
    };
}
export function readStateFromUrl(search = window.location.search) {
    const params = new URLSearchParams(search);
    return {
        query: params.get('query') ?? DEFAULT_STATE.query,
        genre: validateGenre(params.get('genre') ?? DEFAULT_STATE.genre),
        sort: validateSort(params.get('sort') ?? DEFAULT_STATE.sort),
    };
}
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput) {
        queryInput.value = state.query;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect) {
        sortSelect.value = state.sort;
    }
    for (const radio of form.querySelectorAll('input[name="genre"]')) {
        radio.checked = radio.value === state.genre;
    }
}
export function syncStateToUrl(state) {
    const url = new URL(window.location.href);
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