export function setPending(form, statusEl, pending, message = '') {
    for (const element of form.querySelectorAll('button')) {
        if (element instanceof HTMLButtonElement) {
            element.disabled = pending;
        }
    }
    if (pending) {
        form.setAttribute('aria-busy', 'true');
    }
    else {
        form.removeAttribute('aria-busy');
    }
    statusEl.textContent = message;
    statusEl.hidden = message === '';
}
//# sourceMappingURL=form-state.js.map