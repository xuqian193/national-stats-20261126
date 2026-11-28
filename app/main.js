// NationScope router: hash routes, no build step, no network.
//
//   #/                     home — world at a glance, top lists, browse all
//   #/rankings             sortable table of all 30 countries
//   #/compare              side-by-side comparison of up to three countries
//   #/country/<ISO3>       one country's profile
//   #/about                sources, definitions and methods
//   #/?q=<term>            home filtered by a search term
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { homeView, rankingsView, compareView, countryView, aboutView, missingView, setRerender, bindApp } from './views.js';

const app = document.getElementById('app');
const topSearch = document.getElementById('topsearch');
const searchInput = document.getElementById('q');

topSearch.addEventListener('submit', (event) => {
  event.preventDefault();
  const term = searchInput.value.trim();
  location.hash = term ? '#/?q=' + encodeURIComponent(term) : '#/';
});

function route() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query] = raw.split('?');
  const params = new URLSearchParams(query || '');
  const q = params.get('q') || '';
  let html;
  let title = 'NationScope — National Statistics Explorer';
  let nav = 'home';

  if (path === '/' || path === '') {
    html = homeView(q);
    title = q ? `Search: ${q} | NationScope` : title;
  } else if (path === '/rankings') {
    html = rankingsView(params.get('by') || 'pop', params.get('dir') || 'desc');
    title = 'Rankings | NationScope';
    nav = 'rankings';
  } else if (path === '/compare') {
    html = compareView(params);
    title = 'Compare countries | NationScope';
    nav = 'compare';
  } else if (path === '/about') {
    html = aboutView();
    title = 'Sources & methods | NationScope';
    nav = 'about';
  } else if (path.startsWith('/country/')) {
    const code = decodeURIComponent(path.slice('/country/'.length)).toUpperCase();
    const found = countryView(code);
    html = found.html;
    title = found.title;
    nav = '';
  } else {
    html = missingView(path);
    title = 'Not found | NationScope';
  }

  document.title = title;
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.dataset.nav === nav);
  }
  window.__shotReady = false;
  app.innerHTML = html;
  window.scrollTo(0, 0);
  if (q) searchInput.value = q;
  window.__shotReady = true;
}

window.addEventListener('hashchange', route);
setRerender(route);
bindApp();
route();
