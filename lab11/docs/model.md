# Словник моделі: музичний альбом

Модуль `src/data.ts` експортує масив `albums` типу `readonly Album[]`. Кожен елемент описує один альбом.

| Поле | Тип | Тип TypeScript | Обов'язкове | Вбудовані обмеження HTML | Власні правила JS | Опис |
|---|---|---|---|---|---|---|
| `id` | string | `readonly string` | так | `hidden` | - | Унікальний ідентифікатор (`a1`, `a2`, ...) |
| `catalogCode` | string | `string \| undefined` | так (форма) | `required`, `pattern="[A-Z]{2}-\d{3}"` | Пояснення формату через `data-pattern-message` | Код релізу (наприклад, `AL-001`) |
| `title` | string | `string` | так | `required`, `minlength="2"`, `maxlength="100"` | Довжина після `trim()` 2-100; унікальність із `normalize()` | Назва альбому |
| `artist` | string | `string` | так | `required`, `minlength="2"`, `maxlength="80"` | Довжина після `trim()` 2-80 | Виконавець |
| `genre` | string | `Genre` | так | `required` (`<select>`) | Перелік `GENRES` | Ключ жанру (`alt-rock`, `pop-rock`, `hip-hop`, `electronic`, `jazz`) |
| `genreLabel` | string | `string` | так | - | Вичерпна функція `genreLabel(genre)` | Назва жанру для показу |
| `releaseYear` | number | `number` (форма) | так (форма) | `required`, `type="number"`, `min="1950"`, `max="2026"`, `step="1"` | Не пізніше `context.currentYear` | Рік випуску |
| `trackCount` | number | `number` | так | `required`, `type="number"`, `min="1"`, `max="99"`, `step="1"` | Ціле число 1-99 | Кількість треків у виданні |
| `totalDuration` | string | `string \| undefined` | так (форма) | `required`, `pattern="\d+:\d{2}"` | Секунд не більше 59 (`validateDurationSeconds`) | Сумарна тривалість (`мм:сс`) |
| `releaseDate` | string | `string` | так | `required`, `type="date"`, `min="1950-01-01"`, `max="2026-12-31"` | Не пізніше `context.today`; рік дати збігається з `releaseYear` | Дата виходу (`РРРР-ММ-ДД`) |
| `price` | number | `number \| null` | ні (форма) | `type="number"`, `min="1"`, `max="50000"`, `step="1"` | Порожнє значення -> `null` | Орієнтовна ціна платівки в гривнях |
| `label` | string | `string \| null` | ні | - | - | Лейбл звукозапису або `null` для незалежних релізів |
| `inStock` | boolean | `boolean` | ні | `type="checkbox"` | `formData.has(...)` | Чи є альбом у наявності / вибраній колекції |
| `description` | string | `string` | ні | `maxlength="500"` | Якщо непорожній - від 10 до 500 після `trim()` | Опис альбому |
| `image` | string | `string` | так | - | - | Базова назва файлів обкладинки в `assets/img` |
| `imageAlt` | string | `string` | так | - | - | Альтернативний текст обкладинки |
| `tracks` | array | `readonly Track[]` | так | - | - | Трекліст `{ number: number; title: string; durationSeconds: number }` |
