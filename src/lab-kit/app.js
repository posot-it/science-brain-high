// ---------------------------------------------------------
// 단원 모듈(sims/*.js)만으로 움직이는 실험실 앱
// 허브 카드 → 실험실 화면 → 프리셋·컨트롤·그림·지표·3줄 정리·퀴즈를 한 번에 처리합니다.
// 물리(K-phys)와 생명과학(K-bio)이 씁니다.
//
// 단원 모듈 모양:
//   { id, defaults, animated?, meta: { tags, subtitle, presets[{label, values}], summary[3], quizzes[3], svgPreview },
//     controls(p) → HTML,  render(p, t) → { cond, svg, metrics[4] } }
// ---------------------------------------------------------
import { AnimationManager } from './animation.js';
import { SafeStorage } from './storage.js';
import { metricCards, syncSliderLabel } from './ui.js';

const BADGE = {
  indigo: 'text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/80 border-indigo-200 dark:border-indigo-800',
  teal: 'text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/80 border-teal-200 dark:border-teal-800',
  amber: 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/80 border-amber-200 dark:border-amber-800',
  emerald: 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800',
  sky: 'text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/80 border-sky-200 dark:border-sky-800',
  rose: 'text-pink-800 dark:text-pink-300 bg-pink-50 dark:bg-pink-950/80 border-pink-200 dark:border-pink-800',
};

// 페이지 강조색. Tailwind가 찾을 수 있게 클래스 이름을 글자 그대로 적어 둡니다.
const ACCENTS = {
  indigo: {
    tabOn: 'border-indigo-700 bg-indigo-700 text-white font-semibold shadow-sm',
    cardHover: 'hover:border-indigo-500/60',
    titleHover: 'hover:text-indigo-700 dark:hover:text-indigo-300',
    doneText: 'text-indigo-700 dark:text-indigo-300',
    check: 'text-indigo-700',
    openBtn: 'dark:bg-indigo-700 hover:bg-indigo-700 dark:hover:bg-indigo-600',
    preset: 'bg-indigo-50/80 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900',
    num: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 border-indigo-200 dark:border-indigo-800',
  },
  emerald: {
    tabOn: 'border-emerald-700 bg-emerald-700 text-white font-semibold shadow-sm',
    cardHover: 'hover:border-emerald-500/60',
    titleHover: 'hover:text-emerald-700 dark:hover:text-emerald-300',
    doneText: 'text-emerald-700 dark:text-emerald-300',
    check: 'text-emerald-700',
    openBtn: 'dark:bg-emerald-700 hover:bg-emerald-700 dark:hover:bg-emerald-600',
    preset: 'bg-emerald-50/80 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900',
    num: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800',
  },
};

const $ = (id) => document.getElementById(id);

/**
 * @param {object} cfg
 * @param {Array} cfg.units       교육과정 단원 [{ id, code, subject, title, goal, plan? }]
 * @param {Array} cfg.modules     단원 모듈 목록
 * @param {object} cfg.subjects   { [subject]: { label, color: 'indigo'|'teal'|'amber'|'rose' } }
 * @param {string} cfg.storagePrefix  localStorage 키 앞부분
 * @param {'indigo'|'emerald'} [cfg.accent]  페이지 강조색
 */
