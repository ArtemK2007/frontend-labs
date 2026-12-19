import { lookupItem } from './collection.js';
import { albums } from './data.js';
import { type DetailsPageParts, readItemId, renderDetailsPage } from './details.js';
import { requireElement } from './dom.js';

const crumbGenre = requireElement('#crumb-genre', HTMLElement);
const foundOnly: HTMLElement[] = [];
for (const element of document.querySelectorAll('[data-found-only]')) {
  if (element instanceof HTMLElement) {
    foundOnly.push(element);
  }
}

const parts: DetailsPageParts = {
  heading: requireElement('#details-title', HTMLHeadingElement),
  crumbGenre,
  crumbGenreLink: requireElement('a', HTMLAnchorElement, crumbGenre),
  crumbCurrent: requireElement('#crumb-current', HTMLElement),
  reviewId: requireElement('#review-id', HTMLInputElement),
  foundOnly,
};

const root = requireElement('#details-root', HTMLElement);
const result = lookupItem(albums, readItemId(window.location.search));

renderDetailsPage(result, root, parts, './index.html');
