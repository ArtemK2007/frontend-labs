import { type FormField, getFields, isFormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
import type { ValidationContext, Validator } from './types/validation.js';

export type RuleMap = ReadonlyMap<string, readonly Validator[]>;
export type DependentMap = ReadonlyMap<string, readonly string[]>;

export interface RadioGroupRule {
  name: string;
  fieldsetId?: string;
  label: string;
  message: string;
}

export interface FieldErrorItem {
  id: string;
  label: string;
  message: string;
}

export interface FormValidationOptions {
  rules?: RuleMap;
  getContext?: (form: HTMLFormElement) => ValidationContext;
  summaryEl?: HTMLElement | null;
  radioGroups?: readonly RadioGroupRule[];
  dependents?: DependentMap;
  onSuccess?: (form: HTMLFormElement) => void;
  onReset?: (event: Event) => void;
}

export function createRuleMap(
  rulesObject: Readonly<Record<string, readonly Validator[]>>,
): RuleMap {
  return new Map(Object.entries(rulesObject));
}

export function getRules(rules: RuleMap, fieldName: string): readonly Validator[] {
  return rules.get(fieldName) ?? [];
}

function createDefaultContext(): ValidationContext {
  const today = new Date().toISOString().slice(0, 10);
  return {
    items: [],
    currentId: null,
    today,
    currentYear: Number(today.slice(0, 4)),
  };
}

function getErrorElement(form: HTMLFormElement, field: FormField): HTMLElement | null {
  if (field.id !== '') {
    const element = form.querySelector(`#${CSS.escape(field.id)}-error`);
    return element instanceof HTMLElement ? element : null;
  }
  return null;
}

export function getFieldLabel(form: HTMLFormElement, field: FormField): string {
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

export function validateField(
  field: FormField,
  rules: RuleMap,
  context: ValidationContext,
): string {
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

export function showFieldError(form: HTMLFormElement, field: FormField, message: string): void {
  const errorEl = getErrorElement(form, field);
  if (errorEl !== null) {
    errorEl.textContent = message;
  }
  field.setAttribute('aria-invalid', 'true');
}

export function clearFieldError(form: HTMLFormElement, field: FormField): void {
  const errorEl = getErrorElement(form, field);
  if (errorEl !== null) {
    errorEl.textContent = '';
  }
  field.removeAttribute('aria-invalid');
}

function hasShownError(form: HTMLFormElement, field: FormField): boolean {
  if (field.getAttribute('aria-invalid') === 'true') {
    return true;
  }
  const errorEl = getErrorElement(form, field);
  return errorEl !== null && errorEl.textContent !== '';
}

export function validateRadioGroup(form: HTMLFormElement, group: RadioGroupRule): string {
  const radios: HTMLInputElement[] = [];
  for (const element of form.querySelectorAll(
    `input[type="radio"][name="${CSS.escape(group.name)}"]`,
  )) {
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

export function renderErrorSummary(
  summaryEl: HTMLElement | null,
  errors: readonly FieldErrorItem[],
): void {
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

export function clearAllErrors(form: HTMLFormElement, summaryEl: HTMLElement | null): void {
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

export function validateForm(
  form: HTMLFormElement,
  rules: RuleMap,
  context: ValidationContext,
  radioGroups: readonly RadioGroupRule[] = [],
): FieldErrorItem[] {
  const errors: FieldErrorItem[] = [];
  const seenGroups = new Set<string>();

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
    } else {
      clearFieldError(form, field);
    }
  }

  return errors;
}

export function setupFormValidation(
  form: HTMLFormElement,
  options: FormValidationOptions = {},
): void {
  const {
    rules = new Map<string, readonly Validator[]>(),
    getContext = createDefaultContext,
    summaryEl = null,
    radioGroups = [],
    dependents = new Map<string, readonly string[]>(),
    onSuccess,
    onReset,
  } = options;

  form.noValidate = true;

  const checkSingle = (field: FormField): string => {
    const message = validateField(field, rules, getContext(form));
    if (message !== '') {
      showFieldError(form, field, message);
    } else {
      clearFieldError(form, field);
    }
    return message;
  };

  const recheckDependents = (fieldName: string): void => {
    for (const depName of dependents.get(fieldName) ?? []) {
      const depControl = form.elements.namedItem(depName);
      if (
        depControl instanceof Element &&
        isFormField(depControl) &&
        hasShownError(form, depControl)
      ) {
        checkSingle(depControl);
      }
    }
  };

  form.addEventListener('focusout', (event: FocusEvent) => {
    if (!(event.target instanceof Element) || !isFormField(event.target)) {
      return;
    }
    const field = event.target;
    if (
      field.name === '' ||
      (field instanceof HTMLInputElement && (field.type === 'hidden' || field.type === 'radio'))
    ) {
      return;
    }
    checkSingle(field);
    recheckDependents(field.name);
  });

  form.addEventListener('input', (event: Event) => {
    if (!(event.target instanceof Element) || !isFormField(event.target)) {
      return;
    }
    const field = event.target;
    if (
      field.name === '' ||
      (field instanceof HTMLInputElement &&
        (field.type === 'hidden' || field.type === 'radio' || field.type === 'checkbox'))
    ) {
      return;
    }
    if (hasShownError(form, field)) {
      checkSingle(field);
    }
    recheckDependents(field.name);
  });

  form.addEventListener('change', (event: Event) => {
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
    if (
      field instanceof HTMLSelectElement ||
      (field instanceof HTMLInputElement &&
        (field.type === 'checkbox' || field.type === 'date' || field.type === 'file'))
    ) {
      checkSingle(field);
      recheckDependents(field.name);
    }
  });

  form.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();
    const errors = validateForm(form, rules, getContext(form), radioGroups);
    renderErrorSummary(summaryEl, errors);
    if (errors.length === 0 && onSuccess !== undefined) {
      onSuccess(form);
    }
  });

  form.addEventListener('reset', (event: Event) => {
    if (onReset !== undefined) {
      onReset(event);
    }
    clearAllErrors(form, summaryEl);
  });
}
