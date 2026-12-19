import { albums } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { createCatalogClickHandler, renderFavoritesCount } from './actions.js';
import { ALBUM_FORMS, pluralize } from './format.js';

const list = requireElement('#catalog-list');
const template = requireElement('#card-template');
const status = requireElement('#catalog-status');
const favoritesCount = requireElement('#favorites-count');

const count = renderCatalog(albums, list, template);
status.textContent = `Показано ${count} ${pluralize(count, ALBUM_FORMS)}`;
renderFavoritesCount(favoritesCount, 0);

list.addEventListener(
  'click',
  createCatalogClickHandler((selected) => renderFavoritesCount(favoritesCount, selected)),
);
