import { requireElement } from './dom.js';
import { buildDetailsUrl, formatYear } from './format.js';
import { createHighlightedText } from './highlight.js';
export function createCard(item, template, highlightQuery = '') {
    const fragment = document.importNode(template.content, true);
    const listItem = requireElement('.catalog-list__item', HTMLLIElement, fragment);
    const card = requireElement('.card', HTMLElement, listItem);
    const detailsUrl = buildDetailsUrl(item.id, document.baseURI);
    const descriptionId = `description-${item.id}`;
    listItem.dataset.id = item.id;
    card.dataset.id = item.id;
    card.dataset.inStock = String(item.inStock);
    const titleHeading = requireElement('.card__title', HTMLHeadingElement, card);
    const titleLink = requireElement('.card__title-link', HTMLAnchorElement, titleHeading);
    titleLink.replaceChildren(...createHighlightedText(item.title, highlightQuery));
    titleLink.href = detailsUrl;
    const image = requireElement('.card__image', HTMLImageElement, card);
    image.src = `./assets/img/${item.image}-800w.jpg`;
    image.srcset = `./assets/img/${item.image}-400w.jpg 400w, ./assets/img/${item.image}-800w.jpg 800w`;
    image.alt = item.imageAlt;
    image.title = `${item.artist} - ${item.title}`;
    const artist = requireElement('.card__artist', HTMLElement, card);
    artist.textContent = item.artist;
    const badge = requireElement('.card__badge', HTMLElement, card);
    badge.textContent = item.genreLabel;
    badge.dataset.genre = item.genre;
    const status = requireElement('.card__status', HTMLElement, card);
    status.hidden = item.inStock;
    const year = requireElement('.card__year', HTMLTimeElement, card);
    year.dateTime = item.releaseDate;
    year.textContent = formatYear(item.releaseDate);
    const tracks = requireElement('.card__tracks', HTMLDataElement, card);
    tracks.value = String(item.trackCount);
    tracks.textContent = String(item.trackCount);
    const description = requireElement('.card__description', HTMLParagraphElement, card);
    description.id = descriptionId;
    description.textContent = item.description;
    const toggleButton = requireElement('.card__toggle', HTMLButtonElement, card);
    toggleButton.setAttribute('aria-controls', descriptionId);
    requireElement('[data-action="play-preview"]', HTMLButtonElement, card);
    requireElement('[data-action="favorite"]', HTMLButtonElement, card);
    const detailsLink = requireElement('.card__link', HTMLAnchorElement, card);
    detailsLink.href = detailsUrl;
    const editLink = card.querySelector('.card__edit-link');
    if (editLink instanceof HTMLAnchorElement) {
        editLink.href = `./admin-edit.html?id=${encodeURIComponent(item.id)}`;
    }
    return listItem;
}
//# sourceMappingURL=card.js.map