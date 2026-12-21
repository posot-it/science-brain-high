import './styles.css';
import { appState } from './state.js';
import {
  applyTheme,
  updateProgressHeader,
  toggleTheme,
  toggleActiveSimDone,
  toggleUnitDone,
} from './theme.js';
import { updateSubjectTabStyles, renderHubCards, resetHubFilters } from './hub.js';
import {
  goToHub,
  togglePredictMode,
  stepReadySim,
  resetActiveSim,
  openLab,
  applySimPreset,
  pickQuiz,
} from './lab.js';
import { setSimParam, toggleLimitingPlay } from './controls.js';
import { renderLabVisual } from './visuals.js';
import {
  syncRoutesInputs,
  openRoutesModal,
  closeSyllabusModal,
  closeRoutesModal,
  saveRoutesData,
  openSyllabusModal,
} from './modals.js';

// HTML의 onclick 등 속성에서 부르는 함수는 전역(window)에 있어야 해서 따로 연결합니다.
Object.assign(window, {
  goToHub,
  toggleTheme,
  openRoutesModal,
  renderHubCards,
  resetHubFilters,
  togglePredictMode,
  stepReadySim,
  resetActiveSim,
  toggleActiveSimDone,
  closeSyllabusModal,
  closeRoutesModal,
  saveRoutesData,
  openLab,
  toggleUnitDone,
  openSyllabusModal,
  applySimPreset,
  pickQuiz,
  setSimParam,
  toggleLimitingPlay,
});

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(appState.theme);
  updateProgressHeader();
  updateSubjectTabStyles();
  renderHubCards();
  syncRoutesInputs();

  const dSearch = document.getElementById('hub-search-desktop');
  const mSearch = document.getElementById('hub-search-mobile');
  [dSearch, mSearch].forEach(inp => {
    if (!inp) return;
    inp.addEventListener('input', (e) => {
      appState.searchQuery = e.target.value.trim().toLowerCase();
      if (dSearch && inp !== dSearch) dSearch.value = e.target.value;
      if (mSearch && inp !== mSearch) mSearch.value = e.target.value;
      renderHubCards();
    });
  });

  document.querySelectorAll('.subj-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.subjectFilter = btn.dataset.subject;
      updateSubjectTabStyles();
      renderHubCards();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      if (appState.activeSimId) goToHub();
      dSearch?.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (appState.activeSimId) {
      renderLabVisual(appState.activeSimId, true);
    }
  });
});
