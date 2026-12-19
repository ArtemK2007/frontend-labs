import { getNativeMessage } from './messages.js';
function getErrorElement(form, field) {
    if (field.id) {
        return form.querySelector(`#${CSS.escape(field.id)}-error`);
    }
    return null;
}
function getFieldLabel(form, field) {
    if (field.id) {
        const label = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (label) {
            return label.textContent.trim();
        }
    }
    return field.name;
}
export function validateField(field, rules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const message = rule(field.value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
export function showFieldError(form, field, message) {
    const errorEl = getErrorElement(form, field);
    if (errorEl) {
        errorEl.textContent = message;
    }
    field.setAttribute('aria-invalid', 'true');
}
export function clearFieldError(form, field) {
    const errorEl = getErrorElement(form, field);
    if (errorEl) {
        errorEl.textContent = '';
    }
    field.removeAttribute('aria-invalid');
}
function hasShownError(form, field) {
    if (field.getAttribute('aria-invalid') === 'true') {
        return true;
    }
    const errorEl = getErrorElement(form, field);
    return errorEl !== null && errorEl.textContent !== '';
}
export function validateRadioGroup(form, group) {
    const radios = [...form.querySelectorAll(`input[type="radio"][name="${CSS.escape(group.name)}"]`)];
    const checked = radios.some((r) => r.checked);
    const errorEl = form.querySelector(`[data-error-for="${CSS.escape(group.name)}"]`);
    if (checked) {
        if (errorEl)
            errorEl.textContent = '';
        radios.forEach((r) => r.removeAttribute('aria-invalid'));
        return '';
    }
    if (errorEl)
        errorEl.textContent = group.message;
    radios.forEach((r) => r.setAttribute('aria-invalid', 'true'));
    return group.message;
}
export function renderErrorSummary(summaryEl, errors) {
    if (!summaryEl) {
        return;
    }
    if (errors.length === 0) {
        summaryEl.hidden = true;
        summaryEl.replaceChildren();
        return;
    }
    const title = document.createElement('p');
    title.className = 'error-summary__title';
    title.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.className = 'error-summary__list';
    for (const err of errors) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${err.id}`;
        link.textContent = `${err.label}: ${err.message}`;
        li.append(link);
        list.append(li);
    }
    summaryEl.replaceChildren(title, list);
    summaryEl.hidden = false;
    summaryEl.focus();
}
export function clearAllErrors(form, summaryEl) {
    for (const field of form.elements) {
        if (!field.name || field.type === 'hidden')
            continue;
        field.setCustomValidity('');
        clearFieldError(form, field);
    }
    for (const el of form.querySelectorAll('[data-error-for]')) {
        el.textContent = '';
    }
    renderErrorSummary(summaryEl, []);
}
export function setupFormValidation(form, { rules = {}, getContext = () => ({}), summaryEl = null, radioGroups = [], dependents = {}, onSuccess, onReset }) {
    form.noValidate = true;
    const checkSingle = (field) => {
        const message = validateField(field, rules, getContext(form));
        if (message !== '') {
            showFieldError(form, field, message);
        }
        else {
            clearFieldError(form, field);
        }
        return message;
    };
    const recheckDependents = (fieldName) => {
        for (const depName of dependents[fieldName] ?? []) {
            const depField = form.elements.namedItem(depName);
            if (depField && hasShownError(form, depField)) {
                checkSingle(depField);
            }
        }
    };
    form.addEventListener('focusout', (event) => {
        const field = event.target;
        if (!field.name || field.type === 'hidden' || field.type === 'radio' || field.tagName === 'BUTTON') {
            return;
        }
        checkSingle(field);
        recheckDependents(field.name);
    });
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (!field.name || field.type === 'hidden' || field.type === 'radio' || field.type === 'checkbox') {
            return;
        }
        if (hasShownError(form, field)) {
            checkSingle(field);
        }
        recheckDependents(field.name);
    });
    form.addEventListener('change', (event) => {
        const field = event.target;
        if (!field.name || field.type === 'hidden') {
            return;
        }
        if (field.type === 'radio') {
            const group = radioGroups.find((g) => g.name === field.name);
            if (group)
                validateRadioGroup(form, group);
            return;
        }
        if (field.type === 'checkbox' || field.tagName === 'SELECT' || field.type === 'date' || field.type === 'file') {
            checkSingle(field);
            recheckDependents(field.name);
        }
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = [];
        const seenGroups = new Set();
        for (const field of form.elements) {
            if (!field.name || field.type === 'hidden' || field.tagName === 'BUTTON') {
                continue;
            }
            if (field.type === 'radio') {
                if (seenGroups.has(field.name))
                    continue;
                seenGroups.add(field.name);
                const group = radioGroups.find((g) => g.name === field.name);
                if (group) {
                    const msg = validateRadioGroup(form, group);
                    if (msg !== '') {
                        errors.push({ id: field.id || group.fieldsetId || field.name, label: group.label, message: msg });
                    }
                }
                continue;
            }
            const msg = checkSingle(field);
            if (msg !== '') {
                errors.push({ id: field.id || field.name, label: getFieldLabel(form, field), message: msg });
            }
        }
        renderErrorSummary(summaryEl, errors);
        if (errors.length === 0 && typeof onSuccess === 'function') {
            onSuccess(form);
        }
    });
    form.addEventListener('reset', (event) => {
        if (typeof onReset === 'function') {
            onReset(event);
        }
        clearAllErrors(form, summaryEl);
    });
}
//# sourceMappingURL=form-validation.js.map