import { albums } from './data.js';
import { lookupItem } from './collection.js';
import { requireElement } from './dom.js';
import { applyFoundMeta, applyNotFoundMeta, renderDetails, renderNotFound } from './details.js';
const crumbGenre = requireElement('#crumb-genre');
const parts = {
    heading: requireElement('#details-title'),
    crumbGenre,
    crumbGenreLink: requireElement('a', crumbGenre),
    crumbCurrent: requireElement('#crumb-current'),
    reviewId: requireElement('#review-id'),
    foundOnly: document.querySelectorAll('[data-found-only]'),
};
const root = requireElement('#details-root');
const id = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(albums, id);
if (result.status === 'not-found') {
    applyNotFoundMeta(parts);
    renderNotFound(root, './index.html');
}
else {
    applyFoundMeta(result.item, parts);
    renderDetails(result.item, root);
}
//# sourceMappingURL=details-page.js.map