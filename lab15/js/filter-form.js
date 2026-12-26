import { readText } from './form-values.js';
import { isGenreFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
export function readQueryFromForm(form) {
    const data = new FormData(form);
    const query = readText(data, 'query');
    const rawGenre = readText(data, 'genre');
    const rawSort = readText(data, 'sort');
    return {
        query,
        genre: isGenreFilter(rawGenre) ? rawGenre : DEFAULT_QUERY.genre,
        sort: isSortKey(rawSort) ? rawSort : DEFAULT_QUERY.sort,
        page: 1,
    };
}
export function fillFilterForm(form, query) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput instanceof HTMLInputElement) {
        queryInput.value = query.query;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect instanceof HTMLSelectElement) {
        sortSelect.value = query.sort;
    }
    for (const radio of form.querySelectorAll('input[name="genre"]')) {
        if (radio instanceof HTMLInputElement) {
            radio.checked = radio.value === query.genre;
        }
    }
}
//# sourceMappingURL=filter-form.js.map