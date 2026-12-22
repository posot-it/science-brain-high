import { slider, toggle, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 생명 Ⅳ-1. 개체군의 생장 곡선 (J자 · S자)
const T_END = 40;
const logistic = (t, r, K, N0) => K / (1 + ((K - N0) / N0) * Math.exp(-r * t));

export default {
  id: 'life-3-7',
  defaults: { r: 0.3, K: 500, N0: 10, showJ: true },
  animated: true,
  meta: {
    tags: ['이론적 생장 곡선', '환경 수용력', '환경 저항'],
    subtitle: '증가율과 환경 수용력을 바꾸며 이론적 생장 곡선(J자)과 실제 생장 곡선(S자)을 비교',
    presets: [
      { label: '기본', values: { r: 0.3, K: 500, N0: 10, showJ: true } },
      { label: '빨리 번식하는 종', values: { r: 0.6, K: 500, N0: 10, showJ: true } },
      { label: '서식지가 좁음', values: { r: 0.3, K: 200, N0: 10, showJ: true } },
    ],
    summary: [
      '먹이와 공간이 무한하다면 개체군은 일정한 비율로 계속 늘어나 J자 모양의 이론적 생장 곡선을 그립니다.',
      '실제로는 먹이 부족, 공간 부족, 노폐물 증가, 질병 같은 환경 저항 때문에 개체 수가 어느 정도 이상 늘지 못해 S자 모양의 실제 생장 곡선을 그립니다.',
      '한 서식지에서 살 수 있는 최대 개체 수를 환경 수용력(K)이라고 합니다. 개체 수가 K의 절반일 때 개체 수가 가장 빠르게 늘어납니다.',
    ],
    quizzes: [
      {
        q: '이론적 생장 곡선과 실제 생장 곡선의 차이를 만드는 것은?',
        options: ['환경 저항', '출생률 증가', '이입'],
        answer: 0,
        exp: '두 곡선 사이의 차이는 먹이·공간 부족 같은 환경 저항 때문에 생깁니다.',
      },
      {
        q: 'S자 곡선에서 개체 수 증가 속도가 가장 빠른 때는?',
        options: ['처음', '개체 수가 K/2일 때', '개체 수가 K에 가까울 때'],
        answer: 1,
        exp: '로지스틱 생장에서 증가 속도는 N(K−N)에 비례해 N = K/2일 때 가장 큽니다.',
      },
      {
        q: '환경 수용력에 대한 설명으로 옳은 것은?',
        options: ['환경이 바뀌어도 일정하다', '서식지가 수용할 수 있는 최대 개체 수다', '출생률과 같다'],
        answer: 1,
        exp: '환경 수용력은 서식지의 먹이·공간에 따라 정해지는 최대 개체 수이며 환경이 바뀌면 달라집니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M8 6V62H114" stroke="#64748B"/><path d="M8 60C40 58 52 10 112 18" stroke="#047857" stroke-width="2"/><path d="M8 60C30 58 44 40 54 4" stroke="#DB2777" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M8 18H112" stroke="#D97706" stroke-dasharray="2 3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'r', '증가율 r (세대당)', { min: 0.1, max: 0.8, step: 0.05, value: p.r, fmt: (v) => v.toFixed(2) })}
      ${slider(this.id, 'K', '환경 수용력 K', { min: 100, max: 800, step: 50, value: p.K, unit: '마리' })}
      ${slider(this.id, 'N0', '처음 개체 수', { min: 2, max: 50, step: 2, value: p.N0, unit: '마리' })}
      ${toggle(this.id, 'showJ', '이론적 생장 곡선(J자) 함께 보기', p.showJ)}
      ${note('색칠된 부분이 환경 저항 때문에 늘어나지 못한 개체 수입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const tt = Math.min(T_END, ((t % 11) / 10) * T_END);
    const gx = 60, gy = 46, gw = 400, gh = 230, yMax = 900;
    const X = (s) => gx + (s / T_END) * gw;
    const Y = (n) => gy + gh - (Math.min(n, yMax) / yMax) * gh;
    const S = [], J = [];
    for (let s = 0; s <= tt + 1e-9; s += 0.2) {
      S.push([X(s), Y(logistic(s, p.r, p.K, p.N0))]);
      const j = p.N0 * Math.exp(p.r * s);
      if (j <= yMax * 1.05) J.push([X(s), Y(j)]);
    }
    const area = p.showJ && J.length > 1 ? `<polygon points="${J.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')} ${S.slice(0, J.length).reverse().map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')}" fill="#DB2777" fill-opacity="0.12"/>` : '';
    const N = logistic(tt, p.r, p.K, p.N0);
    const rate = p.r * N * (1 - N / p.K);
    const tHalf = Math.log((p.K - p.N0) / p.N0) / p.r;
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${tt.toFixed(0)}세대 · 개체 수 ${N.toFixed(0)}마리 (K = ${p.K})</text>
      ${axes(gx, gy, gw, gh, '시간 (세대)', '개체 수')}
      ${[0, 300, 600, 900].map((n) => `<text x="${gx - 6}" y="${Y(n) + 4}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.7">${n}</text>`).join('')}
      ${[0, 20, 40].map((s) => `<text x="${X(s)}" y="${gy + gh + 14}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">${s}</text>`).join('')}
      <line x1="${gx}" y1="${Y(p.K)}" x2="${gx + gw}" y2="${Y(p.K)}" stroke="#D97706" stroke-dasharray="5 4"/>
      <text x="${gx + gw}" y="${Y(p.K) - 5}" text-anchor="end" font-size="10" fill="#D97706">환경 수용력 K</text>
      <line x1="${gx}" y1="${Y(p.K / 2)}" x2="${gx + gw}" y2="${Y(p.K / 2)}" stroke="currentColor" stroke-opacity="0.18" stroke-dasharray="2 4"/>
      <text x="${gx + gw}" y="${Y(p.K / 2) - 4}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.55">K/2</text>
      ${area}
      ${p.showJ ? polyline(J, '#DB2777', 2, '6 4') : ''}
      ${polyline(S, '#047857', 2.8)}
      <circle cx="${X(tt)}" cy="${Y(N)}" r="5" fill="#047857"/>
      ${p.showJ ? `<text x="${gx + 10}" y="${gy + 14}" font-size="10" fill="#DB2777">- - 이론적 생장 곡선 (J자)</text>` : ''}
      <text x="${gx + 10}" y="${gy + 30}" font-size="10" fill="#047857">— 실제 생장 곡선 (S자)</text>
      <g transform="translate(490 60)">
        <rect width="130" height="210" rx="14" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
        <text x="65" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">서식지</text>
        ${Array.from({ length: Math.min(60, Math.round((N / 800) * 60)) }, (_, i) => `<circle cx="${14 + (i % 10) * 11.5}" cy="${190 - Math.floor(i / 10) * 18}" r="4.5" fill="#047857" fill-opacity="0.75"/>`).join('')}
        <line x1="8" y1="${198 - (p.K / 800) * 108}" x2="122" y2="${198 - (p.K / 800) * 108}" stroke="#D97706" stroke-dasharray="3 3"/>
      </g>
    `);
    return {
      cond: `r = ${p.r.toFixed(2)} · K = ${p.K} · 처음 ${p.N0}마리`,
      svg,
      metrics: [
        { label: '지금 개체 수', value: `${N.toFixed(0)}`, color: 'teal' },
        { label: '증가 속도 (마리/세대)', value: rate.toFixed(1), color: 'indigo' },
        { label: '가장 빨리 느는 때', value: `${tHalf.toFixed(1)}세대`, color: 'amber' },
        { label: 'K에 대한 비율 (N/K)', value: `${Math.round((N / p.K) * 100)} %`, color: 'rose' },
      ],
    };
  },
};
