import { handleCatalogClick } from './actions.js';
import { albums } from './data.js';
import { loadDetails } from './details-loader.js';
import { applyErrorMeta, applyFoundMeta, applyNotFoundMeta, readItemId, renderDetails, renderDetailsError, renderNotFound, renderRelatedAlbums, renderReviews, } from './details.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { initFeedbackForm } from './feedback.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { reviews } from './reviews-data.js';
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
    foundOnly,
};
const root = requireElement('#details-root', HTMLElement);
const status = requireElement('#details-status', HTMLElement);
const reviewsRoot = requireElement('#reviews-root', HTMLElement);
const relatedList = requireElement('#related-list', HTMLUListElement);
const relatedEmpty = requireElement('#related-empty', HTMLElement);
const cardTemplate = requireElement('#album-card-template', HTMLTemplateElement);
const service = createMockService(albums, reviews, readMockOptions(window.location.search));
const id = readItemId(window.location.search);
relatedList.addEventListener('click', (event) => {
    handleCatalogClick(event, relatedList, () => { });
});
async function init() {
    if (id === null) {
        status.hidden = true;
        status.textContent = '';
        applyNotFoundMeta(parts);
        renderNotFound(root, './index.html');
        return;
    }
    status.hidden = false;
    status.textContent = 'Завантаження…';
    root.setAttribute('aria-busy', 'true');
    const startedAt = performance.now();
    try {
        const data = await loadDetails(service, id);
        const elapsedMs = Math.round(performance.now() - startedAt);
        console.log(`Деталі альбому «${data.album.title}» завантажено за ${elapsedMs} мс`);
        root.removeAttribute('aria-busy');
        status.hidden = true;
        status.textContent = '';
        applyFoundMeta(data.album, parts);
        renderDetails(data.album, root);
        renderReviews(data.reviews, reviewsRoot);
        renderRelatedAlbums(data.related, relatedList, relatedEmpty, cardTemplate);
        initFeedbackForm(data.album);
    }
    catch (error) {
        root.removeAttribute('aria-busy');
        if (error instanceof NotFoundError) {
            status.hidden = true;
            status.textContent = '';
            applyNotFoundMeta(parts);
            renderNotFound(root, './index.html');
            return;
        }
        const message = 'Не вдалося завантажити дані альбому. Спробуйте оновити сторінку пізніше.';
        status.hidden = false;
        status.textContent = message;
        applyErrorMeta(parts);
        renderDetailsError(root, message, './index.html');
        console.error(error);
    }
}
void init();
//# sourceMappingURL=details-page.js.map