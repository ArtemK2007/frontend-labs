import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { isFormField } from './form-fields.js';
import { setPending } from './form-state.js';
import { createRuleMap, getFieldLabel, renderErrorSummary, setupFormValidation, showFieldError, } from './form-validation.js';
import { readText } from './form-values.js';
import { formatYear } from './format.js';
import { withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import { retry } from './retry.js';
import { ADMIN_RULES } from './validators.js';
const form = requireElement('#album-form', HTMLFormElement);
const summaryEl = requireElement('#album-error-summary', HTMLElement);
const submitStatus = requireElement('#album-submit-status', HTMLElement);
const submitError = requireElement('#album-submit-error', HTMLElement);
const tableBody = requireElement('#admin-albums-tbody', HTMLTableSectionElement);
const tableStatus = requireElement('#admin-table-status', HTMLElement);
const service = createService(readDataSource(new URL(window.location.href)), window.location.search);
const today = new Date().toISOString().slice(0, 10);
const currentYear = Number(today.slice(0, 4));
let existingAlbums = [];
function buildRedirectUrl(path, params) {
    const url = new URL(path, window.location.href);
    for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
    }
    const source = new URL(window.location.href).searchParams.get('source');
    if (source === 'api' || source === 'mock') {
        url.searchParams.set('source', source);
    }
    return url.href;
}
function createTableRow(album) {
    const row = document.createElement('tr');
    const titleCell = document.createElement('th');
    titleCell.scope = 'row';
    titleCell.textContent = album.title;
    const artistCell = document.createElement('td');
    artistCell.textContent = album.artist;
    const genreCell = document.createElement('td');
    genreCell.textContent = album.genreLabel;
    const yearCell = document.createElement('td');
    yearCell.className = 'data-table__num';
    yearCell.textContent = formatYear(album.releaseDate);
    const tracksCell = document.createElement('td');
    tracksCell.className = 'data-table__num';
    tracksCell.textContent = String(album.trackCount);
    const stockCell = document.createElement('td');
    stockCell.textContent = album.inStock ? 'Так' : 'Ні';
    const actionsCell = document.createElement('td');
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'table-actions';
    const editLink = document.createElement('a');
    editLink.href = `./admin-edit.html?id=${encodeURIComponent(album.id)}`;
    editLink.setAttribute('aria-label', `Редагувати ${album.title}`);
    editLink.textContent = 'Редагувати';
    const detailsLink = document.createElement('a');
    detailsLink.href = `./details.html?id=${encodeURIComponent(album.id)}`;
    detailsLink.setAttribute('aria-label', `Переглянути ${album.title}`);
    detailsLink.textContent = 'Деталі';
    actionsWrap.append(editLink, detailsLink);
    actionsCell.append(actionsWrap);
    row.append(titleCell, artistCell, genreCell, yearCell, tracksCell, stockCell, actionsCell);
    return row;
}
async function loadExistingAlbums() {
    tableStatus.textContent = 'Завантаження списку альбомів…';
    tableStatus.hidden = false;
    const controller = new AbortController();
    try {
        const items = await retry(() => service.getAlbums(withTimeout(controller.signal, REQUEST_TIMEOUT_MS)), { attempts: 3, baseDelayMs: 500, signal: controller.signal });
        existingAlbums = items;
        tableBody.replaceChildren(...items.map(createTableRow));
        tableStatus.textContent = '';
        tableStatus.hidden = true;
    }
    catch (error) {
        tableStatus.textContent = describeError(error).message;
        tableStatus.hidden = false;
        console.error(error);
    }
}
function reportParseFailure(currentForm, fieldName) {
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
async function submitAlbum(currentForm) {
    submitError.textContent = '';
    submitError.hidden = true;
    const parsed = formDataToItem(new FormData(currentForm));
    if (!parsed.ok) {
        reportParseFailure(currentForm, parsed.field);
        return;
    }
    let redirecting = false;
    setPending(currentForm, submitStatus, true, 'Збереження…');
    const controller = new AbortController();
    try {
        const created = await service.createAlbum(parsed.item, withTimeout(controller.signal, REQUEST_TIMEOUT_MS));
        redirecting = true;
        window.location.assign(buildRedirectUrl('./details.html', {
            id: created.id,
            notice: 'created',
        }));
    }
    catch (error) {
        submitError.textContent = describeError(error).message;
        submitError.hidden = false;
        console.error(error);
    }
    finally {
        if (!redirecting) {
            setPending(currentForm, submitStatus, false);
        }
    }
}
setupFormValidation(form, {
    rules: createRuleMap(ADMIN_RULES),
    summaryEl,
    dependents: new Map([['releaseYear', ['releaseDate']]]),
    getContext: (currentForm) => ({
        items: existingAlbums,
        currentId: null,
        today,
        currentYear,
        releaseYear: readText(new FormData(currentForm), 'releaseYear'),
    }),
    onSuccess: (currentForm) => {
        void submitAlbum(currentForm);
    },
    onReset: () => {
        submitError.textContent = '';
        submitError.hidden = true;
        submitStatus.textContent = '';
        submitStatus.hidden = true;
    },
});
void loadExistingAlbums();
//# sourceMappingURL=create-page.js.map