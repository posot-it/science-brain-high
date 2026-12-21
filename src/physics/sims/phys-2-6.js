import { slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물리 Ⅱ-1. 쿨롱 법칙과 전기력
const K = 9e9;
const force = (q1, q2, rCm) => (K * q1 * 1e-6 * q2 * 1e-6) / Math.pow(rCm / 100, 2);

export default {
  id: 'phys-2-6',
  defaults: { q1: 3, q2: -2, r: 20 },
  meta: {
    tags: ['F = kq₁q₂/r²', '인력과 척력', '거리 제곱 반비례'],
    subtitle: '두 점전하 사이 전기력의 방향과 크기가 전하량·거리에 따라 바뀌는 모습',
    presets: [
      { label: '다른 부호 (인력)', values: { q1: 3, q2: -2, r: 20 } },
      { label: '같은 부호 (척력)', values: { q1: 3, q2: 3, r: 20 } },
      { label: '거리 2배 → 힘 1/4', values: { q1: 3, q2: 3, r: 40 } },
    ],
    summary: [
      '두 전하 사이의 전기력은 같은 부호면 서로 밀고(척력), 다른 부호면 서로 당깁니다(인력).',
      '쿨롱 법칙: 전기력의 크기는 두 전하량의 곱에 비례하고 거리의 제곱에 반비례합니다. F = k q₁q₂ / r² (k = 9 × 10⁹ N·m²/C²)',
      '두 전하가 서로에게 주는 힘은 작용·반작용 관계라서 전하량이 달라도 크기는 같고 방향은 반대입니다.',
    ],
    quizzes: [
      {
        q: '두 점전하 사이의 거리를 2배로 늘리면 전기력의 크기는?',
        options: ['2배', '1/2배', '1/4배'],
        answer: 2,
        exp: '전기력은 거리의 제곱에 반비례하므로 (1/2)² = 1/4배가 됩니다.',
      },
      {
        q: '+3 μC와 −1 μC 전하가 서로에게 주는 힘의 크기를 비교하면?',
        options: ['+3 μC가 받는 힘이 3배 크다', '−1 μC가 받는 힘이 3배 크다', '두 힘의 크기는 같다'],
        answer: 2,
        exp: '두 힘은 작용·반작용 관계로 크기가 같고 방향이 반대입니다.',
      },
      {
        q: '한 전하의 전하량만 3배로 늘리고 거리는 그대로 두면 전기력은?',
        options: ['3배', '9배', '변하지 않는다'],
        answer: 0,
        exp: '전기력은 전하량의 곱에 비례하므로 한쪽만 3배가 되면 힘도 3배입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="34" cy="36" r="13" fill="#BE185D" fill-opacity="0.85"/><text x="34" y="41" text-anchor="middle" font-size="14" fill="#fff">+</text><circle cx="86" cy="36" r="11" fill="#0284C7" fill-opacity="0.85"/><text x="86" y="41" text-anchor="middle" font-size="14" fill="#fff">−</text><path d="M49 36h12M71 36H59" stroke="#3730A3" stroke-width="2"/><path d="M61 36l-5-3v6zM59 36l5-3v6z" fill="#3730A3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'q1', '전하 A', { min: -5, max: 5, step: 1, value: p.q1, unit: 'μC', fmt: (v) => (v > 0 ? `+${v}` : `${v}`) })}
      ${slider(this.id, 'q2', '전하 B', { min: -5, max: 5, step: 1, value: p.q2, unit: 'μC', fmt: (v) => (v > 0 ? `+${v}` : `${v}`) })}
      ${slider(this.id, 'r', '두 전하 사이 거리', { min: 5, max: 50, step: 1, value: p.r, unit: 'cm' })}
      ${note('k = 9 × 10⁹ N·m²/C², 1 μC = 10⁻⁶ C. 화살표 길이는 힘의 크기를 나타냅니다.', 'slate')}
    `;
  },

  render(p) {
    const F = force(p.q1, p.q2, p.r);
    const mag = Math.abs(F);
    const rep = F > 0; // 같은 부호 → 척력
    const cy = 110;
    const ax = 200 - p.r * 2.2, bx = 200 + p.r * 2.2;
    const col = (q) => (q > 0 ? '#BE185D' : q < 0 ? '#0284C7' : '#94A3B8');
    const rad = (q) => 14 + Math.abs(q) * 3;
    const len = mag === 0 ? 0 : Math.min(110, 18 + Math.log10(1 + mag) * 45);
    const arr = (x, dir) => {
      if (len === 0) return '';
      const x2 = x + dir * len;
      return `<line x1="${x}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="#3730A3" stroke-width="4"/><path d="M${x2 + dir * 9} ${cy}l${-dir * 11} -7v14z" fill="#3730A3"/>`;
    };
    const dirA = rep ? -1 : 1, dirB = -dirA;
    const sgn = (q) => (q > 0 ? '+' : q < 0 ? '−' : '0');

    // F-r 그래프
    const gx = 60, gy = 210, gw = 520, gh = 90;
    const fMax = Math.max(0.5, Math.abs(force(p.q1, p.q2, 5)));
    const X = (r) => gx + ((r - 5) / 45) * gw;
    const Y = (f) => gy + gh - Math.min(1, f / fMax) * gh;
    const curve = [];
    for (let r = 5; r <= 50; r += 0.5) curve.push([X(r), Y(Math.abs(force(p.q1, p.q2, r)))]);

    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">${F === 0 ? '전하가 0이면 힘이 없습니다' : rep ? '같은 부호 → 서로 미는 힘 (척력)' : '다른 부호 → 서로 당기는 힘 (인력)'}</text>
      <line x1="${ax}" y1="${cy + 40}" x2="${bx}" y2="${cy + 40}" stroke="currentColor" stroke-opacity="0.4"/>
      <path d="M${ax} ${cy + 34}v12M${bx} ${cy + 34}v12" stroke="currentColor" stroke-opacity="0.4"/>
      <text x="200" y="${cy + 58}" text-anchor="middle" font-size="11" fill="currentColor">r = ${p.r} cm</text>
      ${arr(ax + dirA * rad(p.q1) * (dirA > 0 ? 1 : 1), dirA)}
      ${arr(bx + dirB * rad(p.q2), dirB)}
      <circle cx="${ax}" cy="${cy}" r="${rad(p.q1)}" fill="${col(p.q1)}" fill-opacity="0.9"/>
      <text x="${ax}" y="${cy + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${sgn(p.q1)}</text>
      <circle cx="${bx}" cy="${cy}" r="${rad(p.q2)}" fill="${col(p.q2)}" fill-opacity="0.9"/>
      <text x="${bx}" y="${cy + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${sgn(p.q2)}</text>
      <text x="${ax}" y="${cy - rad(p.q1) - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">A ${p.q1} μC</text>
      <text x="${bx}" y="${cy - rad(p.q2) - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">B ${p.q2} μC</text>
      <rect x="430" y="60" width="190" height="96" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="444" y="84" font-size="11" fill="currentColor" fill-opacity="0.75">F = k q₁q₂ / r²</text>
      <text x="444" y="108" font-size="11" fill="currentColor">= 9×10⁹ × ${Math.abs(p.q1)}×10⁻⁶ × ${Math.abs(p.q2)}×10⁻⁶</text>
      <text x="444" y="124" font-size="11" fill="currentColor">  ÷ (${(p.r / 100).toFixed(2)})²</text>
      <text x="444" y="146" font-size="15" font-weight="800" font-family="JetBrains Mono" fill="#3730A3">${mag.toFixed(mag < 1 ? 3 : 2)} N</text>

      <text x="${gx}" y="${gy - 14}" font-size="12" font-weight="800" fill="currentColor">거리에 따른 전기력 크기</text>
      ${axes(gx, gy, gw, gh, '거리 r (cm)', '')}
      ${[5, 10, 20, 30, 40, 50].map((r) => `<text x="${X(r)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${r}</text>`).join('')}
      ${polyline(curve, '#3730A3', 2)}
      <circle cx="${X(p.r)}" cy="${Y(mag)}" r="5" fill="#BE185D"/>
    `);
    return {
      cond: `q₁ = ${p.q1} μC · q₂ = ${p.q2} μC · r = ${p.r} cm`,
      svg,
      metrics: [
        { label: '전기력 크기', value: `${mag.toFixed(mag < 1 ? 3 : 2)} N`, color: 'indigo' },
        { label: '힘의 종류', value: F === 0 ? '없음' : rep ? '척력 (밀어냄)' : '인력 (당김)', color: 'rose', small: true },
        { label: '거리 2배일 때', value: `${(mag / 4).toFixed(mag < 4 ? 3 : 2)} N`, color: 'teal' },
        { label: 'A와 B가 받는 힘', value: '크기 같음 · 방향 반대', color: 'dark', small: true },
      ],
    };
  },
};
