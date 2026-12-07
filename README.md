# مكتبة البابا أثناسيوس الرسولي

The book catalog of the Pope Athanasius library at St. Demiana Church, El Haram. It holds about 7,700 copies (7,400 titles).

**Live site:** https://felo05.github.io/Saint_Athanasius_Library/

The site is one static page on GitHub Pages. It has no server and no database: the page reads the book list from `data.csv`. It works on phones, can be installed to the home screen, and works offline once it has been opened.

## Features

- **Search** in every column or in one column.
  - Spelling differences are ignored: أ/ا, ة/ه, ى/ي and tashkeel.
  - Words can be in any order.
  - Matching words are highlighted.
  - Small typos are forgiven when nothing matches exactly: "اثناسيس" finds "أثناسيوس".
- **Suggestions** while you type. Pick one to list that author's, publisher's or series' books.
- **Copies** of the same book show as one card. The book's details list where each copy is shelved.
- **Filters:** category letter, book category, decade of publication, favorites and reading list.
- **Favorites and reading list** (♡ / 🔖). They're saved on the phone; no account is needed.
  - Show one of them from the filter panel, then share it as text (e.g. on WhatsApp to the librarian) or print it with each book's shelf.
- **Statistics page** (📊): top authors, categories, publishers, series, and books per decade.
- **Shareable links:**
  - The search and filters are kept in the address, so a reload or a copied link shows the same results.
  - The share button in a book's details sends a link to that book.
  - "↗ مشاركة النتائج" under the search shares a link to the current results.
- **Digits:** numbers can be shown as 123 or ١٢٣ (in the filter panel).
- **Dark mode:** follows the phone's setting, or switch with 🌙.

## Adding or editing books

1. Open `data.csv` in Excel and add the new books at the bottom. Keep the same columns, and leave **رقم** empty for new books.
2. Save as **CSV UTF-8 (Comma delimited)**.
3. Run the clean-up script. It fixes spacing, spelling variants, part numbers, shelf codes and Excel's date mix-ups (`1-15` → `15-Jan`):
   ```
   python3 tools/normalize_data.py
   ```
   Every change it made is listed in `data-cleanup-report.csv`, which you can open in Excel. It is safe to run any number of times.
   It also updates the book count shown in the link preview (WhatsApp, Facebook) in `index.html`.
4. Commit and push `data.csv` (and `index.html` if the script changed it). Don't commit the report.

After each push, the **Check book data** GitHub Action runs `tools/normalize_data.py --check`.

- If it fails, run step 3 and push again. It also fails when the link-preview count is out of date.
- Rows that need a human look, such as a missing title or an impossible year, show up as warnings.

### Columns

| Column | Meaning |
|---|---|
| رقم | Permanent book number, filled in by the clean-up script. Favorites and shared links use it, so they keep working when a title or author is corrected. Never edit, reuse or renumber it. |
| م. رف / م. مجموعة / م. التصنيف / التصنيف | Where the copy is on the shelves. التصنيف is the letter أ / ب / ج / د. |
| اسم الكتاب | Title. Don't repeat the part number here. |
| الجزء | Part number(s), e.g. `1` or `1، 2`. |
| السلسلة | Series. |
| لقب المؤلف / اسم المؤلف | Author's title and name. Separate several people with `، `. |
| لقب المترجم / اسم المترجم | Translator's title and name. |
| الناشر / سنة النشر / الطبعة | Publisher, year, edition. |
| تصنيف الكتاب | Subject category. |

## Running it locally

The page has to be served over HTTP; opening the file directly doesn't work.

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app: page, styles and code. |
| `data.csv` | The book list. Saved as UTF-8 with BOM and Windows line endings. |
| `sw.js` | Offline support. Bump `CACHE_NAME` when changing `index.html`. |
| `manifest.json`, `icons/` | Home-screen app and link preview. |
| `vendor/papaparse.min.js` | CSV reader (PapaParse 5.4.1, MIT), kept here so the site doesn't depend on a CDN. |
| `tools/normalize_data.py` | Data clean-up and check. |
| `.github/workflows/check-data.yml` | Runs the check on every push. |
