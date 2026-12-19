import { buildDetailsUrl, formatYear } from './format.js';
import { createHighlightedText } from './highlight.js';
export function createCard(item, template, query = '') {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.card');
    const detailsUrl = buildDetailsUrl(item.id, document.baseURI);
    const descriptionId = `description-${item.id}`;
    card.dataset.id = item.id;
    card.dataset.inStock = String(item.inStock);
    const titleLink = card.querySelector('.card__title-link');
    titleLink.replaceChildren(...createHighlightedText(item.title, query));
    titleLink.href = detailsUrl;
    const image = card.querySelector('.card__image');
    image.src = `./assets/img/${item.image}-800w.jpg`;
    image.srcset = `./assets/img/${item.image}-400w.jpg 400w, ./assets/img/${item.image}-800w.jpg 800w`;
    image.alt = item.imageAlt;
    image.title = `${item.artist} - ${item.title}`;
    card.querySelector('.card__artist').textContent = item.artist;
    const badge = card.querySelector('.card__badge');
    badge.textContent = item.genreLabel;
    badge.dataset.genre = item.genre;
    card.querySelector('.card__status').hidden = item.inStock;
    const year = card.querySelector('.card__year');
    year.dateTime = item.releaseDate;
    year.textContent = formatYear(item.releaseDate);
    const tracks = card.querySelector('.card__tracks');
    tracks.value = String(item.trackCount);
    tracks.textContent = String(item.trackCount);
    const description = card.querySelector('.card__description');
    description.id = descriptionId;
    description.textContent = item.description;
    card.querySelector('.card__toggle').setAttribute('aria-controls', descriptionId);
    card.querySelector('.card__link').href = detailsUrl;
    return card;
}
//# sourceMappingURL=card.js.map