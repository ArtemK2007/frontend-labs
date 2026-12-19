import { requireElement } from './dom.js';
import { setupFormValidation } from './form-validation.js';
import { REVIEW_RULES } from './validators.js';
const form = requireElement('#review-form');
const summaryEl = requireElement('#review-error-summary');
const statusEl = requireElement('#review-status');
const reviewIdField = requireElement('#review-id');
setupFormValidation(form, {
    rules: REVIEW_RULES,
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
        const name = String(data.get('reviewerName') ?? '').trim();
        const rating = String(data.get('rating') ?? '');
        statusEl.textContent = `Дякуємо, ${name}! Ваш відгук з оцінкою ${rating}/5 прийнято.`;
        statusEl.hidden = false;
        currentForm.reset();
        reviewIdField.value = albumId;
    },
});
//# sourceMappingURL=feedback.js.map