import { handleCatalogClick } from './actions.js';
import { createCard } from './card.js';
import { lookupItem } from './collection.js';
import { albums } from './data.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { fillForm, formDataToItem } from './form-data.js';
import { isFormField } from './form-fields.js';
import { createRuleMap, getFieldLabel, renderErrorSummary, setupFormValidation, showFieldError, } from './form-validation.js';
import { readText } from './form-values.js';
import { ADMIN_RULES } from './validators.js';
const form = requireElement('#edit-album-form', HTMLFormElement);
const notFound = requireElement('#edit-not-found', HTMLElement);
const lead = requireElement('#edit-lead', HTMLElement);
const heading = requireElement('#edit-title-heading', HTMLHeadingElement);
const crumbCurrent = requireElement('#edit-crumb-current', HTMLElement);
const summaryEl = requireElement('#edit-error-summary', HTMLElement);
const previewSection = requireElement('#edit-preview', HTMLElement);
const previewCard = requireElement('#edit-preview-card', HTMLUListElement);
const previewJson = requireElement('#edit-preview-json', HTMLPreElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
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
const result = lookupItem(albums, readItemId(window.location.search));
switch (result.status) {
    case 'not-found': {
        form.hidden = true;
        lead.hidden = true;
        notFound.hidden = false;
        document.title = 'Позицію не знайдено - Адміністрування каталогу';
        heading.textContent = 'Позицію не знайдено';
        crumbCurrent.textContent = 'Не знайдено';
        break;
    }
    case 'found': {
        const item = result.item;
        document.title = `Редагування: ${item.title} - Адміністрування каталогу`;
        heading.textContent = `Редагування альбому: ${item.title}`;
        crumbCurrent.textContent = `Редагування: ${item.title}`;
        fillForm(form, item);
        const today = new Date().toISOString().slice(0, 10);
        const currentYear = Number(today.slice(0, 4));
        setupFormValidation(form, {
            rules: createRuleMap(ADMIN_RULES),
            summaryEl,
            dependents: new Map([['releaseYear', ['releaseDate']]]),
            getContext: (currentForm) => ({
                items: albums,
                currentId: item.id,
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
                const updated = {
                    ...parsed.item,
                    id: item.id,
                    label: item.label,
                    image: item.image,
                    imageAlt: item.imageAlt,
                    tracks: item.tracks,
                };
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
        break;
    }
    default: {
        const unreachable = result;
        throw new Error(String(unreachable));
    }
}
//# sourceMappingURL=admin-edit-page.js.map