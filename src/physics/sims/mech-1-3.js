import { choice, slider, note, stageSvg, polyline } from '../../lab-kit/ui.js';

// 역학 Ⅰ-3. 단진동: 용수철 진자와 단진자
const G = 9.8;

function calc(p) {
  const T = p.type === 'spring' ? 2 * Math.PI * Math.sqrt(p.m / p.k) : 2 * Math.PI * Math.sqrt(p.L / G);
  const w = (2 * Math.PI) / T;
  const A = p.type === 'spring' ? p.A / 100 : p.L * Math.sin((p.th * Math.PI) / 180); // m
  return { T, w, A, vmax: A * w, amax: A * w * w };
}

export default {
  id: 'mech-1-3',
  defaults: { type: 'spring', m: 1, k: 40, A: 10, L: 1, th: 10 },
  animated: true,
  meta: {
    tags: ['주기', '변위·속도·가속도', '복원력'],
    subtitle: '용수철 진자와 단진자의 주기, 그리고 변위·속도·가속도 그래프의 관계',
    presets: [
      { label: '질량 4배 → 주기 2배', values: { type: 'spring', m: 4, k: 40, A: 10 } },
      { label: '진폭을 바꿔도 주기는 그대로', values: { type: 'spring', m: 1, k: 40, A: 20 } },
      { label: '단진자 길이 1 m', values: { type: 'pendulum', L: 1, th: 10 } },
    ],
    summary: [
      '단진동은 변위에 비례하고 반대 방향인 복원력(F = −kx)을 받는 왕복 운동이며, 변위는 x = A sin ωt 로 나타냅니다.',
      '주기는 용수철 진자 T = 2π√(m/k), 단진자 T = 2π√(L/g)이며 진폭과 관계없습니다(단진자는 진폭이 작을 때).',
      '진동 중심에서 속력이 최대(vmax = Aω)이고 가속도는 0이며, 양 끝에서 속력은 0이고 가속도 크기가 최대(amax = Aω²)입니다.',
    ],
    quizzes: [
      {
        q: '용수철 진자에서 추의 질량을 4배로 하면 주기는?',
        options: ['2배', '4배', '1/2배'],
        answer: 0,
        exp: 'T = 2π√(m/k)이므로 질량이 4배면 주기는 √4 = 2배입니다.',
      },
      {
        q: '단진동하는 물체의 속력이 가장 큰 위치는?',
        options: ['진동 중심', '양 끝', '어디서나 같다'],
        answer: 0,
        exp: '진동 중심에서 위치 에너지가 가장 작고 운동 에너지가 가장 커서 속력이 최대입니다.',
      },
      {
        q: '단진자의 주기를 늘리는 방법은?',
        options: ['추의 질량을 늘린다', '실의 길이를 늘린다', '진폭을 조금 키운다'],
        answer: 1,
        exp: 'T = 2π√(L/g)이므로 실의 길이가 길수록 주기가 깁니다. 질량과 (작은) 진폭은 상관없습니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M10 8H40" stroke="#64748B"/><path d="M25 8l6 4-12 4 12 4-12 4 12 4-12 4 6 4" stroke="#3730A3" stroke-width="1.6"/><rect x="17" y="40" width="16" height="12" fill="#3730A3"/><path d="M50 36C58 16 66 16 74 36S90 56 98 36S110 16 114 26" stroke="#BE185D" stroke-width="1.6"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'type', '진자 종류', [{ value: 'spring', label: '용수철 진자' }, { value: 'pendulum', label: '단진자' }], p.type, 2)}
      ${p.type === 'spring'
        ? `${slider(this.id, 'm', '추의 질량 m', { min: 0.25, max: 4, step: 0.25, value: p.m, unit: 'kg', fmt: (v) => v.toFixed(2) })}
           ${slider(this.id, 'k', '용수철 상수 k', { min: 10, max: 160, step: 10, value: p.k, unit: 'N/m' })}
           ${slider(this.id, 'A', '진폭 A', { min: 2, max: 20, step: 1, value: p.A, unit: 'cm' })}`
        : `${slider(this.id, 'L', '실의 길이 L', { min: 0.25, max: 4, step: 0.25, value: p.L, unit: 'm', fmt: (v) => v.toFixed(2) })}
           ${slider(this.id, 'th', '처음 각도', { min: 2, max: 15, step: 1, value: p.th, unit: '°' })}`}
      ${note('마찰이 없어 진폭이 줄지 않습니다. 오른쪽 그래프의 점이 지금 순간입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    // 그림은 실제 주기의 시간으로 움직이되 너무 빠르면 천천히
    const slow = Math.max(1, 0.8 / c.T);
    const ts = t / slow;
    const phase = c.w * ts;
    const x = Math.sin(phase); // −1 ~ 1
    let body;
    if (p.type === 'spring') {
      const cx = 140, top = 40, rest = 170;
      const disp = x * (p.A / 20) * 70;
      const by = rest + disp;
      const coils = 12;
      let d = `M${cx} ${top}`;
      for (let i = 1; i <= coils; i++) d += `L${cx + (i % 2 ? 14 : -14)} ${top + ((by - 24 - top) * i) / (coils + 1)}`;
      d += `L${cx} ${by - 24}`;
      body = `<line x1="${cx - 50}" y1="${top}" x2="${cx + 50}" y2="${top}" stroke="#64748B" stroke-width="3"/>
        <path d="${d}" stroke="#3730A3" stroke-width="2" fill="none"/>
        <rect x="${cx - 22 - p.m * 3}" y="${by - 24}" width="${44 + p.m * 6}" height="40" rx="5" fill="#3730A3"/>
        <text x="${cx}" y="${by + 2}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${p.m} kg</text>
        <line x1="${cx + 70}" y1="${rest - 4}" x2="${cx + 90}" y2="${rest - 4}" stroke="#BE185D" stroke-dasharray="3 2"/>
        <text x="${cx + 94}" y="${rest}" font-size="10" fill="#BE185D">중심</text>`;
    } else {
      const px = 140, py = 40, len = 60 + p.L * 45;
      const th = ((p.th * Math.PI) / 180) * x;
      const bx = px + len * Math.sin(th), by = py + len * Math.cos(th);
      body = `<line x1="${px - 50}" y1="${py}" x2="${px + 50}" y2="${py}" stroke="#64748B" stroke-width="3"/>
        <line x1="${px}" y1="${py}" x2="${px}" y2="${py + len + 20}" stroke="#94A3B8" stroke-dasharray="3 3"/>
        <line x1="${px}" y1="${py}" x2="${bx}" y2="${by}" stroke="#334155" stroke-width="1.6"/>
        <circle cx="${bx}" cy="${by}" r="13" fill="#3730A3"/>`;
    }

    // 변위·속도·가속도 그래프 (두 주기)
    const gx = 300, gw = 320, gh = 64;
    const rows = [['변위 x', (s) => Math.sin(s), '#3730A3', 46], ['속도 v', (s) => Math.cos(s), '#0284C7', 136], ['가속도 a', (s) => -Math.sin(s), '#BE185D', 226]];
    const now = (phase % (4 * Math.PI)) / (4 * Math.PI);
    const graphs = rows.map(([lb, f, col, gy]) => {
      const pts = [];
      for (let i = 0; i <= 80; i++) { const s = (i / 80) * 4 * Math.PI; pts.push([gx + (i / 80) * gw, gy + gh / 2 - f(s) * (gh / 2 - 4)]); }
      const nx = gx + now * gw, ny = gy + gh / 2 - f(now * 4 * Math.PI) * (gh / 2 - 4);
      return `<text x="${gx}" y="${gy - 4}" font-size="11" font-weight="700" fill="${col}">${lb}</text>
        <line x1="${gx}" y1="${gy + gh / 2}" x2="${gx + gw}" y2="${gy + gh / 2}" stroke="currentColor" stroke-opacity="0.25"/>
        ${polyline(pts, col, 2)}<circle cx="${nx}" cy="${ny}" r="4.5" fill="${col}"/>`;
    }).join('');

    const svg = stageSvg(`
      ${body}
      <text x="40" y="300" font-size="12" fill="currentColor">주기 T = <tspan font-weight="800" fill="#3730A3">${c.T.toFixed(2)} s</tspan>${slow > 1 ? ' (그림은 천천히)' : ''}</text>
      <text x="40" y="320" font-size="11" fill="currentColor" fill-opacity="0.75">${p.type === 'spring' ? `2π√(${p.m} ÷ ${p.k})` : `2π√(${p.L} ÷ 9.8)`}</text>
      ${graphs}
      <text x="${gx + gw}" y="318" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">시간 → (두 주기)</text>
    `);
    return {
      cond: `${p.type === 'spring' ? `용수철 m = ${p.m} kg, k = ${p.k} N/m` : `단진자 L = ${p.L} m`}`,
      svg,
      metrics: [
        { label: '주기 T', value: `${c.T.toFixed(2)} s`, color: 'indigo' },
        { label: '진동수 f', value: `${(1 / c.T).toFixed(2)} Hz`, color: 'dark' },
        { label: '최대 속력 Aω', value: `${c.vmax.toFixed(2)} m/s`, color: 'teal' },
        { label: '최대 가속도 Aω²', value: `${c.amax.toFixed(2)} m/s²`, color: 'rose' },
      ],
    };
  },
};
