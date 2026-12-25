import { normalize } from './collection.js';
import { requireElement } from './dom.js';
import { createRuleMap, setupFormValidation } from './form-validation.js';
import { readText } from './form-values.js';
import { REVIEW_RULES } from './validators.js';
export function initFeedbackForm(album) {
    const form = requireElement('#review-form', HTMLFormElement);
    const summaryEl = requireElement('#review-error-summary', HTMLElement);
    const statusEl = requireElement('#review-status', HTMLElement);
    const reviewIdField = requireElement('#review-id', HTMLInputElement);
    const validateFavoriteTrack = (value) => {
        const trimmed = value.trim();
        if (trimmed === '') {
            return '';
        }
        if (album.tracks.length === 0) {
            return 'Для цього альбому трекліст ще не опубліковано, залиште поле порожнім';
        }
        const needle = normalize(trimmed);
        const matched = album.tracks.some((track) => normalize(track.title) === needle);
        if (!matched) {
            return `Трек «${trimmed}» відсутній у треклісті альбому «${album.title}»`;
        }
        return '';
    };
    const reviewRules = createRuleMap({
        ...REVIEW_RULES,
        favoriteTrack: [validateFavoriteTrack],
    });
    setupFormValidation(form, {
        rules: reviewRules,
        summaryEl,
        radioGroups: [
            {
                name: 'rating',
                fieldsetId: 'rating-fieldset',
                label: 'Оцінка альбому',
                message: 'Оберіть оцінку альбому (від 1 до 5)',
            },
        ],
        onSuccess: (currentForm) => {
            const albumId = reviewIdField.value;
            const data = new FormData(currentForm);
            const name = readText(data, 'reviewerName').trim();
            const rating = readText(data, 'rating');
            const favoriteTrack = readText(data, 'favoriteTrack').trim();
            const trackSuffix = favoriteTrack !== '' ? ` Улюблений трек: «${favoriteTrack}».` : '';
            statusEl.textContent = `Дякуємо, ${name}! Ваш відгук з оцінкою ${rating}/5 прийнято.${trackSuffix}`;
            statusEl.hidden = false;
            currentForm.reset();
            reviewIdField.value = albumId;
        },
    });
}
//# sourceMappingURL=feedback.js.map