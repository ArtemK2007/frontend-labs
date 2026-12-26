export function setPending(
  form: HTMLFormElement,
  statusEl: HTMLElement,
  pending: boolean,
  message = '',
): void {
  for (const element of form.querySelectorAll('button')) {
    if (element instanceof HTMLButtonElement) {
      element.disabled = pending;
    }
  }

  if (pending) {
    form.setAttribute('aria-busy', 'true');
  } else {
    form.removeAttribute('aria-busy');
  }

  statusEl.textContent = message;
  statusEl.hidden = message === '';
}
