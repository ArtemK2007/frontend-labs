import { handleCatalogClick, renderFavoritesCount } from './actions.js';
import { type CatalogView, loadCatalog } from './catalog.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import {
  DEFAULT_STATE,
  applyStateToForm,
  readFilterState,
  readStateFromUrl,
  syncStateToUrl,
} from './filters.js';
import { createLatestRequest } from './latest-request.js';
import type { StatsElements } from './stats.js';

const form = requireElement('#filter-form', HTMLFormElement);
const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const status = requireElement('#catalog-status', HTMLElement);
const emptyBox = requireElement('#catalog-empty', HTMLElement);
const emptyMessage = requireElement('#catalog-empty-message', HTMLElement);
const resetButton = requireElement('#catalog-reset-btn', HTMLButtonElement);
const errorBox = requireElement('#catalog-error', HTMLElement);
const errorMessage = requireElement('#catalog-error-message', HTMLElement);
const retryButton = requireElement('#catalog-retry-btn', HTMLButtonElement);
const favoritesCount = requireElement('#favorites-count', HTMLElement);

const statsElements: StatsElements = {
  count: requireElement('#stats-count', HTMLElement),
  averageTracks: requireElement('#stats-avg-tracks', HTMLElement),
  tracksRange: requireElement('#stats-tracks-range', HTMLElement),
  oldest: requireElement('#stats-oldest', HTMLElement),
  newest: requireElement('#stats-newest', HTMLElement),
  inStock: requireElement('#stats-in-stock', HTMLElement),
  genres: requireElement('#stats-genres', HTMLElement),
};

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);
const nextSignal = createLatestRequest();

const view: CatalogView = {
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
};

let state = readStateFromUrl();
applyStateToForm(form, state);

function updatePage(): void {
  syncStateToUrl(state);
  void loadCatalog(service, view, state, nextSignal());
}

const handleSearchInput = debounce(() => {
  state = readFilterState(new FormData(form));
  updatePage();
}, 250);

form.addEventListener('input', (event: Event) => {
  if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
    handleSearchInput();
  }
});

form.addEventListener('change', (event: Event) => {
  if (
    (event.target instanceof HTMLInputElement && event.target.name === 'genre') ||
    (event.target instanceof HTMLSelectElement && event.target.name === 'sort')
  ) {
    state = readFilterState(new FormData(form));
    updatePage();
  }
});

form.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  state = readFilterState(new FormData(form));
  updatePage();
});

form.addEventListener('reset', () => {
  state = { ...DEFAULT_STATE };
  updatePage();
});

resetButton.addEventListener('click', () => {
  form.reset();
});

retryButton.addEventListener('click', () => {
  void loadCatalog(service, view, state, nextSignal());
});

list.addEventListener('click', (event: MouseEvent) => {
  handleCatalogClick(event, list, (selected) => {
    renderFavoritesCount(favoritesCount, selected);
  });
});

updatePage();
