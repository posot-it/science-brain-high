import { READY_SIMS } from './data/curriculum.js';
import { SafeStorage } from '../lab-kit/storage.js';
import { appState } from './state.js';
import { renderHubCards } from './hub.js';

// ---------------------------------------------------------
// 5. 초기화 및 테마/진도율 제어
// ---------------------------------------------------------

function toggleTheme() {
  appState.theme = appState.theme === 'light' ? 'dark' : 'light';
  SafeStorage.set('kchem_theme_v2', appState.theme);
  applyTheme(appState.theme);
}

function applyTheme(theme) {
  const html = document.documentElement;
  const icon = document.getElementById('theme-icon');
  const label = document.getElementById('theme-label');
  if (theme === 'dark') {
    html.classList.add('dark');
    if (icon) icon.textContent = '☀️';
    if (label) label.textContent = '라이트 모드';
  } else {
    html.classList.remove('dark');
    if (icon) icon.textContent = '🌙';
    if (label) label.textContent = '다크 모드';
  }
}

function updateProgressHeader() {
  const total = READY_SIMS.length;
  const done = appState.completedIds.filter(id => READY_SIMS.some(s => s.id === id)).length;
  const pct = Math.round((done / total) * 100);
  document.getElementById('header-progress-pct').textContent = `${pct}%`;
  document.getElementById('header-progress-cnt').textContent = `(${done}/${total})`;
  document.getElementById('header-progress-bar').style.width = `${pct}%`;
}

function toggleUnitDone(id) {
  if (appState.completedIds.includes(id)) {
    appState.completedIds = appState.completedIds.filter(x => x !== id);
  } else {
    appState.completedIds.push(id);
  }
  SafeStorage.set('kchem_done_v2', appState.completedIds);
  updateProgressHeader();
  renderHubCards();
  if (appState.activeSimId === id) {
    const cb = document.getElementById('lab-done-checkbox');
    if (cb) cb.checked = appState.completedIds.includes(id);
  }
}

function toggleActiveSimDone() {
  if (appState.activeSimId) toggleUnitDone(appState.activeSimId);
}

export {
  applyTheme,
  updateProgressHeader,
  toggleTheme,
  toggleActiveSimDone,
  toggleUnitDone,
};
