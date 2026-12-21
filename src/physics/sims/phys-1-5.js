import { slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물리 Ⅰ-5. 특수 상대성 이론: 시간 팽창과 길이 수축
const gammaOf = (b) => 1 / Math.sqrt(1 - b * b);

function clock(cx, cy, r, sec, label, col) {
  const a = (sec % 60) / 60 * 2 * Math.PI;
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const t = i / 12 * 2 * Math.PI;
    return `<line x1="${cx + Math.sin(t) * (r - 6)}" y1="${cy - Math.cos(t) * (r - 6)}" x2="${cx + Math.sin(t) * r}" y2="${cy - Math.cos(t) * r}" stroke="currentColor" stroke-opacity="0.5"/>`;
  }).join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="2.4"/>${ticks}
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(a) * (r - 10)}" y2="${cy - Math.cos(a) * (r - 10)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="3" fill="${col}"/>
    <text x="${cx}" y="${cy + r + 18}" text-anchor="middle" font-size="11" font-weight="700" fill="${col}">${label}</text>`;
}

export default {
  id: 'phys-1-5',
  defaults: { beta: 0.8, L0: 100, t0: 10 },
  animated: true,
  meta: {
    tags: ['로런츠 인자 γ', '고유 시간', '고유 길이'],
    subtitle: '광속에 가깝게 움직이는 우주선의 시계와 길이를 지구에서 볼 때 달라지는 모습',
    presets: [
      { label: '0.6c (γ = 1.25)', values: { beta: 0.6 } },
      { label: '0.8c (γ ≈ 1.67)', values: { beta: 0.8 } },
      { label: '0.99c (γ ≈ 7.1)', values: { beta: 0.99 } },
    ],
    summary: [
      '특수 상대성 이론의 두 가정: 모든 관성 좌표계에서 물리 법칙은 같고, 빛의 속력은 관찰자나 광원의 운동과 관계없이 c로 일정합니다.',
      '시간 팽창: 관찰자에 대해 움직이는 시계는 느리게 갑니다. 지구에서 잰 시간 t = γ t₀ (t₀은 우주선 안에서 잰 고유 시간).',
      '길이 수축: 움직이는 물체의 길이는 운동 방향으로 짧아 보입니다. L = L₀ / γ, 여기서 γ = 1/√(1 − v²/c²) ≥ 1입니다.',
    ],
    quizzes: [
      {
        q: '0.6c로 움직이는 우주선 안에서 4년이 흐를 때 지구에서 잰 시간은?',
        options: ['3.2년', '4년', '5년'],
        answer: 2,
        exp: 'γ = 1/√(1 − 0.36) = 1.25이므로 t = 1.25 × 4 = 5년입니다.',
      },
      {
        q: '지구에서 볼 때 0.6c로 지나가는 우주선(고유 길이 100 m)의 길이는?',
        options: ['60 m', '80 m', '125 m'],
        answer: 1,
        exp: 'L = L₀ / γ = 100 / 1.25 = 80 m입니다. 길이는 운동 방향으로만 줄어듭니다.',
      },
      {
        q: '우주선 안의 승무원이 자기 우주선의 길이를 재면?',
        options: ['고유 길이 그대로', '더 짧게', '더 길게'],
        answer: 0,
        exp: '승무원에게 우주선은 정지해 있으므로 고유 길이 L₀을 그대로 잽니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="26" cy="30" r="14" stroke="#3730A3" stroke-width="2"/><path d="M26 30V20" stroke="#3730A3" stroke-width="2"/><circle cx="94" cy="30" r="14" stroke="#BE185D" stroke-width="2"/><path d="M94 30l6 4" stroke="#BE185D" stroke-width="2"/><path d="M44 58h32l8-5-8-5H44z" fill="#0284C7" fill-opacity="0.8"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'beta', '우주선 속력 v / c', { min: 0, max: 0.99, step: 0.01, value: p.beta, unit: 'c', fmt: (v) => v.toFixed(2) })}
      ${slider(this.id, 'L0', '우주선 고유 길이 L₀', { min: 20, max: 200, step: 10, value: p.L0, unit: 'm' })}
      ${slider(this.id, 't0', '우주선 안에서 흐른 시간 t₀', { min: 1, max: 20, step: 1, value: p.t0, unit: '년' })}
      ${note('지구에 있는 관찰자가 우주선을 바라보는 상황입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const g = gammaOf(p.beta);
    const L = p.L0 / g;
    const earthSec = t * 6;
    const shipSec = earthSec / g;

    const shipLenPx = (L / 200) * 260;
    const shipX = 30 + ((t * 60 * Math.max(0.05, p.beta)) % 320);
    const sy = 220;
    const shipFull = (p.L0 / 200) * 260;

    // γ 그래프
    const gx = 410, gy = 150, gw = 200, gh = 130;
    const X = (b) => gx + b * gw;
    const Y = (gg) => gy + gh - Math.min(1, (gg - 1) / 7) * gh;
    const curve = [];
    for (let b = 0; b <= 0.991; b += 0.01) curve.push([X(b), Y(gammaOf(b))]);

    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">지구에서 본 모습 · v = ${p.beta.toFixed(2)}c</text>
      ${clock(90, 100, 46, earthSec, '지구 시계', '#3730A3')}
      ${clock(250, 100, 46, shipSec, '우주선 시계 (느림)', '#BE185D')}
      <text x="170" y="104" text-anchor="middle" font-size="12" fill="currentColor">vs</text>

      <line x1="20" y1="${sy + 32}" x2="390" y2="${sy + 32}" stroke="currentColor" stroke-opacity="0.25"/>
      <rect x="30" y="${sy - 50}" width="${shipFull}" height="18" rx="9" fill="none" stroke="#94A3B8" stroke-dasharray="4 3"/>
      <text x="${34 + shipFull}" y="${sy - 37}" font-size="10" fill="currentColor" fill-opacity="0.7">정지했을 때 ${p.L0} m</text>
      <g transform="translate(${shipX} 0)">
        <path d="M0 ${sy - 10}h${shipLenPx}l18 10-18 10H0z" fill="#0284C7" fill-opacity="0.85"/>
        <circle cx="${shipLenPx * 0.7}" cy="${sy}" r="4" fill="#fff"/>
        ${p.beta > 0.05 ? `<path d="M-6 ${sy - 6}h-${20 + p.beta * 30}M-6 ${sy + 6}h-${12 + p.beta * 26}" stroke="#F59E0B" stroke-width="2"/>` : ''}
      </g>
      <text x="30" y="${sy + 52}" font-size="12" fill="currentColor">움직이는 우주선 길이 L = ${p.L0} ÷ ${g.toFixed(2)} = <tspan font-weight="800" fill="#0284C7">${L.toFixed(1)} m</tspan></text>

      <text x="${gx}" y="${gy - 26}" font-size="12" font-weight="800" fill="currentColor">로런츠 인자 γ</text>
      ${axes(gx, gy, gw, gh, 'v / c', 'γ')}
      ${[0, 0.5, 1].map((b) => `<text x="${X(b)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${b}</text>`).join('')}
      ${[1, 4, 8].map((gg) => `<text x="${gx - 6}" y="${Y(gg) + 4}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">${gg}</text>`).join('')}
      ${polyline(curve, '#3730A3', 2.2)}
      <circle cx="${X(p.beta)}" cy="${Y(g)}" r="5" fill="#BE185D"/>
      <text x="${X(p.beta) - 8}" y="${Y(g) - 8}" text-anchor="end" font-size="11" font-weight="800" fill="#BE185D">γ = ${g.toFixed(2)}</text>
      <text x="${gx}" y="60" font-size="12" fill="currentColor">우주선에서 ${p.t0}년 흐르는 동안</text>
      <text x="${gx}" y="82" font-size="12" fill="currentColor">지구에서는 <tspan font-weight="800" fill="#3730A3">${(g * p.t0).toFixed(1)}년</tspan>이 흐릅니다.</text>
    `);
    return {
      cond: `v = ${p.beta.toFixed(2)}c · γ = ${g.toFixed(3)}`,
      svg,
      metrics: [
        { label: '로런츠 인자 γ', value: g.toFixed(3), color: 'rose' },
        { label: '지구에서 잰 시간', value: `${(g * p.t0).toFixed(2)} 년`, color: 'indigo' },
        { label: '지구에서 본 길이', value: `${L.toFixed(1)} m`, color: 'teal' },
        { label: '시계 빠르기 비', value: `1 : ${(1 / g).toFixed(2)}`, color: 'dark' },
      ],
    };
  },
};
