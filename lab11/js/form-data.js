import { GENRE_LABELS } from './stats.js';
export function normalizeText(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
}
function toOptionalNumber(raw) {
    const text = String(raw ?? '').trim();
    return text === '' ? null : Number(text);
}
export function formDataToItem(formData, existingItem = null) {
    const title = normalizeText(formData.get('title'));
    const artist = normalizeText(formData.get('artist'));
    const genre = String(formData.get('genre') ?? '').trim();
    const rawId = String(formData.get('id') ?? '').trim();
    const price = toOptionalNumber(formData.get('price'));
    const description = normalizeText(formData.get('description'));
    return {
        id: rawId || crypto.randomUUID(),
        catalogCode: normalizeText(formData.get('catalogCode')).toUpperCase(),
        title,
        artist,
        genre,
        genreLabel: GENRE_LABELS[genre] ?? genre,
        releaseYear: Number(formData.get('releaseYear')),
        trackCount: Number(formData.get('trackCount')),
        totalDuration: normalizeText(formData.get('totalDuration')),
        releaseDate: String(formData.get('releaseDate') ?? '').trim(),
        price,
        inStock: formData.has('inFavorites'),
        description,
        image: existingItem?.image ?? 'night-visions',
        imageAlt: existingItem?.imageAlt ?? `Обкладинка альбому ${title} виконавця ${artist}`,
        tracks: existingItem?.tracks ?? [],
    };
}
export function fillForm(form, item) {
    const setVal = (name, value) => {
        const field = form.elements.namedItem(name);
        if (field) {
            field.value = value ?? '';
        }
    };
    setVal('id', item.id);
    setVal('title', item.title);
    setVal('catalogCode', item.catalogCode ?? 'AL-001');
    setVal('artist', item.artist);
    setVal('genre', item.genre);
    setVal('releaseYear', item.releaseDate ? item.releaseDate.slice(0, 4) : '');
    setVal('trackCount', item.trackCount);
    setVal('totalDuration', item.totalDuration ?? '43:33');
    setVal('releaseDate', item.releaseDate);
    setVal('price', item.price ?? '');
    setVal('description', item.description);
    const fav = form.elements.namedItem('inFavorites');
    if (fav) {
        fav.checked = Boolean(item.inStock);
    }
}
//# sourceMappingURL=form-data.js.map