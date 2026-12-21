import { CURRICULUM_UNITS } from './data/curriculum.js';
import { appState } from './state.js';

// ---------------------------------------------------------
// 6. 허브 (VIEW 1) 렌더링
// ---------------------------------------------------------
function updateSubjectTabStyles() {
  document.querySelectorAll('.subj-tab').forEach(btn => {
    const active = btn.dataset.subject === appState.subjectFilter;
    if (active) {
      btn.className = 'subj-tab px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-chemteal bg-chemteal text-white shadow-sm transition';
    } else {
      btn.className = 'subj-tab px-3.5 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition';
    }
  });
}

function resetHubFilters() {
  appState.subjectFilter = 'all';
  appState.searchQuery = '';
  document.getElementById('only-ready-checkbox').checked = false;
  const d = document.getElementById('hub-search-desktop');
  const m = document.getElementById('hub-search-mobile');
  if (d) d.value = '';
  if (m) m.value = '';
  updateSubjectTabStyles();
  renderHubCards();
}

function getSubjectBadgeClass(subj) {
  if (subj === 'general') return 'text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/80 border-teal-200 dark:border-teal-800';
  if (subj === 'matter') return 'text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/80 border-indigo-200 dark:border-indigo-800';
  return 'text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/80 border-rose-200 dark:border-rose-800';
}

function renderHubCards() {
  const grid = document.getElementById('hub-card-grid');
  const empty = document.getElementById('hub-empty-state');
  const onlyReady = document.getElementById('only-ready-checkbox')?.checked;

  const list = CURRICULUM_UNITS.filter(u => {
    if (appState.subjectFilter !== 'all' && u.subject !== appState.subjectFilter) return false;
    if (onlyReady && u.status !== 'ready') return false;
    const q = appState.searchQuery;
    if (!q) return true;
    return (
      u.title.toLowerCase().includes(q) ||
      u.code.toLowerCase().includes(q) ||
      u.goal.toLowerCase().includes(q) ||
      (u.tags && u.tags.some(t => t.toLowerCase().includes(q)))
    );
  });

  if (list.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  grid.innerHTML = list.map(u => {
    const isReady = u.status === 'ready';
    const isDone = appState.completedIds.includes(u.id);
    const subjBadge = getSubjectBadgeClass(u.subject);

    if (isReady) {
      return `
            <article class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-teal-500/60 dark:hover:border-teal-500/50 transition-all shadow-sm">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                  <div class="flex items-center gap-1.5">
                    <span class="font-mono-num text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md">${u.code}</span>
                    <span class="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">실험 가능</span>
                  </div>
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md border ${subjBadge}">${u.subjectLabel}</span>
                </div>

                <div onclick="openLab('${u.id}')" class="bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 rounded-xl p-2.5 mb-3.5 cursor-pointer hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition">
                  ${u.svgPreview}
                </div>

                <h2 onclick="openLab('${u.id}')" class="text-base font-bold text-slate-900 dark:text-white mb-1.5 cursor-pointer hover:text-chemteal dark:hover:text-teal-400 transition">
                  ${u.title}
                </h2>
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3.5">
                  ${u.goal}
                </p>

                <div class="flex flex-wrap gap-1.5 mb-4">
                  ${u.tags.map(t => `<span class="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-2 py-0.5 rounded-md">${t}</span>`).join('')}
                </div>
              </div>

              <div class="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <label class="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium ${isDone ? 'text-chemteal dark:text-teal-400' : 'text-slate-500'}">
                  <input type="checkbox" ${isDone ? 'checked' : ''} onchange="toggleUnitDone('${u.id}')" class="w-4 h-4 rounded border-slate-300 text-chemteal focus:ring-0 cursor-pointer" />
                  <span>${isDone ? '이해 완료됨' : '이해 완료'}</span>
                </label>

                <button onclick="openLab('${u.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 dark:bg-teal-700 hover:bg-chemteal dark:hover:bg-teal-600 rounded-xl transition">
                  <span>실험실 열기</span>
                  <span>→</span>
                </button>
              </div>
            </article>
          `;
    } else {
      // 다음 단계 채울 단원 (준비 중 카드)
      return `
            <article class="bg-slate-50/70 dark:bg-slate-900/50 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                  <div class="flex items-center gap-1.5">
                    <span class="font-mono-num text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md">${u.code}</span>
                    <span class="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">다음 단계 채울 단원</span>
                  </div>
                  <span class="text-[11px] font-medium px-2 py-0.5 rounded-md border ${subjBadge}">${u.subjectLabel}</span>
                </div>

                <h2 class="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  ${u.title}
                </h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  ${u.goal}
                </p>
              </div>

              <div class="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
                <span class="text-[11px] text-slate-400">성취기준 및 구현 로드맵 수록</span>
                <button onclick="openSyllabusModal('${u.id}')" class="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition">
                  학습 설계안 보기
                </button>
              </div>
            </article>
          `;
    }
  }).join('');
}

export { updateSubjectTabStyles, renderHubCards, getSubjectBadgeClass, resetHubFilters };
