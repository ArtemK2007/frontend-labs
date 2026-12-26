import { handleCatalogClick, renderFavoritesCount } from './actions.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { loadCatalog } from './catalog.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { createLatestRequest } from './latest-request.js';
import { consumeNotice } from './notice.js';
import { readLinkTarget } from './pagination-view.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
const PRESERVED_PARAMS = ['source', 'delay', 'failureRate'];
const form = requireElement('#filter-form', HTMLFormElement);
const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const status = requireElement('#catalog-status', HTMLElement);
const noticeEl = requireElement('#catalog-notice', HTMLElement);
const catalogHeading = requireElement('#catalog-heading', HTMLHeadingElement);
const pagination = requireElement('#pagination', HTMLElement);
const emptyBox = requireElement('#catalog-empty', HTMLElement);
const emptyMessage = requireElement('#catalog-empty-message', HTMLElement);
const resetButton = requireElement('#catalog-reset-btn', HTMLButtonElement);
const errorBox = requireElement('#catalog-error', HTMLElement);
const errorMessage = requireElement('#catalog-error-message', HTMLElement);
const retryButton = requireElement('#catalog-retry-btn', HTMLButtonElement);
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
const service = createService(readDataSource(new URL(window.location.href)), window.location.search);
const nextSignal = createLatestRequest();
const view = {
    list,
    template,
    status,
    emptyBox,
    emptyMessage,
    errorBox,
    errorMessage,
    retryButton,
    favoritesCount,
    statsElements,
    pagination,
};
function buildPageUrl(query) {
    const current = new URL(window.location.href);
    const next = new URL(current.pathname, current.origin);
    const serialized = writeCatalogQuery(query);
    if (serialized !== '') {
        next.search = serialized;
    }
    for (const key of PRESERVED_PARAMS) {
        const value = current.searchParams.get(key);
        if (value !== null) {
            next.searchParams.set(key, value);
        }
    }
    return next.href;
}
function syncUrl(query, mode) {
    const href = buildPageUrl(query);
    if (href === window.location.href) {
        return;
    }
    if (mode === 'push') {
        window.history.pushState(null, '', href);
    }
    else {
        window.history.replaceState(null, '', href);
    }
}
let currentQuery = readCatalogQuery(new URLSearchParams(window.location.search));
fillFilterForm(form, currentQuery);
consumeNotice(new URL(window.location.href), noticeEl);
async function refresh(focusHeading = false) {
    const ok = await loadCatalog(service, view, currentQuery, nextSignal(), {
        onPageNormalized: (normalizedPage) => {
            currentQuery = { ...currentQuery, page: normalizedPage };
            syncUrl(currentQuery, 'replace');
        },
    });
    if (ok && focusHeading) {
        catalogHeading.focus();
    }
}
function applyQuery(nextQuery, historyMode, focusHeading = false) {
    currentQuery = nextQuery;
    syncUrl(currentQuery, historyMode);
    void refresh(focusHeading);
}
const handleSearchInput = debounce(() => {
    applyQuery(readQueryFromForm(form), 'replace');
}, 250);
form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
        handleSearchInput();
    }
});
form.addEventListener('change', (event) => {
    if ((event.target instanceof HTMLInputElement && event.target.name === 'genre') ||
        (event.target instanceof HTMLSelectElement && event.target.name === 'sort')) {
        applyQuery(readQueryFromForm(form), 'push');
    }
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    applyQuery(readQueryFromForm(form), 'push');
});
form.addEventListener('reset', () => {
    applyQuery({ ...DEFAULT_QUERY }, 'push');
});
resetButton.addEventListener('click', () => {
    form.reset();
});
retryButton.addEventListener('click', () => {
    void refresh();
});
pagination.addEventListener('click', (event) => {
    const target = readLinkTarget(event);
    if (target === null) {
        return;
    }
    event.preventDefault();
    applyQuery(target, 'push', true);
});
window.addEventListener('popstate', () => {
    currentQuery = readCatalogQuery(new URLSearchParams(window.location.search));
    fillFilterForm(form, currentQuery);
    void refresh();
});
list.addEventListener('click', (event) => {
    handleCatalogClick(event, list, (selected) => {
        renderFavoritesCount(favoritesCount, selected);
    });
});
void refresh();
//# sourceMappingURL=main.js.map