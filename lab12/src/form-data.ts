import { genreLabel } from './format.js';
import { isFormField } from './form-fields.js';
import { parseOptionalNumber, readText } from './form-values.js';
import { isGenre } from './guards.js';
import type { Album, NewAlbum } from './types/album.js';

export type ParseResult =
  | { ok: true; item: NewAlbum }
  | { ok: false; field: keyof NewAlbum };

export function normalizeSpaces(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function formDataToItem(data: FormData): ParseResult {
  const title = normalizeSpaces(readText(data, 'title'));
  if (title === '') {
    return { ok: false, field: 'title' };
  }

  const rawCode = normalizeSpaces(readText(data, 'catalogCode')).toUpperCase();

  const artist = normalizeSpaces(readText(data, 'artist'));
  if (artist === '') {
    return { ok: false, field: 'artist' };
  }

  const rawGenre = readText(data, 'genre').trim();
  if (!isGenre(rawGenre)) {
    return { ok: false, field: 'genre' };
  }

  const parsedTracks = parseOptionalNumber(readText(data, 'trackCount'));
  if (parsedTracks === null || !Number.isInteger(parsedTracks) || parsedTracks < 1) {
    return { ok: false, field: 'trackCount' };
  }

  const releaseDate = readText(data, 'releaseDate').trim();
  if (releaseDate === '') {
    return { ok: false, field: 'releaseDate' };
  }

  const rawPrice = readText(data, 'price');
  const price = parseOptionalNumber(rawPrice);
  if (rawPrice.trim() !== '' && (price === null || price <= 0)) {
    return { ok: false, field: 'price' };
  }

  const rawDuration = normalizeSpaces(readText(data, 'totalDuration'));
  const rawLabel = normalizeSpaces(readText(data, 'label'));
  const label = rawLabel === '' ? null : rawLabel;
  const inStock = data.has('inStock') || data.has('inFavorites');
  const description = normalizeSpaces(readText(data, 'description'));
  const rawImage = normalizeSpaces(readText(data, 'image'));
  const image = rawImage !== '' ? rawImage : 'night-visions';
  const rawImageAlt = normalizeSpaces(readText(data, 'imageAlt'));
  const imageAlt =
    rawImageAlt !== ''
      ? rawImageAlt
      : `Обкладинка альбому ${title} виконавця ${artist}`;

  const item: NewAlbum = {
    ...(rawCode !== '' ? { catalogCode: rawCode } : {}),
    title,
    artist,
    genre: rawGenre,
    genreLabel: genreLabel(rawGenre),
    releaseDate,
    trackCount: parsedTracks,
    ...(rawDuration !== '' ? { totalDuration: rawDuration } : {}),
    price,
    label,
    inStock,
    description,
    image,
    imageAlt,
    tracks: [],
  };

  return { ok: true, item };
}

function setFieldValue(form: HTMLFormElement, name: string, value: string): void {
  const control = form.elements.namedItem(name);
  if (control === null) {
    return;
  }
  if (control instanceof RadioNodeList) {
    control.value = value;
    return;
  }
  if (isFormField(control)) {
    control.value = value;
  }
}

function setCheckboxValue(form: HTMLFormElement, name: string, checked: boolean): void {
  const control = form.elements.namedItem(name);
  if (control instanceof HTMLInputElement && control.type === 'checkbox') {
    control.checked = checked;
  }
}

export function fillForm(form: HTMLFormElement, item: Album): void {
  setFieldValue(form, 'id', item.id);
  setFieldValue(form, 'title', item.title);
  setFieldValue(form, 'catalogCode', item.catalogCode ?? 'AL-001');
  setFieldValue(form, 'artist', item.artist);
  setFieldValue(form, 'genre', item.genre);
  setFieldValue(form, 'releaseYear', item.releaseDate !== '' ? item.releaseDate.slice(0, 4) : '');
  setFieldValue(form, 'trackCount', String(item.trackCount));
  setFieldValue(form, 'totalDuration', item.totalDuration ?? '43:33');
  setFieldValue(form, 'releaseDate', item.releaseDate);
  setFieldValue(form, 'price', item.price === null ? '' : String(item.price));
  setFieldValue(form, 'description', item.description);
  setCheckboxValue(form, 'inFavorites', item.inStock);
}
