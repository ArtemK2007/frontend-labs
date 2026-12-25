import { getFields, isFormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
export function createRuleMap(rulesObject) {
    return new Map(Object.entries(rulesObject));
}
export function getRules(rules, fieldName) {
    return rules.get(fieldName) ?? [];
}
function createDefaultContext() {
    const today = new Date().toISOString().slice(0, 10);
    return {
        items: [],
        currentId: null,
        today,
        currentYear: Number(today.slice(0, 4)),
    };
}
function getErrorElement(form, field) {
    if (field.id !== '') {
        const element = form.querySelector(`#${CSS.escape(field.id)}-error`);
        return element instanceof HTMLElement ? element : null;
    }
    return null;
}
export function getFieldLabel(form, field) {
    if (field.id !== '') {
        const label = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (label instanceof HTMLLabelElement && label.textContent !== null) {
            const trimmed = label.textContent.trim();
            if (trimmed !== '') {
                return trimmed;
            }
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
    for (const rule of getRules(rules, field.name)) {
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
    if (errorEl !== null) {
        errorEl.textContent = message;
    }
    field.setAttribute('aria-invalid', 'true');
}
export function clearFieldError(form, field) {
    const errorEl = getErrorElement(form, field);
    if (errorEl !== null) {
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
    const radios = [];
    for (const element of form.querySelectorAll(`input[type="radio"][name="${CSS.escape(group.name)}"]`)) {
        if (element instanceof HTMLInputElement) {
            radios.push(element);
        }
    }
    const checked = radios.some((radio) => radio.checked);
    const errorEl = form.querySelector(`[data-error-for="${CSS.escape(group.name)}"]`);
    if (checked) {
        if (errorEl instanceof HTMLElement) {
            errorEl.textContent = '';
        }
        for (const radio of radios) {
            radio.removeAttribute('aria-invalid');
        }
        return '';
    }
    if (errorEl instanceof HTMLElement) {
        errorEl.textContent = group.message;
    }
    for (const radio of radios) {
        radio.setAttribute('aria-invalid', 'true');
    }
    return group.message;
}
export function renderErrorSummary(summaryEl, errors) {
    if (summaryEl === null) {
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
    for (const field of getFields(form)) {
        field.setCustomValidity('');
        clearFieldError(form, field);
    }
    for (const element of form.querySelectorAll('[data-error-for]')) {
        if (element instanceof HTMLElement) {
            element.textContent = '';
        }
    }
    renderErrorSummary(summaryEl, []);
}
export function validateForm(form, rules, context, radioGroups = []) {
    const errors = [];
    const seenGroups = new Set();
    for (const field of getFields(form)) {
        if (field instanceof HTMLInputElement && field.type === 'radio') {
            if (seenGroups.has(field.name)) {
                continue;
            }
            seenGroups.add(field.name);
            const group = radioGroups.find((item) => item.name === field.name);
            if (group !== undefined) {
                const msg = validateRadioGroup(form, group);
                if (msg !== '') {
                    errors.push({
                        id: field.id || group.fieldsetId || field.name,
                        label: group.label,
                        message: msg,
                    });
                }
            }
            continue;
        }
        const msg = validateField(field, rules, context);
        if (msg !== '') {
            showFieldError(form, field, msg);
            errors.push({
                id: field.id || field.name,
                label: getFieldLabel(form, field),
                message: msg,
            });
        }
        else {
            clearFieldError(form, field);
        }
    }
    return errors;
}
export function setupFormValidation(form, options = {}) {
    const { rules = new Map(), getContext = createDefaultContext, summaryEl = null, radioGroups = [], dependents = new Map(), onSuccess, onReset, } = options;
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
        for (const depName of dependents.get(fieldName) ?? []) {
            const depControl = form.elements.namedItem(depName);
            if (depControl instanceof Element &&
                isFormField(depControl) &&
                hasShownError(form, depControl)) {
                checkSingle(depControl);
            }
        }
    };
    form.addEventListener('focusout', (event) => {
        if (!(event.target instanceof Element) || !isFormField(event.target)) {
            return;
        }
        const field = event.target;
        if (field.name === '' ||
            (field instanceof HTMLInputElement && (field.type === 'hidden' || field.type === 'radio'))) {
            return;
        }
        checkSingle(field);
        recheckDependents(field.name);
    });
    form.addEventListener('input', (event) => {
        if (!(event.target instanceof Element) || !isFormField(event.target)) {
            return;
        }
        const field = event.target;
        if (field.name === '' ||
            (field instanceof HTMLInputElement &&
                (field.type === 'hidden' || field.type === 'radio' || field.type === 'checkbox'))) {
            return;
        }
        if (hasShownError(form, field)) {
            checkSingle(field);
        }
        recheckDependents(field.name);
    });
    form.addEventListener('change', (event) => {
        if (!(event.target instanceof Element) || !isFormField(event.target)) {
            return;
        }
        const field = event.target;
        if (field.name === '' || (field instanceof HTMLInputElement && field.type === 'hidden')) {
            return;
        }
        if (field instanceof HTMLInputElement && field.type === 'radio') {
            const group = radioGroups.find((item) => item.name === field.name);
            if (group !== undefined) {
                validateRadioGroup(form, group);
            }
            return;
        }
        if (field instanceof HTMLSelectElement ||
            (field instanceof HTMLInputElement &&
                (field.type === 'checkbox' || field.type === 'date' || field.type === 'file'))) {
            checkSingle(field);
            recheckDependents(field.name);
        }
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, rules, getContext(form), radioGroups);
        renderErrorSummary(summaryEl, errors);
        if (errors.length === 0 && onSuccess !== undefined) {
            onSuccess(form);
        }
    });
    form.addEventListener('reset', (event) => {
        if (onReset !== undefined) {
            onReset(event);
        }
        clearAllErrors(form, summaryEl);
    });
}
//# sourceMappingURL=form-validation.js.map