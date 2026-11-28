// NationScope views — every page rendered from data.js, no network.
import { COUNTRIES, WORLD, YEAR } from './data.js';
import { fmtInt, fmtPop, fmtPopShort, fmtMoney, fmtMoneyShort, fmtUsd, fmtPct, fmtYears, esc } from './format.js';
import { lineChart, groupedBars, ageBars } from './charts.js';

const byCode = (code) => COUNTRIES.find((c) => c.code === code);
const density = (c) => c.pop / c.area;
const worldShare = (c) => (c.pop / WORLD.population) * 100;
const gdpShare = (c) => (c.gdpB / WORLD.gdpB) * 100;

function rankOf(code, key, desc = true) {
  const sorted = [...COUNTRIES].sort((a, b) => (desc ? b[key] - a[key] : a[key] - b[key]));
  return sorted.findIndex((c) => c.code === code) + 1;
}

function topBy(key, n) {
  return [...COUNTRIES].sort((a, b) => b[key] - a[key]).slice(0, n);
}

function barList(items, valueText, barValue, max, cls = '') {
  return items.map((c, i) => `
    <div class="bar-row">
      <span class="nm"><span class="rank-num">${i + 1}.</span> <a href="#/country/${c.code}">${esc(c.name)}</a></span>
      <span class="bar-track"><span class="bar-fill ${cls}" style="display:block;width:${Math.max(2, (barValue(c) / max) * 100).toFixed(1)}%"></span></span>
      <span class="val">${valueText(c)}</span>
    </div>`).join('');
}

function chip(c) {
  return `<a class="chip" href="#/country/${c.code}" data-name="${esc(c.name.toLowerCase())}" data-code="${c.code.toLowerCase()}">${esc(c.name)}<span class="code">${c.code}</span></a>`;
}

let rerender = () => {};
export function setRerender(fn) { rerender = fn; }

// Rankings sort state lives in the URL (?by=…&dir=asc|desc) so a sort is a
// linkable view and a header click never fights the router.
export function sortRankings(key) {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const curBy = params.get('by') || 'pop';
  const curDir = params.get('dir') || 'desc';
  // "#" sorts by rank: population descending is the rank order (rank 1 first).
  // It always forces that order — never toggles — so clicking "#" always
  // lands on population-descending (India first), whatever the current sort.
  if (key === 'rank') {
    params.set('by', 'pop');
    params.set('dir', 'desc');
    location.hash = '#/rankings?' + params.toString();
    return;
  }
  if (key === curBy) params.set('dir', curDir === 'desc' ? 'asc' : 'desc');
  else { params.set('by', key); params.set('dir', key === 'name' ? 'asc' : 'desc'); }
  location.hash = '#/rankings?' + params.toString();
}

