import { READY_SIMS } from './data/curriculum.js';
import { AnimationManager } from '../lab-kit/animation.js';
import { appState } from './state.js';
import { renderHubCards, getSubjectBadgeClass } from './hub.js';
import { renderLabControls } from './controls.js';
import { renderLabVisual } from './visuals.js';
import { SIM_BY_ID } from './sims/index.js';

// ---------------------------------------------------------
// 7. 실험실 (VIEW 2) 전환 및 공통 제어
// ---------------------------------------------------------
function goToHub() {
  AnimationManager.stop();
  appState.activeSimId = null;
  document.getElementById('view-lab').classList.add('hidden');
  document.getElementById('view-hub').classList.remove('hidden');
  renderHubCards();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openLab(simId) {
  const idx = READY_SIMS.findIndex(s => s.id === simId);
  if (idx === -1) return;
  AnimationManager.stop();
  appState.activeSimId = simId;

  document.getElementById('view-hub').classList.add('hidden');
  document.getElementById('view-lab').classList.remove('hidden');

  const sim = READY_SIMS[idx];
  const badge = document.getElementById('lab-subject-badge');
  badge.textContent = sim.subjectLabel;
  badge.className = `text-xs font-semibold px-2.5 py-0.5 rounded-lg border ${getSubjectBadgeClass(sim.subject)}`;

  document.getElementById('lab-title').textContent = `[${sim.code}] ${sim.title}`;
  document.getElementById('lab-subtitle').textContent = sim.subtitle;
  document.getElementById('btn-prev-sim').disabled = idx === 0;
  document.getElementById('btn-next-sim').disabled = idx === READY_SIMS.length - 1;
  document.getElementById('lab-done-checkbox').checked = appState.completedIds.includes(sim.id);

  // 프리셋 버튼 렌더링
  const presetBar = document.getElementById('lab-presets-bar');
  presetBar.innerHTML = sim.presets.map((pr, pIdx) => `
        <button onclick="applySimPreset('${sim.id}', ${pIdx})" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-teal-50/80 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900 transition">
          ⚡ ${pr.label}
        </button>
      `).join('');

  // 3줄 요약 렌더링
  document.getElementById('lab-summary').innerHTML = sim.summary.map((line, i) => `
        <li class="flex items-start gap-2.5">
          <span class="font-mono-num text-[11px] font-bold text-matterindigo dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 rounded px-1.5 py-0.5 mt-0.5">0${i + 1}</span>
          <span>${line}</span>
        </li>
      `).join('');

  // 3문항 퀴즈 렌더링
  renderSimQuizzes(sim);

  // 컨트롤 및 시각화 초기화
  renderLabControls(sim.id);
  renderLabVisual(sim.id, true);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function stepReadySim(delta) {
  const idx = READY_SIMS.findIndex(s => s.id === appState.activeSimId);
  const next = idx + delta;
  if (next >= 0 && next < READY_SIMS.length) {
    openLab(READY_SIMS[next].id);
  }
}

function applySimPreset(simId, presetIdx) {
  const sim = READY_SIMS.find(s => s.id === simId);
  if (!sim || !sim.presets[presetIdx]) return;
  sim.presets[presetIdx].apply(appState.params[simId]);
  renderLabControls(simId);
  renderLabVisual(simId, true);
}

function resetActiveSim() {
  const id = appState.activeSimId;
  if (!id) return;
  const defaults = {
    'mol-gas': { tempMode: 0, inputMode: 'mass', gasA: 'H2', valA: 2, gasB: 'CO2', valB: 44 },
    'limiting-reagent': { rxnKey: 'NH3', initA: 2, initB: 6, progress: 100, playing: false },
    'chemical-bond': { tab: 'atom', z: 11, pair: 'NaCl', dist: 15 },
    'acid-base-indicator': { solKey: 'hcl', dilution: 1, activeInd: 'btb' },
    'neutralization': { naohVol: 0 },
    'gas-laws': { pressure: 1.0, tempK: 300, moles: 1.0 },
    'redox-metal': { metal: 'Zn', sol: 'CuSO4', progress: 100 }
  };
  appState.params[id] = { ...(defaults[id] || SIM_BY_ID[id]?.defaults) };
  renderLabControls(id);
  renderLabVisual(id, true);
}

function togglePredictMode() {
  appState.predictMode = document.getElementById('predict-toggle').checked;
  const hint = document.getElementById('predict-hint-msg');
  if (appState.predictMode) {
    hint.classList.remove('hidden');
  } else {
    hint.classList.add('hidden');
  }
  applyPredictMaskToMetrics();
}

function applyPredictMaskToMetrics() {
  document.querySelectorAll('.metric-val').forEach(el => {
    if (appState.predictMode) {
      el.classList.add('predict-blur');
      el.classList.remove('revealed');
      el.onclick = () => el.classList.toggle('revealed');
    } else {
      el.classList.remove('predict-blur', 'revealed');
      el.onclick = null;
    }
  });
}

function renderSimQuizzes(sim) {
  const box = document.getElementById('lab-quizzes');
  box.innerHTML = sim.quizzes.map((qItem, qIdx) => {
    const key = `${sim.id}-${qIdx}`;
    const picked = appState.quizSelections[key];
    const answered = picked !== undefined;
    const correct = picked === qItem.answer;

    return `
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
            <p class="text-xs font-semibold text-slate-800 dark:text-slate-100 mb-2 leading-relaxed">
              Q${qIdx + 1}. ${qItem.q}
            </p>
            <div class="space-y-1.5">
              ${qItem.options.map((opt, oIdx) => {
                let cls = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400';
                if (answered) {
                  if (oIdx === qItem.answer) {
                    cls = 'bg-teal-50 dark:bg-teal-950/90 border-chemteal text-teal-900 dark:text-teal-200 font-semibold';
                  } else if (oIdx === picked) {
                    cls = 'bg-rose-50 dark:bg-rose-950/80 border-rose-500 text-rose-800 dark:text-rose-200';
                  }
                }
                return `
                  <button onclick="pickQuiz('${sim.id}', ${qIdx}, ${oIdx})" class="w-full text-left px-3 py-1.5 text-xs rounded-lg border transition ${cls}">
                    <span class="font-mono-num mr-1.5">${oIdx + 1})</span>${opt}
                  </button>
                `;
              }).join('')}
            </div>
            ${answered ? `
              <div class="mt-2 p-2.5 rounded-lg text-[11px] leading-relaxed ${correct ? 'bg-teal-50/90 dark:bg-teal-950/70 text-teal-900 dark:text-teal-200 border border-teal-200 dark:border-teal-800' : 'bg-amber-50 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800'}">
                <strong>${correct ? '정답입니다!' : '오답 확인:'}</strong> ${qItem.exp}
              </div>
            ` : ''}
          </div>
        `;
  }).join('');
}

function pickQuiz(simId, qIdx, oIdx) {
  appState.quizSelections[`${simId}-${qIdx}`] = oIdx;
  const sim = READY_SIMS.find(s => s.id === simId);
  if (sim) renderSimQuizzes(sim);
}

export {
  goToHub,
  applyPredictMaskToMetrics,
  togglePredictMode,
  stepReadySim,
  resetActiveSim,
  openLab,
  applySimPreset,
  pickQuiz,
};
