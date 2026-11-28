// Small hand-rolled SVG charts for NationScope — no chart library, no network.
// Every chart is pure SVG built from the data, so it renders offline and stays
// crisp at any size.

function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const m = v / p;
  const step = m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10;
  return step * p;
}

// Horizontal bar list is done in HTML (views.js). This module draws:
//  - lineChart(points, opts): points = [[year, value], ...]
//  - groupedBars(series, opts): series = [{label, values:[...]}, ...] over categories
//  - ageBars(young, working, old): 100% stacked age-structure bar

export function lineChart(points, { width = 640, height = 260, color = '#0e7c6b', unit = '', decimals = 0 } = {}) {
  const padL = 58, padR = 12, padT = 12, padB = 28;
  const vals = points.map((p) => p[1]);
  const max = niceMax(Math.max(...vals));
  const min = 0;
  const x = (i) => padL + (i * (width - padL - padR)) / Math.max(1, points.length - 1);
  const y = (v) => padT + (1 - (v - min) / (max - min)) * (height - padT - padB);
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${y(0).toFixed(1)} L${x(0).toFixed(1)},${y(0).toFixed(1)} Z`;
  const grid = [0, 0.5, 1].map((f) => {
    const v = min + (max - min) * f;
    const yy = y(v);
    return `<line x1="${padL}" y1="${yy}" x2="${width - padR}" y2="${yy}" stroke="#e5ddc6" stroke-width="1"/>` +
      `<text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#67798f">${fmtAxis(v, unit, decimals)}</text>`;
  }).join('');
  const dots = points.map((p, i) =>
    `<circle cx="${x(i)}" cy="${y(p[1])}" r="3.5" fill="${color}"><title>${p[0]}: ${fmtAxis(p[1], unit, decimals)}</title></circle>`).join('');
  const labels = points.map((p, i) =>
    `<text x="${x(i)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#67798f">${p[0]}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Line chart">
    ${grid}<path d="${area}" fill="${color}" opacity="0.12"/>
    <path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${labels}</svg>`;
}

function fmtAxis(v, unit, decimals) {
  if (v === 0) return '0';
  if (unit === '$B') return v >= 1000 ? '$' + (v / 1000).toFixed(1) + 'T' : '$' + Math.round(v) + 'B';
  if (unit === 'M') return Math.round(v) + 'M';
  return v.toFixed(decimals);
}

export function groupedBars(categories, series, { width = 640, height = 280, colors = ['#0e7c6b', '#e8a13a', '#2e6da8'] } = {}) {
  const padL = 46, padR = 10, padT = 26, padB = 30;
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)));
  const groupW = (width - padL - padR) / categories.length;
  const barW = Math.min(26, (groupW - 14) / series.length);
  const y = (v) => padT + (1 - v / max) * (height - padT - padB);
  const grid = [0, 0.5, 1].map((f) => {
    const v = max * f;
    const yy = y(v);
    return `<line x1="${padL}" y1="${yy}" x2="${width - padR}" y2="${yy}" stroke="#e5ddc6"/>` +
      `<text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#67798f">${Math.round(v)}</text>`;
  }).join('');
  let bars = '';
  categories.forEach((cat, ci) => {
    series.forEach((s, si) => {
      const v = s.values[ci];
      const bx = padL + ci * groupW + (groupW - barW * series.length) / 2 + si * barW;
      bars += `<rect x="${bx.toFixed(1)}" y="${y(v).toFixed(1)}" width="${barW - 2}" height="${(height - padB - y(v)).toFixed(1)}" rx="2" fill="${colors[si % colors.length]}"><title>${s.label} — ${cat}: ${v}</title></rect>`;
    });
    bars += `<text x="${padL + ci * groupW + groupW / 2}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#67798f">${cat}</text>`;
  });
  const legend = series.map((s, si) =>
    `<g transform="translate(${padL + si * 130}, 8)"><rect width="12" height="12" rx="3" fill="${colors[si % colors.length]}"/><text x="17" y="11" font-size="12" fill="#3d5069">${s.label}</text></g>`).join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart">${grid}${bars}${legend}</svg>`;
}

// 100% stacked bar for age structure: [0–14, 15–64, 65+]
export function ageBars(young, old) {
  const working = Math.max(0, 100 - young - old);
  const segs = [
    { v: young, c: '#e8a13a', label: `Aged 0–14: ${young.toFixed(1)}%` },
    { v: working, c: '#0e7c6b', label: `Aged 15–64: ${working.toFixed(1)}%` },
    { v: old, c: '#2e6da8', label: `Aged 65+: ${old.toFixed(1)}%` },
  ];
  let x = 0;
  const rects = segs.map((s) => {
    const w = s.v;
    const r = `<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="26" fill="${s.c}"><title>${s.label}</title></rect>`;
    x += w;
    return r;
  }).join('');
  const legend = segs.map((s) =>
    `<span style="display:inline-flex;align-items:center;gap:6px;margin-right:16px;font-size:.88rem">
      <span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${s.c}"></span>${s.label}</span>`).join('');
  return `<svg viewBox="0 0 100 26" preserveAspectRatio="none" style="width:100%;height:26px;display:block" role="img" aria-label="Age structure">${rects}</svg>
    <div style="margin-top:8px">${legend}</div>`;
}
