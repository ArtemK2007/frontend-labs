import { normalize } from './collection.js';
import type { NewAlbum } from './types/album.js';
import type { ValidationContext, Validator } from './types/validation.js';

export function validateTrimmedLength(min: number, max?: number): Validator {
  return (value: string): string => {
    const trimmed = value.trim();
    if (trimmed.length < min) {
      return `Введіть щонайменше ${min} символів (без пробілів на краях)`;
    }
    if (max !== undefined && trimmed.length > max) {
      return `Введіть не більше ${max} символів`;
    }
    return '';
  };
}

export function validateOptionalTrimmedLength(min: number, max?: number): Validator {
  return (value: string): string => {
    const trimmed = value.trim();
    if (trimmed === '') {
      return '';
    }
    if (trimmed.length < min) {
      return `Якщо заповнюєте поле, введіть щонайменше ${min} символів без пробілів`;
    }
    if (max !== undefined && trimmed.length > max) {
      return `Введіть не більше ${max} символів`;
    }
    return '';
  };
}

export function validateTitleUnique(value: string, context: ValidationContext): string {
  const needle = normalize(value);
  if (needle === '') {
    return '';
  }
  const duplicate = context.items.some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle,
  );
  return duplicate ? 'Альбом із такою назвою вже є в каталозі' : '';
}

export function validateYearNotInFuture(value: string, context: ValidationContext): string {
  if (value === '') {
    return '';
  }
  const year = Number(value);
  return year > context.currentYear
    ? `Рік випуску не може бути пізнішим за ${context.currentYear}`
    : '';
}

export function validateNotInFuture(value: string, context: ValidationContext): string {
  if (value === '') {
    return '';
  }
  return value > context.today ? 'Дата релізу не може бути в майбутньому' : '';
}

export function validateDateMatchesYear(value: string, context: ValidationContext): string {
  if (value === '' || context.releaseYear === undefined || context.releaseYear === '') {
    return '';
  }
  const dateYear = value.slice(0, 4);
  const expectedYear = context.releaseYear.trim();
  if (/^\d{4}$/.test(expectedYear) && dateYear !== expectedYear) {
    return `Рік у даті релізу має збігатися з роком випуску (${expectedYear})`;
  }
  return '';
}

export function validateDurationSeconds(value: string): string {
  const text = value.trim();
  if (text === '') {
    return '';
  }
  const match = text.match(/^(\d+):(\d{2})$/);
  if (match === null) {
    return 'Вкажіть тривалість у форматі хв:сс, наприклад 43:33';
  }
  const seconds = Number(match[2]);
  return seconds > 59 ? 'Кількість секунд не може перевищувати 59' : '';
}

type AdminRuleField = keyof NewAlbum | 'releaseYear';

export const ADMIN_RULES = {
  title: [validateTrimmedLength(2, 100), validateTitleUnique],
  artist: [validateTrimmedLength(2, 80)],
  releaseYear: [validateYearNotInFuture],
  totalDuration: [validateDurationSeconds],
  releaseDate: [validateNotInFuture, validateDateMatchesYear],
  description: [validateOptionalTrimmedLength(10, 500)],
} satisfies Partial<Record<AdminRuleField, readonly Validator[]>>;

export const REVIEW_RULES: Record<string, readonly Validator[]> = {
  reviewerName: [validateTrimmedLength(2, 60)],
  comment: [validateOptionalTrimmedLength(10, 500)],
};
