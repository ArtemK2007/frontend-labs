import type { Genre } from './types/album.js';

const LOCALE = 'uk-UA';

const priceFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'UAH',
  maximumFractionDigits: 0,
});
const dateFormatter = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long', timeZone: 'UTC' });
const yearFormatter = new Intl.DateTimeFormat(LOCALE, { year: 'numeric', timeZone: 'UTC' });
const pluralRules = new Intl.PluralRules(LOCALE);

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

export const ALBUM_FORMS: PluralForms = {
  one: 'альбом',
  few: 'альбоми',
  many: 'альбомів',
  other: 'альбому',
};

export const TRACK_FORMS: PluralForms = {
  one: 'трек',
  few: 'треки',
  many: 'треків',
  other: 'треку',
};

export function formatPrice(value: number): string {
  return priceFormatter.format(value);
}

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

export function formatYear(isoDate: string): string {
  return yearFormatter.format(new Date(isoDate));
}

export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
    case 'few':
    case 'many':
      return forms[rule];
    default:
      return forms.other;
  }
}

export function buildDetailsUrl(id: string, base: string): string {
  const url = new URL('details.html', base);
  url.searchParams.set('id', id);
  return url.href;
}

export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${String(minutes).padStart(2, '0')}:${seconds}`;
}

export function formatDurationIso(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const hoursPart = hours > 0 ? `${hours}H` : '';
  const minutesPart = minutes > 0 ? `${minutes}M` : '';
  const secondsPart = seconds > 0 || (hours === 0 && minutes === 0) ? `${seconds}S` : '';
  return `PT${hoursPart}${minutesPart}${secondsPart}`;
}

export function formatTotalDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} хв ${seconds} с`;
}

export function genreLabel(genre: Genre): string {
  switch (genre) {
    case 'alt-rock':
      return 'Альтернативний рок';
    case 'pop-rock':
      return 'Поп-рок';
    case 'hip-hop':
      return 'Хіп-хоп / Реп';
    case 'electronic':
      return 'Електронна музика';
    case 'jazz':
      return 'Джаз';
    default: {
      const exhaustiveCheck: never = genre;
      return exhaustiveCheck;
    }
  }
}
