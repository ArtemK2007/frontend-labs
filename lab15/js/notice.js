export const NOTICES = {
    created: 'Альбом успішно додано.',
    updated: 'Зміни збережено.',
    deleted: 'Альбом видалено.',
};
function isNotice(value) {
    return value === 'created' || value === 'updated' || value === 'deleted';
}
export function readNotice(params) {
    const raw = params.get('notice');
    if (raw === null) {
        return null;
    }
    return isNotice(raw) ? raw : null;
}
export function consumeNotice(url, statusEl) {
    const notice = readNotice(url.searchParams);
    if (notice === null) {
        return;
    }
    statusEl.textContent = NOTICES[notice];
    statusEl.hidden = false;
    const cleaned = new URL(url.href);
    cleaned.searchParams.delete('notice');
    window.history.replaceState(null, '', cleaned.href);
}
//# sourceMappingURL=notice.js.map