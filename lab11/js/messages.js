const NATIVE_MESSAGES = {
    valueMissing: (field) => {
        if (field.type === 'checkbox') {
            return field.dataset.requiredMessage || 'Підтвердіть це поле';
        }
        if (field.tagName === 'SELECT') {
            return 'Оберіть варіант зі списку';
        }
        return 'Заповніть це поле';
    },
    typeMismatch: (field) => field.type === 'email'
        ? 'Введіть електронну пошту у форматі name@example.com'
        : 'Введіть значення у правильному форматі',
    patternMismatch: (field) => field.dataset.patternMessage || 'Значення не відповідає очікуваному формату',
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів`,
    rangeUnderflow: (field) => `Значення має бути не менше ${field.min}`,
    rangeOverflow: (field) => `Значення має бути не більше ${field.max}`,
    stepMismatch: (field) => `Введіть значення з кроком ${field.step || 1}`,
    badInput: () => 'Введіть коректне числове значення',
};
export function getNativeMessage(field) {
    if (field.validity.valid) {
        return '';
    }
    const failedKey = Object.keys(NATIVE_MESSAGES).find((key) => field.validity[key]);
    return failedKey === undefined ? '' : NATIVE_MESSAGES[failedKey](field);
}
//# sourceMappingURL=messages.js.map