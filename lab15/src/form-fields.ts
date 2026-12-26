export type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function isFormField(element: Element): element is FormField {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

export function getFields(form: HTMLFormElement): FormField[] {
  const fields: FormField[] = [];
  for (const element of form.elements) {
    if (!isFormField(element)) {
      continue;
    }
    if (element.name === '') {
      continue;
    }
    if (element instanceof HTMLInputElement && element.type === 'hidden') {
      continue;
    }
    fields.push(element);
  }
  return fields;
}
