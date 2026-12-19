# Словник моделі: музичний альбом

Модуль `js/data.js` експортує масив `albums`. Кожен елемент описує один альбом.

| Поле | Тип | Обов'язкове | Вбудовані обмеження HTML | Власні правила JS | Опис |
|---|---|---|---|---|---|
| `id` | string | так | `hidden` | — | Унікальний ідентифікатор (`a1`, `a2`, …) |
| `title` | string | так | `required`, `minlength="2"`, `maxlength="100"` | Довжина після `trim()` 2–100; унікальність із `normalize()` (окрім `context.currentId`) | Назва альбому |
| `catalogCode` | string | так (форма) | `required`, `pattern="[A-Z]{2}-\d{3}"` | Пояснення формату через `data-pattern-message` | Код релізу (наприклад, `AL-001`) |
| `artist` | string | так | `required`, `minlength="2"`, `maxlength="80"` | Довжина після `trim()` 2–80 | Виконавець |
| `genre` | string | так | `required` (`<select>`) | — | Ключ жанру (`alt-rock`, `pop-rock`, `hip-hop`, `electronic`) |
| `genreLabel` | string | так | — | — | Назва жанру для показу |
| `releaseYear` | number | так (форма) | `required`, `type="number"`, `min="1950"`, `max="2026"`, `step="1"` | Не пізніше `context.currentYear` | Рік випуску |
| `trackCount` | number | так | `required`, `type="number"`, `min="1"`, `max="99"`, `step="1"` | Ціле число 1–99 | Кількість треків у виданні |
| `totalDuration` | string | так (форма) | `required`, `pattern="\d+:\d{2}"` | Секунд не більше 59 (`validateDurationSeconds`) | Сумарна тривалість (`мм:сс`) |
| `releaseDate` | string | так | `required`, `type="date"`, `min="1950-01-01"`, `max="2026-12-31"` | Не пізніше `context.today`; рік дати збігається з `releaseYear` | Дата виходу (`РРРР-ММ-ДД`) |
| `price` | number | ні (форма) | `type="number"`, `min="1"`, `max="50000"`, `step="1"` | Порожнє значення → `null` | Орієнтовна ціна платівки в гривнях |
| `inStock` / `inFavorites` | boolean | ні | `type="checkbox"` | `formData.has(...)` | Чи є альбом у наявності / вибраній колекції |
| `description` | string | ні | `maxlength="500"` | Якщо непорожній — не більше 500 після `trim()` | Опис альбому |
| `image` | string | так | — | — | Базова назва файлів обкладинки в `assets/img` |
| `imageAlt` | string | так | — | — | Альтернативний текст обкладинки |
| `tracks` | array | так | — | — | Трекліст `{ number, title, duration }` |

## Поля форми відгуку (`details.html`)

| Поле | Обов'язкове | Вбудовані обмеження HTML | Власні правила JS |
|---|---|---|---|
| `reviewerName` | так | `required`, `minlength="2"`, `maxlength="60"` | Довжина після `trim()` 2–60 |
| `reviewerEmail` | так | `required`, `type="email"` | Повідомлення для порожнього значення та формату |
| `reviewerPhone` | ні | `type="tel"`, `pattern="\+380\d{9}"` | Перевіряється лише якщо заповнено |
| `rating` | так | `type="radio"`, `required` | Група перемикачів («Оберіть оцінку») |
| `favoriteTrack` | так | `required` (`<select>`) | — |
| `comment` | ні | `minlength="10"`, `maxlength="500"` | Якщо заповнено — після `trim()` від 10 до 500 символів |
| `agreeRules` | так | `type="checkbox"`, `required` | Повідомлення з поясненням згоди |
