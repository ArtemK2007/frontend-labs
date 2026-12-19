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

const PROJECT_NAME = 'Каталог музичних альбомів';

function el(tag, { className, text, attrs = {} } = {}, ...children) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  for (const [name, value] of Object.entries(attrs)) {
    element.setAttribute(name, value);
  }
  element.append(...children);
  return element;
}

export function findAlbum(items, id) {
  if (id === null || id.trim() === '') {
    return null;
  }
  return items.find((item) => item.id === id) ?? null;
}

function createCover(item) {
  const source = el('source', {
    attrs: { type: 'image/webp', srcset: `./assets/img/${item.image}-800w.webp` },
  });
  const image = el('img', {
    className: 'album-cover__img',
    attrs: {
      src: `./assets/img/${item.image}-800w.jpg`,
      alt: item.imageAlt,
      width: '400',
      height: '400',
      fetchpriority: 'high',
    },
  });
  const caption = el('figcaption', {
    text: `${item.artist} - ${item.title} (${formatYear(item.releaseDate)})`,
  });
  return el('figure', { className: 'album-cover' }, el('picture', {}, source, image), caption);
}

function createSpecsRow(label, valueNode) {
  return el('div', { className: 'specs-list__row' }, el('dt', { text: label }), el('dd', {}, valueNode));
}

function createSpecs(item) {
  const totalSeconds = item.tracks.reduce((sum, track) => sum + track.durationSeconds, 0);

  const totalNode =
    item.tracks.length > 0
      ? el('time', { text: formatTotalDuration(totalSeconds), attrs: { datetime: formatDurationIso(totalSeconds) } })
      : document.createTextNode('Невідомо');

  const rows = [
    createSpecsRow('Виконавець', document.createTextNode(item.artist)),
    createSpecsRow('Жанр (категорія)', document.createTextNode(item.genreLabel)),
    createSpecsRow(
      'Дата виходу',
      el('time', { text: formatDate(item.releaseDate), attrs: { datetime: item.releaseDate } }),
    ),
    createSpecsRow(
      'Кількість треків',
      el('data', {
        text: `${item.trackCount} ${pluralize(item.trackCount, TRACK_FORMS)}`,
        attrs: { value: String(item.trackCount) },
      }),
    ),
    createSpecsRow('Загальна тривалість', totalNode),
    createSpecsRow(
      'Орієнтовна ціна платівки',
      el('data', { text: formatPrice(item.price), attrs: { value: String(item.price) } }),
    ),
    createSpecsRow('Лейбл', document.createTextNode(item.label ?? 'Незалежний реліз')),
    createSpecsRow('Наявність', document.createTextNode(item.inStock ? 'Є в наявності' : 'Немає в наявності')),
  ];

  return el(
    'section',
    { className: 'album-specs', attrs: { id: 'specs' } },
    el('h2', { text: 'Характеристики релізу' }),
    el('dl', { className: 'specs-list' }, ...rows),
  );
}

function createTrackRow(track) {
  const seconds = track.durationSeconds;
  return el(
    'tr',
    {},
    el('th', { className: 'data-table__num', text: String(track.number), attrs: { scope: 'row' } }),
    el('td', { text: track.title }),
    el(
      'td',
      { className: 'data-table__duration' },
      el('time', { text: formatDuration(seconds), attrs: { datetime: formatDurationIso(seconds) } }),
    ),
  );
}

function createTracklist(item) {
  const section = el('section', {
    className: 'tracklist-section',
    attrs: { id: 'tracklist' },
  });
  section.append(el('h2', { text: 'Трекліст альбому' }));

  if (item.tracks.length === 0) {
    section.append(el('p', { className: 'u-muted', text: 'Трекліст для цього видання ще не опубліковано.' }));
    return section;
  }

  const head = el(
    'thead',
    {},
    el(
      'tr',
      {},
      el('th', { className: 'data-table__num', text: 'Номер', attrs: { scope: 'col' } }),
      el('th', { text: 'Назва композиції', attrs: { scope: 'col' } }),
      el('th', { className: 'data-table__duration', text: 'Тривалість', attrs: { scope: 'col' } }),
    ),
  );
  const table = el(
    'table',
    { className: 'data-table' },
    el('caption', { className: 'data-table__caption', text: `Список композицій видання «${item.title}»` }),
    head,
    el('tbody', {}, ...item.tracks.map(createTrackRow)),
  );
  section.append(el('div', { className: 'table-wrap' }, table));
  return section;
}

export function renderDetails(item, root) {
  const hero = el('div', { className: 'album-hero' }, createCover(item), createSpecs(item));
  const description = el(
    'section',
    { className: 'prose', attrs: { id: 'description' } },
    el('h2', { text: 'Опис альбому' }),
    el('p', { text: item.description }),
  );
  root.replaceChildren(hero, description, createTracklist(item));
}

export function renderNotFound(root, catalogHref) {
  root.replaceChildren(
    el(
      'section',
      { className: 'not-found' },
      el('h2', { text: 'Позицію не знайдено' }),
      el('p', { text: 'Альбому з такою адресою немає в каталозі. Можливо, посилання застаріло або містить помилку.' }),
      el('a', { text: 'Повернутися до каталогу', attrs: { href: catalogHref } }),
    ),
  );
}

export function applyFoundMeta(item, parts) {
  document.title = `${item.title} - ${PROJECT_NAME}`;
  parts.heading.textContent = item.title;
  parts.crumbGenre.hidden = false;
  parts.crumbGenreLink.textContent = item.genreLabel;
  parts.crumbCurrent.textContent = item.title;
  parts.reviewId.value = item.id;
  parts.foundOnly.forEach((element) => {
    element.hidden = false;
  });
}

export function applyNotFoundMeta(parts) {
  document.title = `Позицію не знайдено - ${PROJECT_NAME}`;
  parts.heading.textContent = 'Позицію не знайдено';
  parts.crumbGenre.hidden = true;
  parts.crumbCurrent.textContent = 'Не знайдено';
  parts.foundOnly.forEach((element) => {
    element.hidden = true;
  });
}
