# Словник моделі та типізованої архітектури: музичний альбом

Модуль `src/data.ts` експортує масив `albums` типу `readonly Album[]`. У лабораторній роботі № 12 проєкт повністю переведено на TypeScript без залишкових файлів `.js` у каталозі `src/`.

## Поля моделі `Album` / `NewAlbum`

| Поле | Тип | Тип TypeScript | Обов'язкове | Вбудовані обмеження HTML | Власні правила валідації та розбору | Опис |
|---|---|---|---|---|---|---|
| `id` | string | `readonly string` | так | `hidden` | - | Унікальний ідентифікатор (`a1`, `a2`, ...) |
| `catalogCode` | string | `string \| undefined` | так (форма) | `required`, `pattern="[A-Z]{2}-\d{3}"` | Пояснення формату через `data-pattern-message` | Код релізу (наприклад, `AL-001`) |
| `title` | string | `string` | так | `required`, `minlength="2"`, `maxlength="100"` | Довжина після `trim()` 2-100; унікальність із `normalize()` | Назва альбому |
| `artist` | string | `string` | так | `required`, `minlength="2"`, `maxlength="80"` | Довжина після `trim()` 2-80 | Виконавець |
| `genre` | string | `Genre` | так | `required` (`<select>`) | Захисник типу `isGenre(value)` за кортежем `GENRES` | Ключ жанру (`alt-rock`, `pop-rock`, `hip-hop`, `electronic`, `jazz`) |
| `genreLabel` | string | `string` | так | - | Вичерпна функція `genreLabel(genre)` | Назва жанру для показу |
| `releaseYear` | number | `number` (форма) | так (форма) | `required`, `type="number"`, `min="1950"`, `max="2026"`, `step="1"` | Не пізніше `context.currentYear` | Рік випуску |
| `trackCount` | number | `number` | так | `required`, `type="number"`, `min="1"`, `max="99"`, `step="1"` | Ціле число 1-99 (`parseOptionalNumber` + `Number.isInteger`) | Кількість треків у виданні |
| `totalDuration` | string | `string \| undefined` | так (форма) | `required`, `pattern="\d+:\d{2}"` | Секунд не більше 59 (`validateDurationSeconds`) | Сумарна тривалість (`хв:сс`) |
| `releaseDate` | string | `string` | так | `required`, `type="date"`, `min="1950-01-01"`, `max="2026-12-31"` | Не пізніше `context.today`; рік дати збігається з `releaseYear` | Дата виходу (`РРРР-ММ-ДД`) |
| `price` | number | `number \| null` | ні (форма) | `type="number"`, `min="1"`, `max="50000"`, `step="1"` | `parseOptionalNumber(raw)`: порожнє значення -> `null` | Орієнтовна ціна платівки в гривнях |
| `label` | string | `string \| null` | ні | - | Порожній рядок -> `null` | Лейбл звукозапису або `null` для незалежних релізів |
| `inStock` | boolean | `boolean` | ні | `type="checkbox"` | `data.has('inFavorites')` | Чи є альбом у наявності / вибраній колекції |
| `description` | string | `string` | ні | `maxlength="500"` | Якщо непорожній - від 10 до 500 після `trim()` | Опис альбому |
| `image` | string | `string` | так | - | - | Базова назва файлів обкладинки в `assets/img` |
| `imageAlt` | string | `string` | так | - | - | Альтернативний текст обкладинки |
| `tracks` | array | `readonly Track[]` | так | - | Тривалість треку рендериться у `<time>` (`HTMLTimeElement.dateTime`) | Трекліст `{ number: number; title: string; durationSeconds: number }` |

## Ключові типи та захисники типів DOM-шару

- `requireElement<T extends Element>(selector, type, root)` (`src/dom.ts`): звужує знайдений елемент через `instanceof type` або кидає помилку.
- `isGenre`, `isGenreFilter`, `isSortKey` (`src/guards.ts`): предикати типів поверх `GENRES` і `SORT_KEYS` через `.some(...)`.
- `CARD_ACTIONS` / `CardAction` / `isCardAction` (`src/actions.ts`): типізовані дії картки (`favorite`, `toggle-description`, `play-preview`) з вичерпним `switch` та перевіркою `never`.
- `FormField` / `isFormField` / `getFields` (`src/form-fields.ts`): об'єднання `HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement` для безпечної роботи з `ValidityState` і значеннями полів.
- `ParseResult` (`src/form-data.ts`): дискриміноване об'єднання `{ ok: true; item: NewAlbum } | { ok: false; field: keyof NewAlbum }` для перетворення `FormData` без зведення типів `as`.
- Поле `favoriteTrack` у формі відгуку (`details.html`, `src/feedback.ts`): необов'язкове текстове поле, яке перевіряє відповідність уведеної назви одному з треків поточного альбому без урахування регістру та крайніх пробілів.