// ---- Home ----
export function homeView(q) {
  const term = (q || '').trim().toLowerCase();
  const shown = term ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(term) || c.code.toLowerCase() === term) : COUNTRIES;
  const topPop = topBy('pop', 10);
  const topGdp = topBy('gdpB', 10);
  const regions = {};
  for (const c of COUNTRIES) (regions[c.region] ??= []).push(c);
  const regionOrder = ['Asia', 'Europe', 'Africa', 'North America', 'South America', 'Oceania'];

  return `
  <section class="hero">
    <p class="kicker">National statistics · reference year ${YEAR}</p>
    <h1>How big is a country, really?</h1>
    <p class="lede">Population, GDP, life expectancy, cities and age structure for the 50 most
    populous countries — the ones that hold most of humanity and most of the world economy —
    from the World Bank's World Development Indicators. Search a country, rank them all, or put two side by side.</p>
    <div class="search-big">
      <label class="visually-hidden" for="bigq">Search countries</label>
      <input id="bigq" type="search" placeholder="Try “Japan”, “Nigeria”, “Brazil”… " value="${esc(q || '')}" autocomplete="off">
      <button class="btn" type="button" data-action="big-search">Search</button>
    </div>
    <div class="stat-tiles">
      <div class="tile"><div class="num">${fmtPop(WORLD.population)}</div><div class="lbl">people on Earth, ${YEAR}</div><div class="sub">World Bank WDI</div></div>
      <div class="tile"><div class="num">${fmtMoney(WORLD.gdpB)}</div><div class="lbl">world GDP, ${YEAR}</div><div class="sub">current US$, World Bank</div></div>
      <div class="tile"><div class="num">${fmtYears(WORLD.life)}</div><div class="lbl">world life expectancy</div><div class="sub">at birth, ${YEAR}</div></div>
      <div class="tile"><div class="num">50</div><div class="lbl">countries covered</div><div class="sub">${fmtPct(COUNTRIES.reduce((s, c) => s + c.pop, 0) / WORLD.population * 100, 0)} of world population</div></div>
    </div>
  </section>

  <div class="grid2">
    <section class="card">
      <h2>Most people</h2>
      <p class="hint">Population, ${YEAR}. India passed China in 2023.</p>
      ${barList(topPop, (c) => fmtPopShort(c.pop), (c) => c.pop, topPop[0].pop)}
      <p style="margin-top:12px"><a href="#/rankings?by=pop">See all 50 ranked →</a></p>
    </section>
    <section class="card">
      <h2>Biggest economies</h2>
      <p class="hint">GDP, nominal, current US$, ${YEAR}.</p>
      ${barList(topGdp, (c) => fmtMoneyShort(c.gdpB), (c) => c.gdpB, topGdp[0].gdpB, 'amber')}
      <p style="margin-top:12px"><a href="#/rankings?by=gdpB">See all 50 ranked →</a></p>
    </section>
  </div>

  <section class="card">
    <h2>Browse all countries</h2>
    <p class="hint" id="browse-count">${term ? `${shown.length} match${shown.length === 1 ? '' : 'es'} for “${esc(q)}”` : 'Fifty countries, six regions. Pick one for its full profile.'}</p>
    <div class="chip-list" id="chip-list">
      ${regionOrder.map((r) => {
        const list = (regions[r] || []).filter((c) => shown.includes(c));
        return list.length ? `<div style="width:100%"><strong>${r}</strong><div class="chip-list">${list.map(chip).join('')}</div></div>` : '';
      }).join('')}
    </div>
    ${term && shown.length === 0 ? `<p class="empty">No country matches “${esc(q)}”. Try a different spelling — the site covers 50 countries.</p>` : ''}
  </section>

  <section class="card">
    <h2>Three things to try</h2>
    <p><strong>1. Rank them.</strong> <a href="#/rankings">Rankings</a> sorts all 50 countries by any
    indicator — longest-lived, most urban, fastest-growing.</p>
    <p><strong>2. Compare.</strong> <a href="#/compare">Compare</a> puts up to three countries
    side by side, indicator by indicator.</p>
    <p><strong>3. Read a profile.</strong> Every country page shows its 2000–${YEAR} population and GDP
    trends, its age structure and where it ranks on each measure.</p>
  </section>`;
}

// ---- Rankings ----
const INDICATORS = [
  ['pop', 'Population'],
  ['gdpB', 'GDP (US$)'],
  ['gdppc', 'GDP per capita'],
  ['life', 'Life expectancy'],
  ['urban', 'Urban share'],
  ['fertility', 'Fertility rate'],
  ['growth', 'GDP growth'],
];

