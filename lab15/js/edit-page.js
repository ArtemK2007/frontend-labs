import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { readItemId } from './details.js';
import { requireElement } from './dom.js';
import { NotFoundError, isAbortError } from './errors.js';
import { fillForm, formDataToItem } from './form-data.js';
import { isFormField } from './form-fields.js';
import { setPending } from './form-state.js';
import { createRuleMap, getFieldLabel, renderErrorSummary, setupFormValidation, showFieldError, } from './form-validation.js';
import { readText } from './form-values.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import { retry } from './retry.js';
import { ADMIN_RULES } from './validators.js';
const form = requireElement('#edit-album-form', HTMLFormElement);
const notFound = requireElement('#edit-not-found', HTMLElement);
const loadStatus = requireElement('#edit-load-status', HTMLElement);
const loadError = requireElement('#edit-load-error', HTMLElement);
const loadErrorMessage = requireElement('#edit-load-error-message', HTMLElement);
const retryLoadButton = requireElement('#edit-retry-btn', HTMLButtonElement);
const lead = requireElement('#edit-lead', HTMLElement);
const heading = requireElement('#edit-title-heading', HTMLHeadingElement);
const crumbCurrent = requireElement('#edit-crumb-current', HTMLElement);
const summaryEl = requireElement('#edit-error-summary', HTMLElement);
const submitStatus = requireElement('#edit-submit-status', HTMLElement);
const submitError = requireElement('#edit-submit-error', HTMLElement);
const deleteButton = requireElement('#delete-album-btn', HTMLButtonElement);
const deleteDialog = requireElement('#delete-dialog', HTMLDialogElement);
const deleteAlbumName = requireElement('#delete-album-name', HTMLElement);
const service = createService(readDataSource(new URL(window.location.href)), window.location.search);
const nextSignal = createLatestRequest();
const itemId = readItemId(window.location.search);
const today = new Date().toISOString().slice(0, 10);
const currentYear = Number(today.slice(0, 4));
let original = null;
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
function showNotFound() {
    form.hidden = true;
    lead.hidden = true;
    loadStatus.hidden = true;
    loadError.hidden = true;
    notFound.hidden = false;
    document.title = 'Позицію не знайдено - Адміністрування каталогу';
    heading.textContent = 'Позицію не знайдено';
    crumbCurrent.textContent = 'Не знайдено';
}
function applyLoadedAlbum(item) {
    original = item;
    document.title = `Редагування: ${item.title} - Адміністрування каталогу`;
    heading.textContent = `Редагування альбому: ${item.title}`;
    crumbCurrent.textContent = `Редагування: ${item.title}`;
    deleteAlbumName.textContent = `«${item.title}» (${item.artist})`;
    fillForm(form, item);
    loadStatus.hidden = true;
    loadError.hidden = true;
    notFound.hidden = true;
    lead.hidden = false;
    form.hidden = false;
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
async function loadAlbumData() {
    if (itemId === null) {
        showNotFound();
        return;
    }
    const signal = nextSignal();
    form.hidden = true;
    lead.hidden = true;
    notFound.hidden = true;
    loadError.hidden = true;
    loadStatus.textContent = 'Завантаження даних альбому…';
    loadStatus.hidden = false;
    try {
        const album = await retry(() => service.getAlbum(itemId, withTimeout(signal, REQUEST_TIMEOUT_MS)), { attempts: 3, baseDelayMs: 500, signal });
        try {
            existingAlbums = await retry(() => service.getAlbums(withTimeout(signal, REQUEST_TIMEOUT_MS)), { attempts: 2, baseDelayMs: 300, signal });
        }
        catch {
            existingAlbums = [album];
        }
        applyLoadedAlbum(album);
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        if (error instanceof NotFoundError) {
            showNotFound();
            return;
        }
        const info = describeError(error);
        loadStatus.hidden = true;
        loadErrorMessage.textContent = info.message;
        retryLoadButton.hidden = !info.canRetry;
        loadError.hidden = false;
        console.error(error);
    }
}
async function submitChanges(currentForm) {
    if (original === null) {
        return;
    }
    submitError.textContent = '';
    submitError.hidden = true;
    const parsed = formDataToItem(new FormData(currentForm));
    if (!parsed.ok) {
        reportParseFailure(currentForm, parsed.field);
        return;
    }
    const edited = {
        ...parsed.item,
        label: original.label,
        image: original.image,
        imageAlt: original.imageAlt,
        tracks: original.tracks,
    };
    const patch = diffItem(original, edited);
    if (isEmptyPatch(patch)) {
        submitStatus.textContent = 'Змін немає';
        submitStatus.hidden = false;
        return;
    }
    setPending(currentForm, submitStatus, true, 'Збереження…');
    const controller = new AbortController();
    let savedMessage = '';
    try {
        const updated = await service.updateAlbum(original.id, patch, withTimeout(controller.signal, REQUEST_TIMEOUT_MS));
        existingAlbums = existingAlbums.map((item) => (item.id === updated.id ? updated : item));
        applyLoadedAlbum(updated);
        savedMessage = 'Зміни збережено.';
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound();
            return;
        }
        submitError.textContent = describeError(error).message;
        submitError.hidden = false;
        console.error(error);
    }
    finally {
        setPending(currentForm, submitStatus, false, savedMessage);
    }
}
async function confirmDelete() {
    if (original === null) {
        return;
    }
    submitError.textContent = '';
    submitError.hidden = true;
    let redirecting = false;
    setPending(form, submitStatus, true, 'Видалення…');
    const controller = new AbortController();
    try {
        await service.deleteAlbum(original.id, withTimeout(controller.signal, REQUEST_TIMEOUT_MS));
        redirecting = true;
        window.location.assign(buildRedirectUrl('./index.html', { notice: 'deleted' }));
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound();
            return;
        }
        submitError.textContent = describeError(error).message;
        submitError.hidden = false;
        console.error(error);
    }
    finally {
        if (!redirecting) {
            setPending(form, submitStatus, false);
        }
    }
}
setupFormValidation(form, {
    rules: createRuleMap(ADMIN_RULES),
    summaryEl,
    dependents: new Map([['releaseYear', ['releaseDate']]]),
    getContext: (currentForm) => ({
        items: existingAlbums,
        currentId: original === null ? null : original.id,
        today,
        currentYear,
        releaseYear: readText(new FormData(currentForm), 'releaseYear'),
    }),
    onSuccess: (currentForm) => {
        void submitChanges(currentForm);
    },
    onReset: (event) => {
        event.preventDefault();
        if (original !== null) {
            fillForm(form, original);
        }
        submitError.textContent = '';
        submitError.hidden = true;
        submitStatus.textContent = '';
        submitStatus.hidden = true;
    },
});
deleteButton.addEventListener('click', () => {
    if (original !== null) {
        deleteDialog.showModal();
    }
});
deleteDialog.addEventListener('close', () => {
    if (deleteDialog.returnValue === 'confirm') {
        void confirmDelete();
    }
});
retryLoadButton.addEventListener('click', () => {
    void loadAlbumData();
});
void loadAlbumData();
//# sourceMappingURL=edit-page.js.map