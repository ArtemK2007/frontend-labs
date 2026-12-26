import { ALBUM_FORMS, pluralize } from './format.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description', 'play-preview'] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((item) => item === value);
}

let previewAudio: HTMLAudioElement | null = null;

function playPreviewAudio(): void {
  if (typeof Audio !== 'function') {
    return;
  }
  if (previewAudio === null) {
    previewAudio = new Audio('./assets/media/sample.mp3');
    previewAudio.loop = true;
  }
  previewAudio.currentTime = 0;
  void previewAudio.play().catch(() => {});
}

export function stopPreviewAudio(): void {
  if (previewAudio !== null) {
    previewAudio.pause();
    previewAudio.currentTime = 0;
  }
}

export function countFavorites(list: ParentNode): number {
  return list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
}

export function renderFavoritesCount(output: HTMLElement, count: number): void {
  output.textContent = `У вибраному ${count} ${pluralize(count, ALBUM_FORMS)}`;
}

function toggleFavorite(button: HTMLButtonElement): void {
  const pressed = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!pressed));
  button.textContent = pressed ? 'У вибране' : 'У вибраному';
}

function toggleDescription(button: HTMLButtonElement, card: HTMLElement): void {
  const controlsId = button.getAttribute('aria-controls');
  const description =
    controlsId !== null
      ? card.querySelector(`#${CSS.escape(controlsId)}`)
      : card.querySelector('.card__description');
  if (!(description instanceof HTMLElement)) {
    return;
  }
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
  description.hidden = expanded;
}

function resetPreviewButton(button: HTMLButtonElement): void {
  button.setAttribute('aria-pressed', 'false');
  button.textContent = 'Прослухати уривок';
  const ownerCard = button.closest('.card');
  if (ownerCard instanceof HTMLElement) {
    delete ownerCard.dataset.playing;
  }
}

function togglePreview(button: HTMLButtonElement, card: HTMLElement, list: HTMLElement): void {
  const isPlaying = button.getAttribute('aria-pressed') === 'true';

  for (const active of list.querySelectorAll('[data-action="play-preview"][aria-pressed="true"]')) {
    if (active instanceof HTMLButtonElement && active !== button) {
      resetPreviewButton(active);
    }
  }

  if (isPlaying) {
    resetPreviewButton(button);
    stopPreviewAudio();
    return;
  }

  button.setAttribute('aria-pressed', 'true');
  button.textContent = 'Зупинити уривок';
  card.dataset.playing = 'true';
  playPreviewAudio();
}

export function handleCatalogClick(
  event: MouseEvent,
  list: HTMLElement,
  onFavoritesChange?: (count: number) => void,
): void {
  if (!(event.target instanceof Element)) {
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
    return;
  }
  const action = button.dataset.action;
  if (!isCardAction(action)) {
    return;
  }
  const card = button.closest('.card');
  if (!(card instanceof HTMLElement)) {
    return;
  }

  switch (action) {
    case 'favorite': {
      toggleFavorite(button);
      if (onFavoritesChange !== undefined) {
        onFavoritesChange(countFavorites(list));
      }
      return;
    }
    case 'toggle-description': {
      toggleDescription(button, card);
      return;
    }
    case 'play-preview': {
      togglePreview(button, card, list);
      return;
    }
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}