export function rankingsView(by, dir) {
  const key = (INDICATORS.some(([k]) => k === by) || by === 'density' || by === 'name') ? by : 'pop';
  const sortDir = dir === 'asc' ? 1 : -1;
  const val = (c) => (key === 'density' ? density(c) : c[key]);
  const rows = [...COUNTRIES].sort((a, b) => {
    if (key === 'name') return a.name.localeCompare(b.name) * sortDir;
    return (val(a) - val(b)) * sortDir || a.name.localeCompare(b.name);
  });

  return `
  <p class="crumb"><a href="#/">Home</a> / Rankings</p>
  <h1>Rankings, ${YEAR}</h1>
  <p class="lede">All 50 countries, sorted by the indicator you pick. Click a column heading to
  flip the order. Figures are World Bank World Development Indicators, ${YEAR}.</p>
  <div class="compare-picks">
    <div class="field"><label for="ind-sel">Rank by</label>
      <select id="ind-sel" data-action="indicator">
        ${INDICATORS.map(([k, label]) => `<option value="${k}" ${k === key ? 'selected' : ''}>${label}</option>`).join('')}
        <option value="density" ${key === 'density' ? 'selected' : ''}>Population density</option>
      </select>
    </div>
  </div>
  <div class="card table-scroll"><table class="data">
    <thead><tr>
      <th><button type="button" data-action="sort" data-key="rank">#</button></th>
      <th><button type="button" data-action="sort" data-key="name">Country</button></th>
      <th><button type="button" data-action="sort" data-key="pop">Population</button></th>
      <th><button type="button" data-action="sort" data-key="gdpB">GDP</button></th>
      <th><button type="button" data-action="sort" data-key="gdppc">GDP / person</button></th>
      <th><button type="button" data-action="sort" data-key="life">Life exp.</button></th>
      <th><button type="button" data-action="sort" data-key="urban">Urban</button></th>
      <th><button type="button" data-action="sort" data-key="fertility">Fertility</button></th>
      <th><button type="button" data-action="sort" data-key="growth">GDP growth</button></th>
      <th><button type="button" data-action="sort" data-key="density">Density</button></th>
    </tr></thead>
    <tbody>
      ${rows.map((c, i) => `<tr>
        <td>${i + 1}</td>
        <td><a href="#/country/${c.code}">${esc(c.name)}</a></td>
        <td>${fmtInt(c.pop)}</td>
        <td>${fmtMoneyShort(c.gdpB)}</td>
        <td>${fmtUsd(c.gdppc)}</td>
        <td>${c.life.toFixed(1)} yrs</td>
        <td>${fmtPct(c.urban)}</td>
        <td>${c.fertility.toFixed(2)}</td>
        <td>${(c.growth > 0 ? '+' : '') + c.growth.toFixed(1)}%</td>
        <td>${fmtInt(density(c))}</td>
      </tr>`).join('')}
    </tbody>
  </table></div>
  <p class="legend">Sorted by ${INDICATORS.find(([k]) => k === key)?.[1] || (key === 'name' ? 'Country name' : 'Population density')} ${sortDir === -1 ? '— highest first' : '— lowest first'}.
  Density is population divided by total area. Source: World Bank WDI, ${YEAR}. Exception: Yemen's GDP,
  GDP per person and GDP growth figures are 2018 — the latest the Bank publishes for Yemen.</p>`;
}

