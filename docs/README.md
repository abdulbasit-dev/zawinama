# Source files

The originals behind `public/data.json` and `public/map/`. **The files in `lists/` are not in git**: this repository is public and some lists carry lottery codes, spouse names and marital status. Keep a copy somewhere safe. The maps are included.

| List file | What it is | Rows on the site | `l` | Areas |
|---|---|---|---|---|
| lists/01-*.xlsx, 01-extra-pages.pdf | First lists, by ministry | 28,075 | 0 | بەرحوشتر 2، شاخۆڵان 2، شیوەڕەش، گاینج، گردەشێر |
| lists/02-phase-6-gird-araq.pdf | Phase six | 5,568 | 1 | گرد عرق 1 و 2 |
| lists/03-phase-4.pdf | Phase four | 3,305 | 2 | جەژنیکان - شاکار، سەیدان A و B، خەرابەدراو |
| lists/04-second-batch.pdf | Second batch | 13,451 | 3 | خەرابەدراو، سەیدان A و B، دارەبەن |
| lists/05-daratu.pdf | Daratu municipality | 2,720 | 0 | دارەتوو |
| lists/06-phase-3.pdf | Phase three | 5,198 | 4 | بەرحوشتر، گردەچاڵ، جەژنیکان |
| lists/07-phase-5-shakar-2.pdf | Phase five | 1,730 | 5 | شاکار 2 |
| lists/08-phase-7-jazhnikan.pdf | Phase seven | 3,161 | 6 | جەژنیکان - ابابکر |
| lists/09-phase-8-zhena-shakholan.pdf | Phase eight (one row marked to be crossed out is left off) | 8,609 | 7 | ژێنە، شاخۆڵان |
| lists/10-ankawa.pdf | Ankawa employees | 1,148 | 8 | بەرحوشتر |

| Map file | Folder | Area |
|---|---|---|
| maps/gird-araq-1.pdf | public/map/1 | گرد عرق 1 |
| maps/gird-araq-2.pdf | public/map/2 | گرد عرق 2 |
| maps/daratu.pdf | public/map/3 | دارەتوو |
| maps/kharabadraw.pdf | public/map/4 | خەرابەدراو |
| maps/saidan-b.pdf | public/map/5 | سەیدان B |
| maps/darabain.pdf | public/map/6 | دارەبەن |

## Adding a new list or map

1. Save the file here with the next number (`11-...`).
2. Append rows to `public/data.json` as `[serial, name, ministry, plot, area, l]`; add the list name to `l` if it is new.
3. Check the names against the PDF pages: several of these PDFs use fonts that lose or split letters.
4. Never publish lottery codes, spouse names or marital status.
5. For a map, add tiles and `plots.json` under `public/map/N/` and an entry in `src/maps.js`.
