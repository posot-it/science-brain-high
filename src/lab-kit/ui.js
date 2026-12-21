// ---------------------------------------------------------
// 실험실 단원 모듈(chemical/sims, physics/sims)이 함께 쓰는 컨트롤·지표 조각
// Tailwind 기본 색만 써서 화학·물리 페이지 어디서나 같은 모양이 나옵니다.
// ---------------------------------------------------------

const ON = 'border-teal-700 bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300';
const OFF = 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300';
const COLS = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };

function q(v) {
  return typeof v === 'string' ? `'${v}'` : String(v);
}

// 버튼 여러 개 중 하나를 고르는 컨트롤
function choice(simId, key, label, options, current, cols = 3) {
  return `
    <div>
      <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">${label}</label>
      <div class="grid ${COLS[cols]} gap-1.5">
        ${options.map((o) => `
          <button onclick="setSimParam('${simId}','${key}',${q(o.value)})" class="py-1.5 px-1.5 rounded-xl border text-[11px] font-semibold leading-snug ${current === o.value ? ON : OFF}">${o.label}</button>
        `).join('')}
      </div>
    </div>`;
}

// 슬라이더
function slider(simId, key, label, { min, max, step, value, unit = '', fmt }) {
  const shown = fmt ? fmt(value) : value;
  return `
    <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
      <div class="flex justify-between text-xs">
        <span class="font-semibold text-slate-700 dark:text-slate-300">${label}</span>
        <span class="font-mono-num font-bold text-teal-700 dark:text-teal-300">${shown}${unit ? ` ${unit}` : ''}</span>
      </div>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" oninput="setSimParam('${simId}','${key}',Number(this.value),this)" />
    </div>`;
}

// 끄는 중인 슬라이더 옆 숫자만 새 컨트롤 HTML(freshHtml)의 같은 슬라이더 값으로 바꿉니다.
function syncSliderLabel(input, freshHtml) {
  const box = input.closest('#lab-controls');
  if (!box) return;
  const idx = [...box.querySelectorAll('input[type=range]')].indexOf(input);
  const tmp = document.createElement('div');
  tmp.innerHTML = freshHtml;
  const fresh = tmp.querySelectorAll('input[type=range]')[idx]?.parentElement.querySelector('.font-mono-num');
  const shown = input.parentElement.querySelector('.font-mono-num');
  if (fresh && shown) shown.textContent = fresh.textContent;
}

// 켜고 끄는 스위치
function toggle(simId, key, label, current) {
  return `
    <button onclick="setSimParam('${simId}','${key}',${!current})" class="w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold ${current ? ON : OFF}">
      <span>${label}</span><span class="font-mono-num">${current ? 'ON' : 'OFF'}</span>
    </button>`;
}

function note(html, tone = 'slate') {
  const tones = {
    slate: 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300',
    teal: 'bg-teal-50/80 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200',
    amber: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200',
    rose: 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200',
  };
  return `<div class="p-3 rounded-xl border text-[11.5px] leading-relaxed ${tones[tone]}">${html}</div>`;
}

const METRIC_COLORS = {
  teal: 'text-teal-700 dark:text-teal-300',
  indigo: 'text-indigo-700 dark:text-indigo-300',
  rose: 'text-pink-700 dark:text-pink-300',
  dark: 'text-slate-900 dark:text-white',
  amber: 'text-amber-700 dark:text-amber-300',
};

// 지표 카드 4개 (metric-val은 '스스로 예측' 모드에서 가려집니다)
function metricCards(list) {
  return list.map((m) => `
    <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
      <div class="text-[11px] text-slate-500">${m.label}</div>
      <div class="metric-val ${m.small ? 'text-xs' : 'text-sm'} font-bold font-mono-num ${METRIC_COLORS[m.color || 'dark']}">${m.value}</div>
    </div>`).join('');
}

// SVG 무대 (viewBox 640×340 기준)
function stageSvg(inner, h = 340) {
  return `<svg viewBox="0 0 640 ${h}" class="w-full h-auto max-h-[400px] text-slate-700 dark:text-slate-200" font-family="Pretendard, sans-serif">${inner}</svg>`;
}

// 간단한 선 그래프 축
function axes(x, y, w, h, xLabel, yLabel) {
  return `
    <line x1="${x}" y1="${y + h}" x2="${x + w}" y2="${y + h}" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y + h}" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"/>
    <text x="${x + w}" y="${y + h + 28}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity="0.7">${xLabel}</text>
    <text x="${x - 6}" y="${y - 6}" font-size="11" fill="currentColor" fill-opacity="0.7">${yLabel}</text>`;
}

function polyline(points, color, width = 2.2, dash = '') {
  return `<polyline points="${points.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linejoin="round"/>`;
}

// 0과 1 사이 의사 난수 (같은 값이면 같은 결과: 입자 배치를 매번 같게)
function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export {
  choice,
  slider,
  syncSliderLabel,
  toggle,
  note,
  metricCards,
  stageSvg,
  axes,
  polyline,
  seeded,
};