// ---- Country profile ----
export function countryView(code) {
  const c = byCode(code);
  if (!c) return { html: missingView('/country/' + code), title: 'Not found | NationScope' };
  const popRank = rankOf(code, 'pop');
  const gdpRank = rankOf(code, 'gdpB');
  const gdppcRank = rankOf(code, 'gdppc');
  const lifeRank = rankOf(code, 'life');
  const urbanRank = rankOf(code, 'urban');
  const densRank = [...COUNTRIES].sort((a, b) => density(b) - density(a)).findIndex((x) => x.code === code) + 1;
  const lifeDiff = c.life - WORLD.life;
  // Yemen is the one country whose GDP the Bank stops publishing after 2018;
  // gy is the year its GDP figures actually come from (2024 for everyone else).
  const gy = c.gdpYear || YEAR;
  const gdpLast = c.gdpSeries[c.gdpSeries.length - 1];
  const neighbours = [...COUNTRIES].sort((a, b) => b.pop - a.pop)
    .filter((x) => x.code !== code).slice(0, 2);

  const kv = (label, value, rank) => `
    <div class="kv"><dt>${label}</dt><dd>${value}${rank ? `<span class="rank-pill">#${rank} of 50</span>` : ''}</dd></div>`;

  return {
    title: `${c.name} — statistics ${YEAR} | NationScope`,
    html: `
  <p class="crumb"><a href="#/">Home</a> / ${esc(c.region)} / ${esc(c.name)}</p>
  <div class="profile-head"><h1>${esc(c.name)}</h1><span class="region">${esc(c.region)} · ${c.code}</span></div>
  <p class="lede">Country profile, reference year ${YEAR}. All figures are World Bank
  World Development Indicators unless noted.</p>

  <div class="big-stats">
    <div class="tile"><div class="num">${fmtPop(c.pop)}</div><div class="lbl">population — #${popRank} of 50</div><div class="sub">${fmtPct(worldShare(c), 1)} of everyone on Earth</div></div>
    <div class="tile"><div class="num">${fmtMoney(c.gdpB)}</div><div class="lbl">GDP, nominal — #${gdpRank} of 50</div><div class="sub">${fmtPct(gdpShare(c), 1)} of world GDP</div></div>
    <div class="tile"><div class="num">${fmtUsd(c.gdppc)}</div><div class="lbl">GDP per person — #${gdppcRank} of 50</div><div class="sub">current US$, ${gy}${c.gdpYear ? ' (latest available)' : ''}</div></div>
  </div>

  <div class="grid2">
    <section class="card">
      <h2>Population, 2000–${YEAR}</h2>
      <p class="hint">Millions of people. ${c.popSeries[0][1]}M in 2000 → ${c.popSeries[5][1]}M in ${YEAR}.</p>
      ${lineChart(c.popSeries, { unit: 'M', color: '#0e7c6b' })}
    </section>
    <section class="card">
      <h2>GDP, 2000–${gdpLast[0]}</h2>
      <p class="hint">Billions of current US$. ${fmtMoney(c.gdpSeries[0][1])} in 2000 → ${fmtMoney(gdpLast[1])} in ${gdpLast[0]}.${c.gdpYear ? ' The World Bank publishes no later GDP for this country.' : ''}</p>
      ${lineChart(c.gdpSeries, { unit: '$B', color: '#e8a13a' })}
    </section>
  </div>

  <section class="card">
    <h2>Who lives there</h2>
    ${ageBars(c.age014, c.age65)}
    <p class="hint" style="margin-top:10px">Age structure: ${fmtPct(c.age014)} are under 15,
    ${fmtPct(c.age65)} are 65 or older. Life expectancy at birth is ${fmtYears(c.life)} —
    ${lifeDiff >= 0 ? fmtYears(Math.abs(lifeDiff)) + ' above' : fmtYears(Math.abs(lifeDiff)) + ' below'} the world average of ${fmtYears(WORLD.life)}.</p>
  </section>

  <section class="card">
    <h2>All indicators, ${YEAR}</h2>
    <dl>
      ${kv('Population', fmtInt(c.pop), popRank)}
      ${kv('Population density', `${fmtInt(density(c))} <span class="unit">people / km²</span>`, densRank)}
      ${kv('Total area', `${fmtInt(c.area)} <span class="unit">km²</span>`, null)}
      ${kv('GDP, nominal', fmtMoney(c.gdpB), gdpRank)}
      ${kv('GDP per person', fmtUsd(c.gdppc), gdppcRank)}
      ${kv('GDP growth, ' + gy, (c.growth > 0 ? '+' : '') + c.growth.toFixed(1) + '%', null)}
      ${kv('Life expectancy at birth', fmtYears(c.life), lifeRank)}
      ${kv('Urban population', fmtPct(c.urban), urbanRank)}
      ${kv('Fertility rate', c.fertility.toFixed(2) + ' <span class="unit">children per woman</span>', null)}
      ${kv('Aged 0–14', fmtPct(c.age014), null)}
      ${kv('Aged 65+', fmtPct(c.age65), null)}
    </dl>
    <p class="hint">Ranks are among the 50 countries this site covers. Density is population
    divided by total area. Source: World Bank WDI, ${YEAR}.${c.gdpYear ? ` Exception: this country's GDP, GDP per person and GDP growth figures are ${c.gdpYear} — the latest year the World Bank publishes for it.` : ''}</p>
  </section>

  <div class="callout">
    <h3>In context</h3>
    <p>${esc(c.name)} is the ${ordinal(popRank)} most populous of the 50 countries here and has the
    ${ordinal(gdpRank)} largest economy among them. ${c.life >= WORLD.life ? 'People there live longer than the world average.' : 'Life expectancy there is below the world average.'}
    ${fmtPct(c.urban)} of its people live in towns and cities, against a world that is about 58% urban.</p>
    <p><a href="#/compare?a=${c.code}&b=${neighbours[0].code}&c=${neighbours[1].code}" style="color:#f2c14e">Compare ${esc(c.name)} with ${esc(neighbours[0].name)} and ${esc(neighbours[1].name)} →</a></p>
  </div>

  <p class="note"><strong>A note on the numbers.</strong> These are estimates. The World Bank revises
  past values when countries revise their accounts, and national statistics offices sometimes publish
  different totals — for example, census counts can differ from UN-based estimates by several million.
  Treat each figure as the best comparable estimate for ${YEAR}, not as a headcount.</p>`,
  };
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// ---- Compare ----
const COMPARE_ROWS = [
  ['pop', 'Population', (c) => fmtPop(c.pop), (a, b) => a.pop - b.pop],
  ['gdpB', 'GDP, nominal', (c) => fmtMoney(c.gdpB), (a, b) => a.gdpB - b.gdpB],
  ['gdppc', 'GDP per person', (c) => fmtUsd(c.gdppc), (a, b) => a.gdppc - b.gdppc],
  ['life', 'Life expectancy', (c) => fmtYears(c.life), (a, b) => a.life - b.life],
  ['urban', 'Urban share', (c) => fmtPct(c.urban), (a, b) => a.urban - b.urban],
  ['fertility', 'Fertility rate', (c) => c.fertility.toFixed(2), (a, b) => a.fertility - b.fertility],
  ['growth', 'GDP growth', (c) => (c.growth > 0 ? '+' : '') + c.growth.toFixed(1) + '%', (a, b) => a.growth - b.growth],
  ['density', 'Density (people/km²)', (c) => fmtInt(density(c)), (a, b) => density(a) - density(b)],
];

export function compareView(params) {
  const pick = (key, fallback) => {
    const v = (params.get(key) || '').toUpperCase();
    return byCode(v) ? v : fallback;
  };
  const a = pick('a', 'IND');
  const b = pick('b', 'CHN');
  const cc = pick('c', 'USA');
  const chosen = [a, b, cc].map(byCode).filter((x, i, arr) => x && arr.indexOf(x) === i);
  const options = (selected) => COUNTRIES.map((c) =>
    `<option value="${c.code}" ${c.code === selected ? 'selected' : ''}>${esc(c.name)}</option>`).join('');

  const table = chosen.length >= 2 ? `
  <div class="card table-scroll"><table class="data">
    <thead><tr><th>Indicator (${YEAR})</th>${chosen.map((c) => `<th><a href="#/country/${c.code}">${esc(c.name)}</a></th>`).join('')}</tr></thead>
    <tbody>
      ${COMPARE_ROWS.map(([key, label, fmt, cmp]) => {
        const best = [...chosen].sort(cmp).pop();
        return `<tr><td>${label}</td>${chosen.map((c) =>
          `<td class="${c === best ? 'winner' : ''}">${fmt(c)}${c === best ? ' ●' : ''}</td>`).join('')}</tr>`;
      }).join('')}
    </tbody>
  </table></div>
  <p class="legend">● marks the highest value in each row. “Highest” is not always “best” —
  for fertility and density it is just the largest number. Source: World Bank WDI, ${YEAR}.${chosen.some((c) => c.gdpYear) ? ` Yemen's GDP figures are ${chosen.find((c) => c.gdpYear).gdpYear}, the latest the World Bank publishes.` : ''}</p>
  <div class="grid2">
    <section class="card"><h3>Population (millions)</h3>
      ${groupedBars(chosen.map((c) => c.name), [{ label: 'Population', values: chosen.map((c) => +(c.pop / 1e6).toFixed(1)) }], { colors: ['#0e7c6b'] })}
    </section>
    <section class="card"><h3>GDP per person (US$)</h3>
      ${groupedBars(chosen.map((c) => c.name), [{ label: 'GDP / person', values: chosen.map((c) => c.gdppc) }], { colors: ['#e8a13a'] })}
    </section>
  </div>` : `<p class="empty">Pick at least two different countries to compare.</p>`;

  return `
  <p class="crumb"><a href="#/">Home</a> / Compare</p>
  <h1>Compare countries</h1>
  <p class="lede">Pick up to three countries. Every indicator is from the same source and the
  same year (${YEAR}), so the comparison is apples to apples.</p>
  <div class="compare-picks">
    <div class="field"><label for="cmp-a">Country A</label><select id="cmp-a" data-action="compare" data-slot="a">${options(a)}</select></div>
    <div class="field"><label for="cmp-b">Country B</label><select id="cmp-b" data-action="compare" data-slot="b">${options(b)}</select></div>
    <div class="field"><label for="cmp-c">Country C</label><select id="cmp-c" data-action="compare" data-slot="c">${options(cc)}</select></div>
  </div>
  ${table}
  <p style="margin-top:16px"><a class="btn ghost" href="#/rankings">Or rank all 50 →</a></p>`;
}

// ---- About ----
export function aboutView() {
  return `
  <p class="crumb"><a href="#/">Home</a> / Sources &amp; methods</p>
  <h1>Sources &amp; methods</h1>
  <p class="lede">Where every number comes from, what each one means, and what this site does not do.</p>

  <section class="card">
    <h2>Sources</h2>
    <ul class="src-list">
      <li><strong>World Bank, World Development Indicators (WDI)</strong> — the single source for
      every indicator on this site, retrieved 28 November 2026 from api.worldbank.org (data last
      updated by the Bank on 11 November 2026). Reference year <strong>2024</strong> throughout.</li>
      <li>Population, total — <code>SP.POP.TOTL</code></li>
      <li>GDP, current US$ — <code>NY.GDP.MKTP.CD</code>; GDP per capita — <code>NY.GDP.PCAP.CD</code>;
      GDP growth, annual % — <code>NY.GDP.MKTP.KD.ZG</code></li>
      <li>Life expectancy at birth, total (years) — <code>SP.DYN.LE00.IN</code></li>
      <li>Urban population (% of total) — <code>SP.URB.TOTL.IN.ZS</code></li>
      <li>Fertility rate, total (births per woman) — <code>SP.DYN.TFRT.IN</code></li>
      <li>Population ages 0–14 and 65+ (% of total) — <code>SP.POP.0014.TO.ZS</code>, <code>SP.POP.65UP.TO.ZS</code></li>
      <li>World totals: population 8,140,897,523; GDP $111.67 trillion; life expectancy 73.5 years (WDI, 2024).</li>
      <li>Coverage: the 50 most populous countries in the world (World Bank, 2024) — from India
      (1.45 billion people) to Côte d'Ivoire (31.9 million). Together they hold 86% of world
      population (7.04 billion of 8.14 billion people).</li>
      <li>Yemen is the one exception to the 2024 reference year: the World Bank publishes no GDP
      for Yemen after 2018, so Yemen's GDP, GDP per capita and GDP growth are 2018 figures
      ($21.6 billion, $634 per person, +0.8%). Every other Yemen figure is 2024, and every
      other country's figures are 2024 throughout.</li>
      <li>Total area in km² uses standard published figures (land plus inland water); density is
      population divided by that area.</li>
    </ul>
  </section>

  <section class="card">
    <h2>Definitions</h2>
    <dl>
      <div class="kv"><dt>GDP, nominal</dt><dd>The market value of all final goods and services produced in a year, in current US dollars at market exchange rates. It is not adjusted for cost of living — that is what PPP measures.</dd></div>
      <div class="kv"><dt>GDP per person</dt><dd>GDP divided by mid-year population. Averages hide distribution: a high average can sit beside deep poverty.</dd></div>
      <div class="kv"><dt>Life expectancy at birth</dt><dd>How long a newborn would live if this year's death rates at every age stayed fixed for their whole life. A summary of current mortality, not a forecast.</dd></div>
      <div class="kv"><dt>Urban share</dt><dd>The share of people living in areas each country defines as urban. Definitions differ by country, so small gaps mean little.</dd></div>
      <div class="kv"><dt>Fertility rate</dt><dd>Children a woman would have if she lived through her childbearing years at this year's age-specific birth rates. 2.1 is roughly replacement in low-mortality countries.</dd></div>
      <div class="kv"><dt>Ranks “of 50”</dt><dd>Each rank is among the 50 countries this site covers — not among all ~200 countries in the world.</dd></div>
    </dl>
  </section>

  <section class="card">
    <h2>What this site does not do</h2>
    <p>No live data: everything ships with the page, so it works offline and the numbers are frozen
    at the retrieval date above. No forecasts: 2025 and later values are not shown. No league table
    of “best country”: a single number never captures a place, and the compare page marks the largest
    value, not the best one.</p>
    <p>Figures are rounded for reading; ranks and shares are computed from the unrounded values.
    The World Bank revises past values when countries revise their accounts, so a figure checked
    later may differ slightly.</p>
  </section>`;
}

export function missingView(path) {
  return `
  <section class="card">
    <h1>Page not found</h1>
    <p>There is no page at <code>${esc(path)}</code> on this site.</p>
    <p><a class="btn" href="#/">Back to Home</a> <a class="btn ghost" href="#/rankings">Rankings</a></p>
  </section>`;
}

// ---- Page-level event wiring (called once from main.js) ----
export function bindApp(onNavigate) {
  const app = document.getElementById('app');
  app.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    if (el.dataset.action === 'sort') {
      sortRankings(el.dataset.key);
    }
    if (el.dataset.action === 'big-search') {
      const input = document.getElementById('bigq');
      const term = input ? input.value.trim() : '';
      location.hash = term ? '#/?q=' + encodeURIComponent(term) : '#/';
    }
  });
  app.addEventListener('input', (event) => {
    if (event.target.id === 'bigq') {
      const term = event.target.value.trim().toLowerCase();
      const chips = document.querySelectorAll('#chip-list .chip');
      let visible = 0;
      chips.forEach((chipEl) => {
        const show = !term || chipEl.dataset.name.includes(term) || chipEl.dataset.code === term;
        chipEl.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      const count = document.getElementById('browse-count');
      if (count) count.textContent = term ? `${visible} matching countr${visible === 1 ? 'y' : 'ies'} — press Search to keep this filter` : 'Fifty countries, six regions. Pick one for its full profile.';
    }
  });
  app.addEventListener('change', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    if (el.dataset.action === 'indicator') {
      location.hash = '#/rankings?by=' + el.value + '&dir=desc';
    }
    if (el.dataset.action === 'compare') {
      const params = new URLSearchParams(location.hash.split('?')[1] || '');
      params.set(el.dataset.slot, el.value);
      location.hash = '#/compare?' + params.toString();
    }
  });
  app.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.id === 'bigq') {
      event.preventDefault();
      const term = event.target.value.trim();
      location.hash = term ? '#/?q=' + encodeURIComponent(term) : '#/';
    }
  });
  void onNavigate;
}
