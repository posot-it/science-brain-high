import { choice, slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물·에 Ⅲ-9. 반응 속도식과 반감기 (0·1·2차 반응, A → 생성물)
function conc(order, k, a0, t) {
  if (order === 0) return Math.max(0, a0 - k * t);
  if (order === 1) return a0 * Math.exp(-k * t);
  return a0 / (1 + k * a0 * t);
}
function halfLife(order, k, a0) {
  if (order === 0) return a0 / (2 * k);
  if (order === 1) return Math.LN2 / k;
  return 1 / (k * a0);
}
const LAW = { 0: 'v = k', 1: 'v = k[A]', 2: 'v = k[A]²' };
const UNIT = { 0: 'M/s', 1: '/s', 2: '/(M·s)' };
const LINEAR = { 0: '[A] − t', 1: 'ln[A] − t', 2: '1/[A] − t' };

export default {
  id: 'mat-3-9',
  defaults: { order: 1, k: 0.1, a0: 1.0, plot: 'conc' },
  meta: {
    tags: ['농도-시간 곡선', '반감기 일정한가?', '직선이 되는 그래프'],
    subtitle: '반응 차수에 따라 농도가 줄어드는 모양과 반감기가 어떻게 달라지는지 비교',
    presets: [
      { label: '1차 반응: 반감기 일정', values: { order: 1, k: 0.1, a0: 1.0, plot: 'conc' } },
      { label: '0차 반응: 직선으로 감소', values: { order: 0, k: 0.04, a0: 1.0, plot: 'conc' } },
      { label: '2차 반응: 1/[A] 직선', values: { order: 2, k: 0.2, a0: 1.0, plot: 'linear' } },
    ],
    summary: [
      '반응 속도식 v = k[A]ⁿ에서 n을 반응 차수라고 하며, 차수는 반응식의 계수가 아니라 실험으로 정합니다. k는 온도에 따라 달라지는 속도 상수입니다.',
      '반감기는 반응물 농도가 처음의 절반이 되는 데 걸리는 시간입니다. 1차 반응은 반감기가 농도와 관계없이 일정(t½ = 0.693/k)하고, 0차 반응은 점점 짧아지며, 2차 반응은 점점 길어집니다.',
      '0차는 [A]–t, 1차는 ln[A]–t, 2차는 1/[A]–t 그래프가 직선이 되므로, 어떤 그래프가 직선인지 보면 반응 차수를 알 수 있습니다.',
    ],
    quizzes: [
      {
        q: '어떤 반응에서 반응물 농도가 1.0 M → 0.5 M에 10분, 0.5 M → 0.25 M에도 10분 걸렸습니다. 반응 차수는?',
        options: ['0차', '1차', '2차'],
        answer: 1,
        exp: '반감기가 농도와 관계없이 일정하므로 1차 반응입니다.',
      },
      {
        q: '1차 반응의 속도 상수가 0.0693 /s일 때 반감기는?',
        options: ['0.1 s', '10 s', '100 s'],
        answer: 1,
        exp: 't½ = 0.693 / k = 0.693 / 0.0693 = 10 s입니다.',
      },
      {
        q: '시간에 따른 1/[A] 그래프가 직선이었습니다. 이 반응은?',
        options: ['0차 반응', '1차 반응', '2차 반응'],
        answer: 2,
        exp: '2차 반응은 1/[A] = 1/[A]₀ + kt이므로 1/[A]–t 그래프가 기울기 k인 직선입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M12 62H110M12 62V8" stroke="#64748B"/><path d="M14 10C30 36 50 50 108 58" stroke="#4338CA" stroke-width="1.8"/><path d="M14 10L80 62" stroke="#0F766E" stroke-width="1.6"/><path d="M40 8v54M66 8v54" stroke="#BE185D" stroke-dasharray="2 3"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'order', '1. 반응 차수', [{ value: 0, label: '0차' }, { value: 1, label: '1차' }, { value: 2, label: '2차' }], p.order, 3)}
      ${slider(this.id, 'k', `2. 속도 상수 k (${UNIT[p.order]})`, { min: 0.02, max: 0.3, step: 0.01, value: p.k, fmt: (v) => v.toFixed(2) })}
      ${slider(this.id, 'a0', '3. 처음 농도 [A]₀', { min: 0.5, max: 2, step: 0.1, value: p.a0, unit: 'M', fmt: (v) => v.toFixed(1) })}
      ${choice(this.id, 'plot', '4. 그래프', [{ value: 'conc', label: '[A] − t' }, { value: 'linear', label: `${LINEAR[p.order]} (직선)` }], p.plot, 2)}
      ${note(`속도식 <strong>${LAW[p.order]}</strong> · 처음 농도를 바꿔 반감기가 바뀌는지 확인해 보세요.`, 'teal')}
    `;
  },

  render(p) {
    const tMax = 60;
    const halves = [];
    let a = p.a0, tAcc = 0;
    for (let i = 0; i < 3; i += 1) {
      const h = halfLife(p.order, p.k, a);
      tAcc += h;
      halves.push({ h, t: tAcc, c: a / 2 });
      a /= 2;
    }
    const tf = (c) => (p.plot === 'conc' ? c : p.order === 0 ? c : p.order === 1 ? Math.log(Math.max(c, 1e-4)) : 1 / Math.max(c, 1e-3));
    const pts = [];
    for (let t = 0; t <= tMax; t += 0.5) pts.push([t, tf(conc(p.order, p.k, p.a0, t))]);
    const ys = pts.map((q) => q[1]).filter((v) => Number.isFinite(v));
    const lo = Math.min(0, ...ys), hi = Math.max(0, ...ys);
    const yMin = lo, yMax = hi + ((hi - lo) * 0.05 || 1);
    const gx = 60, gy = 40, gw = 380, gh = 240;
    const X = (t) => gx + (t / tMax) * gw;
    const Y = (v) => gy + gh - ((v - yMin) / (yMax - yMin)) * gh;
    const line = pts.filter(([, v]) => Number.isFinite(v)).map(([t, v]) => [X(t), Y(v)]);
    let marks = '';
    if (p.plot === 'conc') {
      halves.forEach((hv, i) => {
        if (hv.t > tMax) return;
        marks += `<line x1="${X(hv.t)}" y1="${Y(hv.c)}" x2="${X(hv.t)}" y2="${gy + gh}" stroke="#BE185D" stroke-dasharray="3,3"/>
          <circle cx="${X(hv.t)}" cy="${Y(hv.c)}" r="4.5" fill="#BE185D"/>
          <text x="${X(hv.t) + 4}" y="${Y(hv.c) - 8}" font-size="10" fill="#BE185D">t½(${i + 1}) = ${hv.h.toFixed(1)} s</text>`;
      });
    }
    const yLabel = p.plot === 'conc' ? '[A] (M)' : LINEAR[p.order].split(' ')[0];
    const constant = p.order === 1 ? '일정' : p.order === 0 ? '점점 짧아짐' : '점점 길어짐';
    const svg = stageSvg(`
      ${axes(gx, gy, gw, gh, '시간 t (s)', yLabel)}
      ${polyline(line, '#4338CA', 2.8)}
      ${marks}
      <text x="${gx}" y="${gy + gh + 30}" font-size="10" fill="currentColor" fill-opacity="0.7">0</text>
      <text x="${gx + gw}" y="${gy + gh + 30}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">${tMax} s</text>
      <rect x="465" y="40" width="160" height="240" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="480" y="64" font-size="12" font-weight="800" fill="currentColor">${p.order}차 반응</text>
      <text x="480" y="86" font-size="13" font-family="JetBrains Mono" fill="#4338CA">${LAW[p.order]}</text>
      ${halves.map((hv, i) => `<text x="480" y="${118 + i * 24}" font-size="11" fill="currentColor">${i + 1}번째 반감기 ${hv.h.toFixed(1)} s</text>`).join('')}
      <text x="480" y="200" font-size="11" fill="currentColor">반감기: <tspan font-weight="800" fill="#BE185D">${constant}</tspan></text>
      <text x="480" y="224" font-size="11" fill="currentColor">직선 그래프:</text>
      <text x="480" y="242" font-size="12" font-weight="800" fill="#0F766E">${LINEAR[p.order]}</text>
    `);
    return {
      cond: `${LAW[p.order]} · k = ${p.k.toFixed(2)} ${UNIT[p.order]}`,
      svg,
      metrics: [
        { label: '첫 번째 반감기', value: `${halves[0].h.toFixed(1)} s`, color: 'rose' },
        { label: '두 번째 반감기', value: `${halves[1].h.toFixed(1)} s`, color: 'indigo' },
        { label: '반감기 변화', value: constant, color: 'teal', small: true },
        { label: '직선이 되는 그래프', value: LINEAR[p.order], small: true },
      ],
    };
  },
};
