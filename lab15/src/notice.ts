export const NOTICES = {
  created: 'Альбом успішно додано.',
  updated: 'Зміни збережено.',
  deleted: 'Альбом видалено.',
} as const;

export type Notice = keyof typeof NOTICES;

function isNotice(value: string): value is Notice {
  return value === 'created' || value === 'updated' || value === 'deleted';
}

export function readNotice(params: URLSearchParams): Notice | null {
  const raw = params.get('notice');
  if (raw === null) {
    return null;
  }
  return isNotice(raw) ? raw : null;
}

export function consumeNotice(url: URL, statusEl: HTMLElement): void {
  const notice = readNotice(url.searchParams);
  if (notice === null) {
    return;
  }

  statusEl.textContent = NOTICES[notice];
  statusEl.hidden = false;

  const cleaned = new URL(url.href);
  cleaned.searchParams.delete('notice');
  window.history.replaceState(null, '', cleaned.href);
}
