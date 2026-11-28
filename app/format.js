// Number formatting for NationScope. All figures are shown rounded; the raw
// values live in data.js so a reader can check them against the source.

export function fmtInt(n) {
  return Math.round(n).toLocaleString('en-US');
}

export function fmtPop(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + ' billion';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + ' million';
  return fmtInt(n);
}

export function fmtPopShort(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(0) + 'M';
  return fmtInt(n);
}

export function fmtMoney(billions) {
  if (billions >= 1000) return '$' + (billions / 1000).toFixed(2) + ' trillion';
  return '$' + billions.toFixed(0) + ' billion';
}

export function fmtMoneyShort(billions) {
  if (billions >= 1000) return '$' + (billions / 1000).toFixed(2) + 'T';
  if (billions >= 1) return '$' + billions.toFixed(0) + 'B';
  return '$' + (billions * 1000).toFixed(0) + 'M';
}

export function fmtUsd(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function fmtPct(n, digits = 1) {
  return n.toFixed(digits) + '%';
}

export function fmtYears(n) {
  return n.toFixed(1) + ' years';
}

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
