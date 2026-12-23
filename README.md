# 11+ puzzle practice

Practice puzzles for the 11+: shape puzzles (most like the examples, odd one out, shape analogies) and word and number puzzles (missing letter, number sequences, word analogies, compound words). Every puzzle is generated fresh, with feedback that explains the rule. Word and number puzzles have three difficulty levels that adjust automatically.

One self-contained `index.html`, compiled to ES5 so it runs on older iPads. Served with GitHub Pages from the `main` branch. Progress is saved in the browser's localStorage (`nvr-progress-v1`).

## Editing

Edit the files in `src/`, then rebuild `index.html`:

    cd src && npm install && npm run build

- `src/shapes.js`: shape puzzle generators (the `RULES` registry)
- `src/verbal.js`: word and number puzzle generators
- `src/bank.json`: letter-bridge and compound-word banks, made by `src/make_word_banks.py` (Python, needs `wordfreq`, `english-words`, `pronouncing`) and checked so only one answer works
- `src/app.js`: page logic; `src/page.html`: layout and styles
