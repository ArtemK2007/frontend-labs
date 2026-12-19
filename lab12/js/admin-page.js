import { handleCatalogClick } from './actions.js';
import { createCard } from './card.js';
import { albums } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { isFormField } from './form-fields.js';
import { createRuleMap, getFieldLabel, renderErrorSummary, setupFormValidation, showFieldError, } from './form-validation.js';
import { readText } from './form-values.js';
import { ADMIN_RULES } from './validators.js';
const form = requireElement('#album-form', HTMLFormElement);
const summaryEl = requireElement('#album-error-summary', HTMLElement);
const previewSection = requireElement('#album-preview', HTMLElement);
const previewCard = requireElement('#album-preview-card', HTMLUListElement);
const previewJson = requireElement('#album-preview-json', HTMLPreElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const today = new Date().toISOString().slice(0, 10);
const currentYear = Number(today.slice(0, 4));
function reportParseFailure(currentForm, fieldName) {
    previewSection.hidden = true;
    const message = 'Некоректне значення поля';
    const control = currentForm.elements.namedItem(fieldName);
    if (control instanceof Element && isFormField(control)) {
        showFieldError(currentForm, control, message);
        renderErrorSummary(summaryEl, [
            {
                id: control.id || control.name,
                label: getFieldLabel(currentForm, control),
                message,
            },
        ]);
        control.focus();
        return;
    }
    renderErrorSummary(summaryEl, [
        {
            id: fieldName,
            label: fieldName,
            message,
        },
    ]);
}
previewCard.addEventListener('click', (event) => {
    handleCatalogClick(event, previewCard);
});
setupFormValidation(form, {
    rules: createRuleMap(ADMIN_RULES),
    summaryEl,
    dependents: new Map([['releaseYear', ['releaseDate']]]),
    getContext: (currentForm) => ({
        items: albums,
        currentId: null,
        today,
        currentYear,
        releaseYear: readText(new FormData(currentForm), 'releaseYear'),
    }),
    onSuccess: (currentForm) => {
        const parsed = formDataToItem(new FormData(currentForm));
        if (!parsed.ok) {
            reportParseFailure(currentForm, parsed.field);
            return;
        }
        const created = {
            id: `a${albums.length + 1}`,
            ...parsed.item,
        };
        previewCard.replaceChildren(createCard(created, cardTemplate));
        previewJson.textContent = JSON.stringify(created, null, 2);
        previewSection.hidden = false;
    },
    onReset: () => {
        previewSection.hidden = true;
        previewCard.replaceChildren();
        previewJson.textContent = '';
    },
});
//# sourceMappingURL=admin-page.js.map