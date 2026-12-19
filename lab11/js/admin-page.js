import { albums } from './data.js';
import { requireElement } from './dom.js';
import { createCard } from './card.js';
import { formDataToItem } from './form-data.js';
import { setupFormValidation } from './form-validation.js';
import { ADMIN_RULES } from './validators.js';
const form = requireElement('#album-form');
const summaryEl = requireElement('#album-error-summary');
const previewSection = requireElement('#album-preview');
const previewCard = requireElement('#album-preview-card');
const previewJson = requireElement('#album-preview-json');
const cardTemplate = requireElement('#card-template');
const today = new Date().toISOString().slice(0, 10);
const currentYear = Number(today.slice(0, 4));
setupFormValidation(form, {
    rules: ADMIN_RULES,
    summaryEl,
    dependents: { releaseYear: ['releaseDate'] },
    getContext: (currentForm) => ({
        items: albums,
        currentId: null,
        today,
        currentYear,
        releaseYear: currentForm.elements.namedItem('releaseYear')?.value ?? '',
    }),
    onSuccess: (currentForm) => {
        const item = formDataToItem(new FormData(currentForm));
        previewCard.replaceChildren(createCard(item, cardTemplate));
        previewJson.textContent = JSON.stringify(item, null, 2);
        previewSection.hidden = false;
    },
    onReset: () => {
        previewSection.hidden = true;
        previewCard.replaceChildren();
        previewJson.textContent = '';
    },
});
//# sourceMappingURL=admin-page.js.map