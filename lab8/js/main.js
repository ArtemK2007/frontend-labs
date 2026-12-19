import { albums } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { ALBUM_FORMS, pluralize } from './format.js';

const list = requireElement('#catalog-list');
const template = requireElement('#card-template');
const status = requireElement('#catalog-status');

const count = renderCatalog(albums, list, template);
status.textContent = `Показано ${count} ${pluralize(count, ALBUM_FORMS)}`;
