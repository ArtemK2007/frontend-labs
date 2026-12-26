import { createCard } from './card.js';
import type { LookupResult } from './collection.js';
import {
  TRACK_FORMS,
  formatDate,
  formatDuration,
  formatDurationIso,
  formatPrice,
  formatTotalDuration,
  formatYear,
  pluralize,
} from './format.js';
import type { Album, Track } from './types/album.js';
import type { Review } from './types/review.js';

const PROJECT_NAME = 'Каталог музичних альбомів';

export interface DetailsPageParts {
  heading: HTMLHeadingElement;
  crumbGenre: HTMLElement;
  crumbGenreLink: HTMLAnchorElement;
  crumbCurrent: HTMLElement;
  reviewId: HTMLInputElement;
  editLink?: HTMLAnchorElement;
  foundOnly: readonly HTMLElement[];
}

interface ElementOptions {
  className?: string;
  text?: string;
  attrs?: Readonly<Record<string, string>>;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (options.className !== undefined && options.className !== '') {
    element.className = options.className;
  }
  if (options.text !== undefined) {
    element.textContent = options.text;
  }
  if (options.attrs !== undefined) {
    for (const [name, value] of Object.entries(options.attrs)) {
      element.setAttribute(name, value);
    }
  }
  element.append(...children);
  return element;
}

function createTimeNode(text: string, dateTime: string): HTMLTimeElement {
  const time = document.createElement('time');
  time.dateTime = dateTime;
  time.textContent = text;
  return time;
}

function createDataNode(text: string, value: string): HTMLDataElement {
  const data = document.createElement('data');
  data.value = value;
  data.textContent = text;
  return data;
}

export function readItemId(search: string): string | null {
  const raw = new URLSearchParams(search).get('id');
  if (raw === null) {
    return null;
  }
  const trimmed = raw.trim();
  return trimmed === '' ? null : trimmed;
}

function createCover(item: Album): HTMLElement {
  const source = document.createElement('source');
  source.type = 'image/webp';
  source.srcset = `./assets/img/${item.image}-800w.webp`;

  const image = document.createElement('img');
  image.className = 'album-cover__img';
  image.src = `./assets/img/${item.image}-800w.jpg`;
  image.alt = item.imageAlt;
  image.width = 400;
  image.height = 400;
  image.fetchPriority = 'high';

  const caption = el('figcaption', {
    text: `${item.artist} - ${item.title} (${formatYear(item.releaseDate)})`,
  });

  return el('figure', { className: 'album-cover' }, el('picture', {}, source, image), caption);
}

function createSpecsRow(label: string, valueNode: Node): HTMLDivElement {
  return el('div', { className: 'specs-list__row' }, el('dt', { text: label }), el('dd', {}, valueNode));
}

function createSpecs(item: Album): HTMLElement {
  const totalSeconds = item.tracks.reduce((sum, track) => sum + track.durationSeconds, 0);

  const totalNode: Node =
    item.tracks.length > 0
      ? createTimeNode(formatTotalDuration(totalSeconds), formatDurationIso(totalSeconds))
      : document.createTextNode('Невідомо');

  const priceNode: Node =
    item.price !== null
      ? createDataNode(formatPrice(item.price), String(item.price))
      : document.createTextNode('Ціну не вказано');

  const rows = [
    createSpecsRow('Виконавець', document.createTextNode(item.artist)),
    createSpecsRow('Жанр (категорія)', document.createTextNode(item.genreLabel)),
    createSpecsRow('Дата виходу', createTimeNode(formatDate(item.releaseDate), item.releaseDate)),
    createSpecsRow(
      'Кількість треків',
      createDataNode(
        `${item.trackCount} ${pluralize(item.trackCount, TRACK_FORMS)}`,
        String(item.trackCount),
      ),
    ),
    createSpecsRow('Загальна тривалість', totalNode),
    createSpecsRow('Орієнтовна ціна платівки', priceNode),
    createSpecsRow('Лейбл', document.createTextNode(item.label ?? 'Незалежний реліз')),
    createSpecsRow(
      'Наявність',
      document.createTextNode(item.inStock ? 'Є в наявності' : 'Немає в наявності'),
    ),
  ];

  const section = el(
    'section',
    { className: 'album-specs' },
    el('h2', { text: 'Характеристики релізу' }),
    el('dl', { className: 'specs-list' }, ...rows),
  );
  section.id = 'specs';
  return section;
}

function createTrackRow(track: Track): HTMLTableRowElement {
  const durationTime = createTimeNode(
    formatDuration(track.durationSeconds),
    formatDurationIso(track.durationSeconds),
  );
  const numberCell = el('th', { className: 'data-table__num', text: String(track.number) });
  numberCell.scope = 'row';

  return el(
    'tr',
    {},
    numberCell,
    el('td', { text: track.title }),
    el('td', { className: 'data-table__duration' }, durationTime),
  );
}

