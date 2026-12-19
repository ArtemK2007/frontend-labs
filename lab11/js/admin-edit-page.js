import { albums } from './data.js';
import { lookupItem } from './collection.js';
import { requireElement } from './dom.js';
import { createCard } from './card.js';
import { fillForm, formDataToItem } from './form-data.js';
import { setupFormValidation } from './form-validation.js';
import { ADMIN_RULES } from './validators.js';
const form = requireElement('#edit-album-form');
const notFound = requireElement('#edit-not-found');
const lead = requireElement('#edit-lead');
const heading = requireElement('#edit-title-heading');
const crumbCurrent = requireElement('#edit-crumb-current');
const summaryEl = requireElement('#edit-error-summary');
const previewSection = requireElement('#edit-preview');
const previewCard = requireElement('#edit-preview-card');
const previewJson = requireElement('#edit-preview-json');
const cardTemplate = requireElement('#card-template');
const id = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(albums, id);
if (result.status === 'not-found') {
    form.hidden = true;
    lead.hidden = true;
    notFound.hidden = false;
    document.title = 'Позицію не знайдено - Адміністрування каталогу';
    heading.textContent = 'Позицію не знайдено';
    crumbCurrent.textContent = 'Не знайдено';
}
else {
    const item = result.item;
    document.title = `Редагування: ${item.title} - Адміністрування каталогу`;
    heading.textContent = `Редагування альбому: ${item.title}`;
    crumbCurrent.textContent = `Редагування: ${item.title}`;
    fillForm(form, item);
    const today = new Date().toISOString().slice(0, 10);
    const currentYear = Number(today.slice(0, 4));
    setupFormValidation(form, {
        rules: ADMIN_RULES,
        summaryEl,
        dependents: { releaseYear: ['releaseDate'] },
        getContext: (currentForm) => ({
            items: albums,
            currentId: item.id,
            today,
            currentYear,
            releaseYear: currentForm.elements.namedItem('releaseYear')?.value ?? '',
        }),
        onSuccess: (currentForm) => {
            const updated = formDataToItem(new FormData(currentForm), item);
            previewCard.replaceChildren(createCard(updated, cardTemplate));
            previewJson.textContent = JSON.stringify(updated, null, 2);
            previewSection.hidden = false;
        },
        onReset: (event) => {
            event.preventDefault();
            fillForm(form, item);
            previewSection.hidden = true;
            previewCard.replaceChildren();
            previewJson.textContent = '';
        },
    });
}
//# sourceMappingURL=admin-edit-page.js.map