import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 전자기 Ⅱ-1. 자기장 속 하전 입자의 원운동 (자기장: 종이면에 들어가는 방향)
const E = 1.6e-19;
const MP = 1.67e-27;
const PARTICLES = {
  p: { name: '양성자', q: 1, m: MP, color: '#BE185D', zoom: 1 },
  d: { name: '중양성자', q: 1, m: 2 * MP, color: '#D97706', zoom: 1 },
  a: { name: '알파 입자', q: 2, m: 4 * MP, color: '#3730A3', zoom: 1 },
  e: { name: '전자', q: -1, m: 9.11e-31, color: '#0284C7', zoom: 1000 },
};

function calc(p) {
  const pt = PARTICLES[p.kind];
  const v = p.v * 1e5, B = p.B / 1000;
  const r = (pt.m * v) / (Math.abs(pt.q) * E * B);
  const T = (2 * Math.PI * pt.m) / (Math.abs(pt.q) * E * B);
  const F = Math.abs(pt.q) * E * v * B;
  return { pt, r, T, F };
}

export default {
  id: 'em-2-2',
  defaults: { kind: 'p', v: 5, B: 50 },
  animated: true,
  meta: {
    tags: ['로런츠 힘', '원운동 반지름', '질량 분석기'],
    subtitle: '균일한 자기장에 수직으로 들어온 하전 입자가 로런츠 힘을 받아 원운동하는 모습',
    presets: [
      { label: '양성자 기본', values: { kind: 'p', v: 5, B: 50 } },
      { label: '속력 2배 → 반지름 2배', values: { kind: 'p', v: 10, B: 50 } },
      { label: '전자는 반대로 돈다', values: { kind: 'e', v: 5, B: 50 } },
    ],
    summary: [
      '자기장 속에서 움직이는 전하는 속도와 자기장에 모두 수직인 로런츠 힘 F = qvB를 받습니다. 방향은 오른손(양전하) 법칙으로 정하고, 음전하는 반대입니다.',
      '로런츠 힘은 항상 속도에 수직이라 일을 하지 않으므로 속력은 변하지 않고 방향만 바뀌어 등속 원운동을 합니다. 반지름 r = mv / (qB)',
      '주기 T = 2πm / (qB)는 속력과 관계없습니다. 질량이 다르면 반지름이 달라지므로 질량 분석기에서 동위 원소를 구별할 수 있습니다.',
    ],
    quizzes: [
      {
        q: '자기장 속 하전 입자의 속력을 2배로 하면 원운동 반지름은?',
        options: ['2배', '1/2배', '변하지 않는다'],
        answer: 0,
        exp: 'r = mv / (qB)이므로 속력에 비례해 2배가 됩니다.',
      },
      {
        q: '위 경우 원운동의 주기는?',
        options: ['2배', '1/2배', '변하지 않는다'],
        answer: 2,
        exp: 'T = 2πm / (qB)에는 속력이 없으므로 주기는 그대로입니다. 반지름과 속력이 함께 2배가 되기 때문입니다.',
      },
      {
        q: '자기장이 하전 입자에 하는 일은?',
        options: ['항상 양수', '항상 0', '속력에 비례'],
        answer: 1,
        exp: '로런츠 힘은 운동 방향과 항상 수직이라 일을 하지 않고, 입자의 운동 에너지는 일정합니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><g stroke="#94A3B8" stroke-width="1"><path d="M14 12l6 6M20 12l-6 6M100 12l6 6M106 12l-6 6M14 52l6 6M20 52l-6 6M100 52l6 6M106 52l-6 6"/></g><circle cx="60" cy="35" r="22" stroke="#BE185D" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="60" cy="57" r="4" fill="#BE185D"/><path d="M60 57h14" stroke="#0284C7" stroke-width="2"/><path d="M60 57v-12" stroke="#3730A3" stroke-width="2"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'kind', '입자', Object.entries(PARTICLES).map(([value, x]) => ({ value, label: x.name })), p.kind, 4)}
      ${slider(this.id, 'v', '속력', { min: 1, max: 10, step: 0.5, value: p.v, unit: '×10⁵ m/s', fmt: (v) => v.toFixed(1) })}
      ${slider(this.id, 'B', '자기장 세기', { min: 10, max: 100, step: 5, value: p.B, unit: 'mT' })}
      ${note(p.kind === 'e' ? '전자는 반지름이 아주 작아서 그림을 1000배 확대해 그렸습니다.' : '자기장은 종이면에 들어가는 방향(⊗)입니다. 입자는 맨 아래에서 오른쪽으로 들어옵니다.', p.kind === 'e' ? 'amber' : 'slate')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    const pt = c.pt;
    const rTrue = c.r * pt.zoom * 600; // 1 m = 600 px
    const rPx = Math.min(140, rTrue);
    const shrunk = rTrue > 140;
    const cx = 230, bottom = 300;
    const ccw = pt.q > 0; // 양전하: 시계 반대 방향
    const cy = bottom - rPx;
    const w = 1.6; // 화면 각속도
    const th = t * w;
    // 맨 아래(−90°)에서 오른쪽으로 출발
    const a = -Math.PI / 2 + (ccw ? th : -th);
    const x = cx + rPx * Math.cos(a), y = cy - rPx * Math.sin(a);
    const vx = ccw ? -Math.sin(a) : Math.sin(a), vy = ccw ? -Math.cos(a) : Math.cos(a); // 화면 좌표
    const fx = (cx - x) / rPx, fy = (cy - y) / rPx;
    const crosses = [];
    for (let gx = 40; gx < 440; gx += 40) for (let gy = 40; gy < 320; gy += 40) crosses.push(`<path d="M${gx - 4} ${gy - 4}l8 8M${gx + 4} ${gy - 4}l-8 8" stroke="#94A3B8" stroke-width="1.2"/>`);
    const arrow = (dx, dy, len, col) => {
      const x2 = x + dx * len, y2 = y + dy * len;
      return `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="3"/><path d="M${x2} ${y2}l-9 -5v10z" transform="rotate(${(Math.atan2(dy, dx) * 180) / Math.PI} ${x2} ${y2})" fill="${col}"/>`;
    };
    const sci = (v, unit) => { const ex = Math.floor(Math.log10(v)); return `${(v / 10 ** ex).toFixed(2)}×10${String(ex).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])} ${unit}`; };

    const svg = stageSvg(`
      ${crosses.join('')}
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${pt.name} · ${ccw ? '시계 반대 방향' : '시계 방향'}으로 회전${pt.zoom > 1 ? ' (1000배 확대)' : ''}${shrunk ? ' · 원이 커서 줄여 그림' : ''}</text>
      <circle cx="${cx}" cy="${cy}" r="${rPx}" fill="none" stroke="${pt.color}" stroke-dasharray="4 4" stroke-opacity="0.6"/>
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${bottom}" stroke="currentColor" stroke-opacity="0.35"/>
      <text x="${cx + 4}" y="${cy + rPx / 2}" font-size="10" fill="currentColor" fill-opacity="0.7">r</text>
      <line x1="20" y1="${bottom}" x2="${cx}" y2="${bottom}" stroke="${pt.color}" stroke-opacity="0.35" stroke-dasharray="2 3"/>
      ${arrow(vx, vy, 40, '#0284C7')}
      ${arrow(fx, fy, 32, '#BE185D')}
      <circle cx="${x}" cy="${y}" r="7" fill="${pt.color}" stroke="#fff" stroke-width="1.5"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${pt.q > 0 ? '+' : '−'}</text>
      <rect x="460" y="40" width="160" height="190" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="472" y="62" font-size="11" fill="#0284C7" font-weight="700">━ 속도 v</text>
      <text x="472" y="80" font-size="11" fill="#BE185D" font-weight="700">━ 로런츠 힘 (중심 방향)</text>
      <text x="472" y="108" font-size="11" fill="currentColor">r = mv / qB</text>
      <text x="472" y="128" font-size="13" font-weight="800" font-family="JetBrains Mono" fill="${pt.color}">${c.r >= 0.01 ? (c.r * 100).toFixed(1) + ' cm' : (c.r * 1e6).toFixed(0) + ' μm'}</text>
      <text x="472" y="156" font-size="11" fill="currentColor">T = 2πm / qB</text>
      <text x="472" y="176" font-size="12" font-weight="800" font-family="JetBrains Mono" fill="currentColor">${sci(c.T, 's')}</text>
      <text x="472" y="206" font-size="10" fill="currentColor" fill-opacity="0.7">⊗ 자기장 ${p.B} mT</text>
    `);
    return {
      cond: `${pt.name} · v = ${p.v}×10⁵ m/s · B = ${p.B} mT`,
      svg,
      metrics: [
        { label: '원운동 반지름', value: c.r >= 0.01 ? `${(c.r * 100).toFixed(1)} cm` : `${(c.r * 1e6).toFixed(0)} μm`, color: 'rose' },
        { label: '주기', value: sci(c.T, 's'), color: 'indigo', small: true },
        { label: '로런츠 힘', value: sci(c.F, 'N'), color: 'teal', small: true },
        { label: '회전 방향', value: ccw ? '시계 반대' : '시계', color: 'dark' },
      ],
    };
  },
};