function createTracklist(item: Album): HTMLElement {
  const section = el('section', { className: 'tracklist-section' });
  section.id = 'tracklist';
  section.append(el('h2', { text: 'Трекліст альбому' }));

  if (item.tracks.length === 0) {
    section.append(
      el('p', { className: 'u-muted', text: 'Трекліст для цього видання ще не опубліковано.' }),
    );
    return section;
  }

  const numCol = el('th', { className: 'data-table__num', text: 'Номер' });
  numCol.scope = 'col';
  const titleCol = el('th', { text: 'Назва композиції' });
  titleCol.scope = 'col';
  const durationCol = el('th', { className: 'data-table__duration', text: 'Тривалість' });
  durationCol.scope = 'col';

  const head = el('thead', {}, el('tr', {}, numCol, titleCol, durationCol));
  const table = el(
    'table',
    { className: 'data-table' },
    el('caption', {
      className: 'data-table__caption',
      text: `Список композицій видання «${item.title}»`,
    }),
    head,
    el('tbody', {}, ...item.tracks.map(createTrackRow)),
  );
  section.append(el('div', { className: 'table-wrap' }, table));
  return section;
}

export function renderDetails(item: Album, root: HTMLElement): void {
  const hero = el('div', { className: 'album-hero' }, createCover(item), createSpecs(item));
  const description = el(
    'section',
    { className: 'prose' },
    el('h2', { text: 'Опис альбому' }),
    el('p', { text: item.description }),
  );
  description.id = 'description';
  root.replaceChildren(hero, description, createTracklist(item));
}

function createReviewCard(review: Review): HTMLLIElement {
  const header = el(
    'header',
    { className: 'review-card__header' },
    el('strong', { className: 'review-card__author', text: review.author }),
    el('span', { className: 'review-card__rating', text: `Оцінка: ${review.rating}/5` }),
    createTimeNode(formatDate(review.date), review.date),
  );

  const body = el('p', { className: 'review-card__text', text: review.text });
  return el('li', { className: 'review-card' }, el('article', {}, header, body));
}

export function renderReviews(reviews: readonly Review[] | null, root: HTMLElement): void {
  if (reviews === null) {
    root.replaceChildren(el('p', { className: 'u-muted', text: 'Відгуки тимчасово недоступні.' }));
    return;
  }

  if (reviews.length === 0) {
    root.replaceChildren(el('p', { className: 'u-muted', text: 'Відгуків поки немає.' }));
    return;
  }

  const list = el('ul', { className: 'reviews-list' }, ...reviews.map(createReviewCard));
  root.replaceChildren(list);
}

export function renderRelatedAlbums(
  items: readonly Album[],
  list: HTMLUListElement,
  emptyMessage: HTMLElement,
  template: HTMLTemplateElement,
): void {
  if (items.length === 0) {
    list.replaceChildren();
    list.hidden = true;
    emptyMessage.textContent = 'Інших альбомів цього виконавця в каталозі поки немає.';
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;
  emptyMessage.textContent = '';
  list.hidden = false;
  list.replaceChildren(...items.map((album) => createCard(album, template)));
}

export function renderNotFound(root: HTMLElement, catalogHref: string): void {
  const backLink = el('a', { text: 'Повернутися до каталогу' });
  backLink.href = catalogHref;

  root.replaceChildren(
    el(
      'section',
      { className: 'not-found' },
      el('h2', { text: 'Позицію не знайдено' }),
      el('p', {
        text: 'Альбому з такою адресою немає в каталозі. Можливо, посилання застаріло або містить помилку.',
      }),
      backLink,
    ),
  );
}

export function renderDetailsError(root: HTMLElement, message: string, catalogHref: string): void {
  const backLink = el('a', { text: 'Повернутися до каталогу' });
  backLink.href = catalogHref;

  root.replaceChildren(
    el(
      'section',
      { className: 'not-found catalog-error' },
      el('h2', { text: 'Помилка завантаження' }),
      el('p', { text: message }),
      backLink,
    ),
  );
}

export function applyFoundMeta(item: Album, parts: DetailsPageParts): void {
  document.title = `${item.title} - ${PROJECT_NAME}`;
  parts.heading.textContent = item.title;
  parts.crumbGenre.hidden = false;
  parts.crumbGenreLink.textContent = item.genreLabel;
  parts.crumbGenreLink.href = `./index.html?genre=${encodeURIComponent(item.genre)}#catalog`;
  parts.crumbCurrent.textContent = item.title;
  parts.reviewId.value = item.id;
  if (parts.editLink !== undefined) {
    parts.editLink.href = `./admin-edit.html?id=${encodeURIComponent(item.id)}`;
  }
  for (const element of parts.foundOnly) {
    element.hidden = false;
  }
}

export function applyNotFoundMeta(parts: DetailsPageParts): void {
  document.title = `Позицію не знайдено - ${PROJECT_NAME}`;
  parts.heading.textContent = 'Позицію не знайдено';
  parts.crumbGenre.hidden = true;
  parts.crumbCurrent.textContent = 'Не знайдено';
  for (const element of parts.foundOnly) {
    element.hidden = true;
  }
}

export function applyErrorMeta(parts: DetailsPageParts): void {
  document.title = `Помилка завантаження - ${PROJECT_NAME}`;
  parts.heading.textContent = 'Помилка завантаження';
  parts.crumbGenre.hidden = true;
  parts.crumbCurrent.textContent = 'Помилка';
  for (const element of parts.foundOnly) {
    element.hidden = true;
  }
}

export function renderDetailsPage(
  result: LookupResult,
  root: HTMLElement,
  parts: DetailsPageParts,
  catalogHref = './index.html',
): void {
  switch (result.status) {
    case 'found': {
      applyFoundMeta(result.item, parts);
      renderDetails(result.item, root);
      return;
    }
    case 'not-found': {
      applyNotFoundMeta(parts);
      renderNotFound(root, catalogHref);
      return;
    }
    default: {
      const unreachable: never = result;
      return unreachable;
    }
  }
}
