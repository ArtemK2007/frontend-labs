export function isFormField(element) {
    return (element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement);
}
export function getFields(form) {
    const fields = [];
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
//# sourceMappingURL=form-fields.js.map