import { slider, choice, note, stageSvg } from '../../lab-kit/ui.js';

// 물리 Ⅰ-2. 운동량 보존과 충돌 (일직선 위 두 수레)
const K = 22; // 1 m/s = 22 px/s

function calc(p) {
  const { m1, v1, m2, v2, e } = p;
  const P = m1 * v1 + m2 * v2;
  const approaching = v1 > v2;
  const u1 = approaching ? (P - m2 * e * (v1 - v2)) / (m1 + m2) : v1;
  const u2 = approaching ? (P + m1 * e * (v1 - v2)) / (m1 + m2) : v2;
  const keBefore = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const keAfter = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
  return { P, u1, u2, keBefore, keAfter, approaching, P2: m1 * u1 + m2 * u2 };
}

const fmt = (x) => (Math.abs(x) < 0.005 ? '0.00' : x.toFixed(2));

export default {
  id: 'phys-1-2',
  defaults: { m1: 2, v1: 4, m2: 2, v2: 0, e: 1 },
  animated: true,
  meta: {
    tags: ['운동량 보존', '탄성·비탄성 충돌', '충격량'],
    subtitle: '두 수레가 부딪칠 때 운동량은 보존되고 운동 에너지는 충돌 종류에 따라 줄어드는 모습',
    presets: [
      { label: '같은 질량 탄성 충돌 (속도 교환)', values: { m1: 2, v1: 4, m2: 2, v2: 0, e: 1 } },
      { label: '완전 비탄성 (붙어서 함께)', values: { m1: 2, v1: 4, m2: 2, v2: 0, e: 0 } },
      { label: '마주 보고 달려와 충돌', values: { m1: 3, v1: 3, m2: 1, v2: -3, e: 1 } },
    ],
    summary: [
      '운동량은 질량과 속도의 곱(p = mv)이고, 외력이 없으면 충돌 전후 운동량의 합은 항상 보존됩니다.',
      '충돌할 때 두 물체가 서로 주고받는 충격량(힘 × 시간)은 크기가 같고 방향이 반대이며, 충격량은 운동량의 변화량과 같습니다.',
      '탄성 충돌(반발 계수 e = 1)에서는 운동 에너지도 보존되지만, 비탄성 충돌에서는 일부가 열·소리로 바뀌고 두 물체가 붙으면(e = 0) 손실이 가장 큽니다.',
    ],
    quizzes: [
      {
        q: '2 kg 수레가 4 m/s로 정지한 2 kg 수레와 부딪쳐 한 덩어리가 되었습니다. 충돌 뒤 속력은?',
        options: ['1 m/s', '2 m/s', '4 m/s'],
        answer: 1,
        exp: '운동량 보존: 2 × 4 = (2 + 2) × v, v = 2 m/s입니다.',
      },
      {
        q: '위 충돌에서 줄어든 운동 에너지는?',
        options: ['0 J', '8 J', '16 J'],
        answer: 1,
        exp: '충돌 전 ½ × 2 × 4² = 16 J, 충돌 뒤 ½ × 4 × 2² = 8 J이므로 8 J이 열·소리 등으로 바뀌었습니다.',
      },
      {
        q: '질량이 같은 두 물체가 탄성 충돌하고 한 물체가 처음에 정지해 있었다면 충돌 뒤에는?',
        options: ['두 물체가 함께 움직인다', '두 물체의 속도가 서로 바뀐다', '두 물체 모두 정지한다'],
        answer: 1,
        exp: '질량이 같은 탄성 충돌에서는 속도가 교환되어 움직이던 물체는 멈추고 정지했던 물체가 같은 속도로 나아갑니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M6 52H114" stroke="#64748B" stroke-width="1.5"/><rect x="22" y="32" width="26" height="16" rx="3" fill="#3730A3"/><rect x="66" y="32" width="26" height="16" rx="3" fill="#0284C7"/><path d="M50 26h12" stroke="#BE185D" stroke-width="2"/><path d="M62 26l-4-3v6z" fill="#BE185D"/><path d="M54 40l4-4 4 4-4 4z" fill="#F59E0B"/></svg>`,
  },

  controls(p) {
    return `
      <div class="p-3 rounded-xl border border-indigo-200 dark:border-indigo-800 space-y-2">
        <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">수레 A (왼쪽)</div>
        ${slider(this.id, 'm1', '질량', { min: 1, max: 6, step: 0.5, value: p.m1, unit: 'kg', fmt: (v) => v.toFixed(1) })}
        ${slider(this.id, 'v1', '처음 속도 (오른쪽 +)', { min: -2, max: 6, step: 0.5, value: p.v1, unit: 'm/s', fmt: (v) => v.toFixed(1) })}
      </div>
      <div class="p-3 rounded-xl border border-sky-200 dark:border-sky-800 space-y-2">
        <div class="text-xs font-bold text-sky-700 dark:text-sky-300">수레 B (오른쪽)</div>
        ${slider(this.id, 'm2', '질량', { min: 1, max: 6, step: 0.5, value: p.m2, unit: 'kg', fmt: (v) => v.toFixed(1) })}
        ${slider(this.id, 'v2', '처음 속도 (오른쪽 +)', { min: -6, max: 4, step: 0.5, value: p.v2, unit: 'm/s', fmt: (v) => v.toFixed(1) })}
      </div>
      ${choice(this.id, 'e', '충돌 종류 (반발 계수 e)', [
        { value: 1, label: '탄성 (e = 1)' },
        { value: 0.5, label: '비탄성 (e = 0.5)' },
        { value: 0, label: '완전 비탄성 (e = 0)' },
      ], p.e, 3)}
      ${calc(p).approaching ? '' : note('A가 B보다 빠르지 않으면 두 수레가 만나지 않습니다. A의 속도를 더 크게 해 보세요.', 'amber')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    const w1 = 34 + p.m1 * 8, w2 = 34 + p.m2 * 8;
    const x1s = 60, x2s = 380;
    const gap = x2s - (x1s + w1);
    const tc = c.approaching ? gap / ((p.v1 - p.v2) * K) : Infinity;
    const loop = Math.min(9, (isFinite(tc) ? tc : 3) + 3);
    const tt = t % loop;
    let x1, x2, va, vb;
    if (tt < tc) {
      x1 = x1s + p.v1 * K * tt; x2 = x2s + p.v2 * K * tt; va = p.v1; vb = p.v2;
    } else {
      const xc1 = x1s + p.v1 * K * tc, xc2 = x2s + p.v2 * K * tc;
      x1 = xc1 + c.u1 * K * (tt - tc); x2 = xc2 + c.u2 * K * (tt - tc); va = c.u1; vb = c.u2;
    }
    const clampX = (x) => Math.max(-200, Math.min(820, x));
    x1 = clampX(x1); x2 = clampX(x2);
    const after = tt >= tc;
    const flash = after && tt - tc < 0.25;
    const y0 = 120;
    const arrow = (x, v, color) => {
      if (Math.abs(v) < 0.05) return '';
      const len = v * 12;
      return `<line x1="${x}" y1="${y0 - 34}" x2="${x + len}" y2="${y0 - 34}" stroke="${color}" stroke-width="3"/><path d="M${x + len + Math.sign(v) * 8} ${y0 - 34}l${-Math.sign(v) * 9} -5v10z" fill="${color}"/>`;
    };

    // 운동량 막대 (충돌 전 / 후)
    const bar = (x, label, pa, pb) => {
      const s = 7; // 1 kg·m/s = 7 px
      const base = 270;
      const seg = (from, val, color) => {
        const x0 = base + Math.min(from, from + val) * s;
        return `<rect x="${x0}" y="${x}" width="${Math.abs(val) * s}" height="16" fill="${color}" fill-opacity="0.85"/>`;
      };
      return `<text x="40" y="${x + 12}" font-size="11" fill="currentColor">${label}</text>
        ${seg(0, pa, '#3730A3')}${seg(pa, pb, '#0284C7')}
        <text x="${base + (pa + pb) * s + (pa + pb >= 0 ? 6 : -6)}" y="${x + 12}" text-anchor="${pa + pb >= 0 ? 'start' : 'end'}" font-size="11" font-weight="700" fill="currentColor">${fmt(pa + pb)}</text>`;
    };

    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">${after ? '충돌 뒤' : '충돌 전'} · ${tt.toFixed(1)} s</text>
      <rect x="0" y="${y0 + 30}" width="640" height="8" fill="#CBD5E1"/>
      ${flash ? `<circle cx="${x1 + w1}" cy="${y0 + 4}" r="20" fill="#F59E0B" fill-opacity="0.5"/>` : ''}
      <g><rect x="${x1}" y="${y0 - 16}" width="${w1}" height="40" rx="6" fill="#3730A3"/>
        <text x="${x1 + w1 / 2}" y="${y0 + 9}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">A ${p.m1}kg</text>
        <circle cx="${x1 + 10}" cy="${y0 + 27}" r="6" fill="#1E293B"/><circle cx="${x1 + w1 - 10}" cy="${y0 + 27}" r="6" fill="#1E293B"/>
        ${arrow(x1 + w1 / 2, va, '#3730A3')}</g>
      <g><rect x="${x2}" y="${y0 - 16}" width="${w2}" height="40" rx="6" fill="#0284C7"/>
        <text x="${x2 + w2 / 2}" y="${y0 + 9}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">B ${p.m2}kg</text>
        <circle cx="${x2 + 10}" cy="${y0 + 27}" r="6" fill="#1E293B"/><circle cx="${x2 + w2 - 10}" cy="${y0 + 27}" r="6" fill="#1E293B"/>
        ${arrow(x2 + w2 / 2, vb, '#0284C7')}</g>

      <text x="40" y="200" font-size="12" font-weight="800" fill="currentColor">운동량 (kg·m/s) · <tspan fill="#3730A3">A</tspan> + <tspan fill="#0284C7">B</tspan></text>
      <line x1="270" y1="208" x2="270" y2="268" stroke="currentColor" stroke-opacity="0.4"/>
      ${bar(214, '충돌 전', p.m1 * p.v1, p.m2 * p.v2)}
      ${bar(244, '충돌 뒤', p.m1 * c.u1, p.m2 * c.u2)}
      <text x="40" y="300" font-size="12" fill="currentColor">충돌 뒤 속도: A <tspan font-weight="800" fill="#3730A3">${fmt(c.u1)} m/s</tspan>, B <tspan font-weight="800" fill="#0284C7">${fmt(c.u2)} m/s</tspan></text>
      <text x="40" y="322" font-size="12" fill="currentColor">운동 에너지: ${c.keBefore.toFixed(1)} J → ${c.keAfter.toFixed(1)} J</text>
    `);
    return {
      cond: `e = ${p.e} · 운동량 합 ${fmt(c.P)} kg·m/s`,
      svg,
      metrics: [
        { label: '충돌 전 운동량 합', value: `${fmt(c.P)} kg·m/s`, color: 'indigo' },
        { label: '충돌 뒤 운동량 합', value: `${fmt(c.P2)} kg·m/s`, color: 'indigo' },
        { label: '줄어든 운동 에너지', value: `${(c.keBefore - c.keAfter).toFixed(1)} J`, color: 'rose' },
        { label: 'B가 받은 충격량', value: `${fmt(p.m2 * (c.u2 - p.v2))} N·s`, color: 'teal' },
      ],
    };
  },
};
