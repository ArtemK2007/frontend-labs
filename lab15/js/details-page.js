import { handleCatalogClick } from './actions.js';
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { loadDetails } from './details-loader.js';
import { renderDetailsState } from './details-view.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { isAbortError } from './errors.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import { consumeNotice } from './notice.js';
import { retry } from './retry.js';
const noticeEl = requireElement('#details-notice', HTMLElement);
consumeNotice(new URL(window.location.href), noticeEl);
const crumbGenre = requireElement('#crumb-genre', HTMLElement);
const foundOnly = [];
for (const element of document.querySelectorAll('[data-found-only]')) {
    if (element instanceof HTMLElement) {
        foundOnly.push(element);
    }
}
const parts = {
    heading: requireElement('#details-title', HTMLHeadingElement),
    crumbGenre,
    crumbGenreLink: requireElement('a', HTMLAnchorElement, crumbGenre),
    crumbCurrent: requireElement('#crumb-current', HTMLElement),
    reviewId: requireElement('#review-id', HTMLInputElement),
    editLink: requireElement('#details-edit-link', HTMLAnchorElement),
    foundOnly,
};
const view = {
    parts,
    root: requireElement('#details-root', HTMLElement),
    status: requireElement('#details-status', HTMLElement),
    errorBox: requireElement('#details-error', HTMLElement),
    errorMessage: requireElement('#details-error-message', HTMLElement),
    retryButton: requireElement('#details-retry-btn', HTMLButtonElement),
    reviewsRoot: requireElement('#reviews-root', HTMLElement),
    relatedList: requireElement('#related-list', HTMLUListElement),
    relatedEmpty: requireElement('#related-empty', HTMLElement),
    cardTemplate: requireElement('#album-card-template', HTMLTemplateElement),
    catalogHref: './index.html',
};
const service = createService(readDataSource(new URL(window.location.href)), window.location.search);
const nextSignal = createLatestRequest();
const id = readItemId(window.location.search);
view.relatedList.addEventListener('click', (event) => {
    handleCatalogClick(event, view.relatedList, () => { });
});
async function load() {
    if (id === null) {
        renderDetailsState(view, {
            status: 'error',
            message: 'Позицію не знайдено',
            canRetry: false,
        });
        return;
    }
    const signal = nextSignal();
    renderDetailsState(view, { status: 'loading' });
    const startedAt = performance.now();
    try {
        const data = await retry(() => loadDetails(service, id, withTimeout(signal, REQUEST_TIMEOUT_MS)), { attempts: 3, baseDelayMs: 500, signal });
        const elapsedMs = Math.round(performance.now() - startedAt);
        console.log(`Деталі альбому «${data.album.title}» завантажено за ${elapsedMs} мс`);
        renderDetailsState(view, { status: 'success', data });
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        const info = describeError(error);
        renderDetailsState(view, {
            status: 'error',
            message: info.message,
            canRetry: info.canRetry,
        });
        console.error(error);
    }
}
view.retryButton.addEventListener('click', () => {
    void load();
});
void load();
//# sourceMappingURL=details-page.js.map