export function getNativeMessage(field) {
    const { validity } = field;
    if (validity.valid) {
        return '';
    }
    if (validity.valueMissing) {
        if (field instanceof HTMLInputElement && field.type === 'checkbox') {
            return field.dataset.requiredMessage || 'Підтвердіть це поле';
        }
        if (field instanceof HTMLSelectElement) {
            return 'Оберіть варіант зі списку';
        }
        return 'Заповніть це поле';
    }
    if (validity.typeMismatch) {
        if (field instanceof HTMLInputElement && field.type === 'email') {
            return 'Введіть електронну пошту у форматі name@example.com';
        }
        return 'Введіть значення у правильному форматі';
    }
    if (validity.patternMismatch) {
        return field.dataset.patternMessage || 'Значення не відповідає очікуваному формату';
    }
    if (validity.tooShort && !(field instanceof HTMLSelectElement)) {
        return `Введіть щонайменше ${field.minLength} символів`;
    }
    if (validity.tooLong && !(field instanceof HTMLSelectElement)) {
        return `Введіть не більше ${field.maxLength} символів`;
    }
    if (validity.rangeUnderflow && field instanceof HTMLInputElement) {
        return `Значення має бути не менше ${field.min}`;
    }
    if (validity.rangeOverflow && field instanceof HTMLInputElement) {
        return `Значення має бути не більше ${field.max}`;
    }
    if (validity.stepMismatch && field instanceof HTMLInputElement) {
        return `Введіть значення з кроком ${field.step || '1'}`;
    }
    if (validity.badInput) {
        return 'Введіть коректне числове значення';
    }
    return 'Перевірте правильність заповнення поля';
}
//# sourceMappingURL=messages.js.map