# makefun-national-stats

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/xuqian193/makefun-national-stats/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/xuqian193/makefun-national-stats/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

NationScope — explore population, GDP, GDP per capita, life expectancy, urban share, fertility and age structure for 30 countries, from World Bank World Development Indicators (reference year 2024), in a fully offline static site: country profiles with 2000–2024 population and GDP trend charts, sortable rankings, and side-by-side comparison of up to three countries.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop or phone browser. No build step, no network request: every script, stylesheet and data file ships under `app/`.

## What is inside

- `app/index.html` — the single page; all views are hash routes (`#/`, `#/rankings`, `#/compare`, `#/country/IND`, `#/about`)
- `app/data.js` — 30 countries, 2024 World Bank WDI figures plus 2000–2024 population and GDP series, with sources noted in the file
- `app/views.js` — home, rankings, country profile, compare and sources pages
- `app/charts.js` — hand-rolled SVG line, bar and age-structure charts (no chart library)
- `app/format.js` — number formatting; `app/main.js` — the hash router
- `main.ts` — the make.fun entry program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the site in a browser (desktop and phone)

---

<sub>Entered on [make.fun](https://make.fun/?ref=xuqian193&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
