import { albums } from './data.js';
import { requireElement } from './dom.js';
import { applyFoundMeta, applyNotFoundMeta, findAlbum, renderDetails, renderNotFound } from './details.js';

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
const item = findAlbum(albums, id);

if (item === null) {
  applyNotFoundMeta(parts);
  renderNotFound(root, './index.html');
} else {
  applyFoundMeta(item, parts);
  renderDetails(item, root);
}
