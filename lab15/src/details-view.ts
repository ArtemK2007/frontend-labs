import type { DetailsData } from './details-loader.js';
import {
  type DetailsPageParts,
  applyErrorMeta,
  applyFoundMeta,
  applyNotFoundMeta,
  renderDetails,
  renderNotFound,
  renderRelatedAlbums,
  renderReviews,
} from './details.js';
import { initFeedbackForm } from './feedback.js';
import type { LoadState } from './load-state.js';

export interface DetailsView {
  parts: DetailsPageParts;
  root: HTMLElement;
  status: HTMLElement;
  errorBox: HTMLElement;
  errorMessage: HTMLElement;
  retryButton: HTMLButtonElement;
  reviewsRoot: HTMLElement;
  relatedList: HTMLUListElement;
  relatedEmpty: HTMLElement;
  cardTemplate: HTMLTemplateElement;
  catalogHref: string;
}

function createSkeletonLine(modifier: string): HTMLSpanElement {
  const line = document.createElement('span');
  line.className = `skeleton-line skeleton-line--${modifier}`;
  return line;
}

function createDetailsSkeleton(): HTMLElement {
  const container = document.createElement('div');
  container.className = 'album-hero details-skeleton';
  container.setAttribute('aria-hidden', 'true');

  const cover = document.createElement('span');
  cover.className = 'skeleton-media';

  const specs = document.createElement('div');
  specs.className = 'details-skeleton__specs';
  specs.append(
    createSkeletonLine('title'),
    createSkeletonLine('meta'),
    createSkeletonLine('meta'),
    createSkeletonLine('short'),
    createSkeletonLine('meta'),
    createSkeletonLine('footer'),
  );

  container.append(cover, specs);
  return container;
}

export function renderDetailsState(view: DetailsView, state: LoadState<DetailsData>): void {
  switch (state.status) {
    case 'loading': {
      for (const element of view.parts.foundOnly) {
        element.hidden = true;
      }
      view.status.hidden = false;
      view.status.textContent = 'Завантаження…';
      view.errorBox.hidden = true;
      view.root.hidden = false;
      view.root.setAttribute('aria-busy', 'true');
      view.root.replaceChildren(createDetailsSkeleton());
      return;
    }

    case 'success': {
      view.root.removeAttribute('aria-busy');
      view.root.hidden = false;
      view.status.hidden = true;
      view.status.textContent = '';
      view.errorBox.hidden = true;

      applyFoundMeta(state.data.album, view.parts);
      renderDetails(state.data.album, view.root);
      renderReviews(state.data.reviews, view.reviewsRoot);
      renderRelatedAlbums(
        state.data.related,
        view.relatedList,
        view.relatedEmpty,
        view.cardTemplate,
      );
      initFeedbackForm(state.data.album);
      return;
    }

    case 'empty': {
      view.root.removeAttribute('aria-busy');
      view.root.hidden = false;
      view.status.hidden = true;
      view.status.textContent = '';
      view.errorBox.hidden = true;
      applyNotFoundMeta(view.parts);
      renderNotFound(view.root, view.catalogHref);
      return;
    }

    case 'error': {
      view.root.removeAttribute('aria-busy');

      if (!state.canRetry && state.message === 'Позицію не знайдено') {
        view.status.hidden = true;
        view.status.textContent = '';
        view.errorBox.hidden = true;
        view.root.hidden = false;
        applyNotFoundMeta(view.parts);
        renderNotFound(view.root, view.catalogHref);
        return;
      }

      view.root.replaceChildren();
      view.root.hidden = true;
      view.status.hidden = true;
      view.status.textContent = '';
      view.errorBox.hidden = false;
      view.errorMessage.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      applyErrorMeta(view.parts);
      return;
    }

    default: {
      const unreachable: never = state;
      return unreachable;
    }
  }
}