export function startLabApp({ units, modules, subjects, storagePrefix, accent = 'indigo' }) {
  const A = ACCENTS[accent];
  const MOD = Object.fromEntries(modules.map((m) => [m.id, m]));
  const UNITS = units.map((u) => {
    const m = MOD[u.id];
    return { ...u, subjectLabel: subjects[u.subject].label, status: m ? 'ready' : 'planned', ...(m ? m.meta : {}) };
  });
  const READY = UNITS.filter((u) => u.status === 'ready');

  const KEY_THEME = `${storagePrefix}_theme`;
  const KEY_DONE = `${storagePrefix}_done`;
  const state = {
    theme: SafeStorage.get(KEY_THEME, 'light'),
    done: SafeStorage.get(KEY_DONE, []),
    subject: 'all',
    query: '',
    activeId: null,
    predict: false,
    quiz: {},
    params: Object.fromEntries(modules.map((m) => [m.id, { ...m.defaults }])),
  };

  const badgeClass = (subj) => BADGE[subjects[subj].color];

  // ---------- 테마 · 진도 ----------
  function applyTheme() {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    if ($('theme-icon')) $('theme-icon').textContent = state.theme === 'dark' ? '☀️' : '🌙';
    if ($('theme-label')) $('theme-label').textContent = state.theme === 'dark' ? '라이트 모드' : '다크 모드';
  }
  function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    SafeStorage.set(KEY_THEME, state.theme);
    applyTheme();
  }
  function updateProgress() {
    const total = READY.length;
    const done = state.done.filter((id) => MOD[id]).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('header-progress-pct').textContent = `${pct}%`;
    $('header-progress-cnt').textContent = `(${done}/${total})`;
    $('header-progress-bar').style.width = `${pct}%`;
  }
  function toggleUnitDone(id) {
    state.done = state.done.includes(id) ? state.done.filter((x) => x !== id) : [...state.done, id];
    SafeStorage.set(KEY_DONE, state.done);
    updateProgress();
    renderHub();
    if (state.activeId === id) $('lab-done-checkbox').checked = state.done.includes(id);
  }

  // ---------- 허브 ----------
  function renderTabs() {
    const counts = { all: UNITS.length };
    UNITS.forEach((u) => { counts[u.subject] = (counts[u.subject] || 0) + 1; });
    const tabs = [['all', '전체 단원'], ...Object.entries(subjects).map(([k, s]) => [k, s.label])];
    $('subject-filter-tabs').innerHTML = tabs.map(([k, label]) => {
      const on = state.subject === k;
      const cls = on
        ? A.tabOn
        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700';
      return `<button data-subject="${k}" class="px-3.5 py-1.5 rounded-xl text-xs border transition ${cls}">${label} (${counts[k] || 0})</button>`;
    }).join('');
    $('subject-filter-tabs').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      state.subject = b.dataset.subject;
      renderTabs();
      renderHub();
    }));
  }

  function renderHub() {
    const onlyReady = $('only-ready-checkbox')?.checked;
    const q = state.query;
    const list = UNITS.filter((u) => {
      if (state.subject !== 'all' && u.subject !== state.subject) return false;
      if (onlyReady && u.status !== 'ready') return false;
      if (!q) return true;
      return [u.title, u.code, u.goal, ...(u.tags || [])].some((s) => s.toLowerCase().includes(q));
    });
    $('hub-empty-state').classList.toggle('hidden', list.length > 0);
    $('hub-card-grid').innerHTML = list.map((u) => (u.status === 'ready' ? readyCard(u) : plannedCard(u))).join('');
  }

  function readyCard(u) {
    const isDone = state.done.includes(u.id);
    return `
      <article class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between ${A.cardHover} transition-all shadow-sm">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-1.5">
              <span class="font-mono-num text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md">${u.code}</span>
              <span class="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">실험 가능</span>
            </div>
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md border ${badgeClass(u.subject)}">${u.subjectLabel}</span>
          </div>
          <div onclick="openLab('${u.id}')" class="bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 rounded-xl p-2.5 mb-3.5 cursor-pointer hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition">${u.svgPreview}</div>
          <h2 onclick="openLab('${u.id}')" class="text-base font-bold text-slate-900 dark:text-white mb-1.5 cursor-pointer ${A.titleHover} transition">${u.title}</h2>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3.5">${u.goal}</p>
          <div class="flex flex-wrap gap-1.5 mb-4">
            ${u.tags.map((t) => `<span class="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-2 py-0.5 rounded-md">${t}</span>`).join('')}
          </div>
        </div>
        <div class="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <label class="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium ${isDone ? A.doneText : 'text-slate-500'}">
            <input type="checkbox" ${isDone ? 'checked' : ''} onchange="toggleUnitDone('${u.id}')" class="w-4 h-4 rounded border-slate-300 ${A.check} focus:ring-0 cursor-pointer" />
            <span>${isDone ? '이해 완료됨' : '이해 완료'}</span>
          </label>
          <button onclick="openLab('${u.id}')" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 ${A.openBtn} rounded-xl transition">
            <span>실험실 열기</span><span>→</span>
          </button>
        </div>
      </article>`;
  }

  function plannedCard(u) {
    return `
      <article class="bg-slate-50/70 dark:bg-slate-900/50 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="font-mono-num text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md">${u.code}</span>
            <span class="text-[11px] font-medium px-2 py-0.5 rounded-md border ${badgeClass(u.subject)}">${u.subjectLabel}</span>
          </div>
          <h2 class="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5">${u.title}</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${u.goal}</p>
        </div>
      </article>`;
  }

  function resetFilters() {
    state.subject = 'all';
    state.query = '';
    $('only-ready-checkbox').checked = false;
    ['hub-search-desktop', 'hub-search-mobile'].forEach((id) => { if ($(id)) $(id).value = ''; });
    renderTabs();
    renderHub();
  }

  // ---------- 실험실 ----------
  function goToHub() {
    AnimationManager.stop();
    state.activeId = null;
    $('view-lab').classList.add('hidden');
    $('view-hub').classList.remove('hidden');
    renderHub();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openLab(id) {
    const idx = READY.findIndex((u) => u.id === id);
    if (idx === -1) return;
    const u = READY[idx];
    state.activeId = id;
    $('view-hub').classList.add('hidden');
    $('view-lab').classList.remove('hidden');

    const badge = $('lab-subject-badge');
    badge.textContent = u.subjectLabel;
    badge.className = `text-xs font-semibold px-2.5 py-0.5 rounded-lg border ${badgeClass(u.subject)}`;
    $('lab-title').textContent = `[${u.code}] ${u.title}`;
    $('lab-subtitle').textContent = u.subtitle;
    $('btn-prev-sim').disabled = idx === 0;
    $('btn-next-sim').disabled = idx === READY.length - 1;
    $('lab-done-checkbox').checked = state.done.includes(id);

    $('lab-presets-bar').innerHTML = u.presets.map((pr, i) => `
      <button onclick="applySimPreset('${id}', ${i})" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${A.preset} transition">⚡ ${pr.label}</button>`).join('');

    $('lab-summary').innerHTML = u.summary.map((line, i) => `
      <li class="flex items-start gap-2.5">
        <span class="font-mono-num text-[11px] font-bold border ${A.num} rounded px-1.5 py-0.5 mt-0.5">0${i + 1}</span>
        <span>${line}</span>
      </li>`).join('');

    renderQuizzes(u);
    renderLab(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderLab(withControls) {
    const id = state.activeId;
    const mod = MOD[id];
    if (!mod) return;
    const p = state.params[id];
    if (withControls) $('lab-controls').innerHTML = mod.controls(p);
    AnimationManager.stop();
    const draw = (t) => {
      const out = mod.render(p, t);
      $('lab-condition-text').textContent = out.cond;
      $('lab-stage').innerHTML = `<div class="w-full flex items-center justify-center">${out.svg}</div>`;
      return out;
    };
    const out = draw(0);
    $('lab-metrics-bar').innerHTML = metricCards(out.metrics);
    applyPredictMask();
    if (mod.animated) {
      let acc = 0;
      let time = 0;
      AnimationManager.start(id, (dt) => {
        acc += dt;
        time += dt;
        if (acc < 0.04) return;
        acc = 0;
        const now = draw(time);
        // 움직이는 단원은 지표 숫자도 그 순간 값으로 바꿉니다 (가림막 상태는 그대로).
        const vals = $('lab-metrics-bar').querySelectorAll('.metric-val');
        now.metrics.forEach((m, i) => { if (vals[i] && vals[i].textContent !== String(m.value)) vals[i].textContent = m.value; });
      });
    }
  }

  // src: 슬라이더가 자기 자신(this)을 넘깁니다.
  function setSimParam(id, key, val, src) {
    if (!state.params[id]) return;
    state.params[id][key] = val;
    // 슬라이더를 끄는 중에 컨트롤을 다시 그리면 손잡이를 놓쳐 버립니다.
    // 그래서 그림과 슬라이더 옆 숫자만 바꾸고, 손을 떼면(change) 컨트롤 전체를 다시 그립니다.
    if (src?.type === 'range') {
      renderLab(false);
      syncSliderLabel(src, MOD[id].controls(state.params[id]));
      src.onchange = () => renderLab(true);
      return;
    }
    renderLab(true);
  }

  function stepReadySim(delta) {
    const idx = READY.findIndex((u) => u.id === state.activeId);
    const next = READY[idx + delta];
    if (next) openLab(next.id);
  }

  function applySimPreset(id, i) {
    const pr = MOD[id]?.meta.presets[i];
    if (!pr) return;
    Object.assign(state.params[id], pr.values);
    renderLab(true);
  }

  function resetActiveSim() {
    const id = state.activeId;
    if (!id) return;
    state.params[id] = { ...MOD[id].defaults };
    renderLab(true);
  }

  function togglePredictMode() {
    state.predict = $('predict-toggle').checked;
    $('predict-hint-msg').classList.toggle('hidden', !state.predict);
    applyPredictMask();
  }

  function applyPredictMask() {
    document.querySelectorAll('.metric-val').forEach((el) => {
      el.classList.toggle('predict-blur', state.predict);
      el.classList.remove('revealed');
      el.onclick = state.predict ? () => el.classList.toggle('revealed') : null;
    });
  }

  function renderQuizzes(u) {
    $('lab-quizzes').innerHTML = u.quizzes.map((qz, qi) => {
      const picked = state.quiz[`${u.id}-${qi}`];
      const answered = picked !== undefined;
      const correct = picked === qz.answer;
      return `
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
          <p class="text-xs font-semibold text-slate-800 dark:text-slate-100 mb-2 leading-relaxed">Q${qi + 1}. ${qz.q}</p>
          <div class="space-y-1.5">
            ${qz.options.map((opt, oi) => {
              let cls = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400';
              if (answered && oi === qz.answer) cls = 'bg-teal-50 dark:bg-teal-950/90 border-teal-700 text-teal-900 dark:text-teal-200 font-semibold';
              else if (answered && oi === picked) cls = 'bg-rose-50 dark:bg-rose-950/80 border-rose-500 text-rose-800 dark:text-rose-200';
              return `<button onclick="pickQuiz('${u.id}', ${qi}, ${oi})" class="w-full text-left px-3 py-1.5 text-xs rounded-lg border transition ${cls}"><span class="font-mono-num mr-1.5">${oi + 1})</span>${opt}</button>`;
            }).join('')}
          </div>
          ${answered ? `
            <div class="mt-2 p-2.5 rounded-lg text-[11px] leading-relaxed ${correct ? 'bg-teal-50/90 dark:bg-teal-950/70 text-teal-900 dark:text-teal-200 border border-teal-200 dark:border-teal-800' : 'bg-amber-50 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800'}">
              <strong>${correct ? '정답입니다!' : '오답 확인:'}</strong> ${qz.exp}
            </div>` : ''}
        </div>`;
    }).join('');
  }

  function pickQuiz(id, qi, oi) {
    state.quiz[`${id}-${qi}`] = oi;
    renderQuizzes(READY.find((u) => u.id === id));
  }

  // HTML의 onclick에서 부르는 함수는 전역(window)에 있어야 합니다.
  Object.assign(window, {
    goToHub,
    openLab,
    stepReadySim,
    applySimPreset,
    resetActiveSim,
    togglePredictMode,
    toggleTheme,
    toggleUnitDone,
    toggleActiveSimDone: () => state.activeId && toggleUnitDone(state.activeId),
    pickQuiz,
    setSimParam,
    renderHubCards: renderHub,
    resetHubFilters: resetFilters,
  });

  const init = () => {
    applyTheme();
    updateProgress();
    renderTabs();
    renderHub();
    const searches = ['hub-search-desktop', 'hub-search-mobile'].map($).filter(Boolean);
    searches.forEach((inp) => inp.addEventListener('input', (e) => {
      state.query = e.target.value.trim().toLowerCase();
      searches.forEach((o) => { if (o !== inp) o.value = e.target.value; });
      renderHub();
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        if (state.activeId) goToHub();
        $('hub-search-desktop')?.focus();
      }
    });
    // 포털에서 주소 뒤에 #단원id를 붙여 오면 그 단원을 바로 엽니다.
    const fromHash = decodeURIComponent(location.hash.slice(1));
    if (fromHash) openLab(fromHash);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}
