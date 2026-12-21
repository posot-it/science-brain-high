import { slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 역학 Ⅱ-1. 케플러 법칙과 타원 궤도 (태양 질량, 거리 AU, 주기 년)
function solveE(M, e) {
  let E = M;
  for (let i = 0; i < 20; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}
// 평균 근점 이각 M(0~2π) → 궤도 위치 (초점 = 원점)
function posAt(M, a, e) {
  const E = solveE(M, e);
  const b = a * Math.sqrt(1 - e * e);
  return [a * (Math.cos(E) - e), b * Math.sin(E)];
}

export default {
  id: 'mech-2-4',
  defaults: { e: 0.5, a: 1.5, sweep: true },
  animated: true,
  meta: {
    tags: ['타원 궤도', '면적 속도 일정', 'T² ∝ a³'],
    subtitle: '행성이 태양 둘레를 도는 타원 궤도와 같은 시간 동안 쓸고 지나가는 넓이',
    presets: [
      { label: '지구에 가까운 궤도 (e ≈ 0)', values: { e: 0.02, a: 1 } },
      { label: '찌그러진 궤도 (e = 0.7)', values: { e: 0.7, a: 2 } },
      { label: '긴반지름 4배 → 주기 8배', values: { e: 0.3, a: 4 } },
    ],
    summary: [
      '케플러 제1법칙(타원 궤도 법칙): 행성은 태양을 한 초점으로 하는 타원 궤도를 돕니다. 이심률 e가 클수록 더 찌그러진 타원입니다.',
      '케플러 제2법칙(면적 속도 일정 법칙): 행성과 태양을 잇는 선분은 같은 시간 동안 같은 넓이를 쓸고 지나가므로 태양에 가까운 근일점에서 빠르고 먼 원일점에서 느립니다.',
      '케플러 제3법칙(조화 법칙): 공전 주기의 제곱은 궤도 긴반지름의 세제곱에 비례합니다(T² ∝ a³). 이 법칙들은 만유인력 법칙으로 설명됩니다.',
    ],
    quizzes: [
      {
        q: '행성의 공전 속력이 가장 빠른 곳은?',
        options: ['근일점', '원일점', '어디서나 같다'],
        answer: 0,
        exp: '면적 속도가 일정하므로 태양과 가까운 근일점에서 속력이 가장 빠릅니다.',
      },
      {
        q: '궤도 긴반지름이 지구의 4배인 행성의 공전 주기는?',
        options: ['4년', '8년', '16년'],
        answer: 1,
        exp: 'T² ∝ a³이므로 T = 4^1.5 = 8년입니다.',
      },
      {
        q: '근일점 거리가 1 AU, 원일점 거리가 3 AU인 행성에서 근일점 속력은 원일점 속력의 몇 배?',
        options: ['1/3배', '3배', '9배'],
        answer: 1,
        exp: '근일점과 원일점에서 r × v가 같으므로(면적 속도 일정) v근 / v원 = 3 / 1 = 3배입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><ellipse cx="60" cy="36" rx="48" ry="26" stroke="#94A3B8"/><circle cx="34" cy="36" r="5" fill="#F59E0B"/><path d="M34 36L12 36L14 26Z" fill="#3730A3" fill-opacity="0.35"/><path d="M34 36L108 36L107 42Z" fill="#0284C7" fill-opacity="0.35"/><circle cx="14" cy="26" r="3" fill="#3730A3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'e', '이심률 e', { min: 0, max: 0.8, step: 0.02, value: p.e, fmt: (v) => v.toFixed(2) })}
      ${slider(this.id, 'a', '긴반지름 a', { min: 0.5, max: 5, step: 0.5, value: p.a, unit: 'AU', fmt: (v) => v.toFixed(1) })}
      ${toggle(this.id, 'sweep', '같은 시간 동안 쓸고 간 넓이 보기', p.sweep)}
      ${note('태양 질량의 별 둘레 궤도입니다 (지구: a = 1 AU, T = 1년). 그림 크기는 a에 맞춰 늘거나 줄어듭니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const { a, e } = p;
    const T = Math.pow(a, 1.5);
    const fx = 300, fy = 170; // 초점(태양)
    const sc = Math.min(160 / (a * (1 - e)), 280 / (a * (1 + e)), 135 / (a * Math.sqrt(1 - e * e))); // 화면 맞춤
    const S = ([x, y]) => [fx + x * sc, fy - y * sc];
    const b = a * Math.sqrt(1 - e * e);
    const cxE = fx - a * e * sc;
    const M = ((t * 0.9) % (2 * Math.PI));
    const pl = S(posAt(M, a, e));
    const r = (pp) => Math.hypot(...pp);
    const sector = (M0, M1, col) => {
      let d = `M${fx} ${fy}`;
      for (let i = 0; i <= 16; i++) { const q = S(posAt(M0 + ((M1 - M0) * i) / 16, a, e)); d += `L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }
      return `<path d="${d}Z" fill="${col}" fill-opacity="0.3" stroke="${col}" stroke-opacity="0.6"/>`;
    };
    const dM = 0.6; // 같은 시간 간격
    const peri = a * (1 - e), aph = a * (1 + e);
    // 비스-비바 식으로 속력 (AU/년 → km/s: ×4.74)
    const speed = (rr) => 2 * Math.PI * Math.sqrt(2 / rr - 1 / a) * 4.74;
    const rNow = r(posAt(M, a, e));

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">타원 궤도 · 지금 속력 ${speed(rNow).toFixed(1)} km/s</text>
      <ellipse cx="${cxE}" cy="${fy}" rx="${a * sc}" ry="${b * sc}" fill="none" stroke="#94A3B8" stroke-width="1.6"/>
      ${p.sweep ? sector(-dM / 2, dM / 2, '#3730A3') + sector(Math.PI - dM / 2, Math.PI + dM / 2, '#0284C7') : ''}
      ${e > 0.01 ? `<circle cx="${cxE - a * e * sc}" cy="${fy}" r="3" fill="#94A3B8"/>` : ''}
      <circle cx="${fx}" cy="${fy}" r="12" fill="#F59E0B"/>
      <text x="${fx}" y="${fy + 28}" text-anchor="middle" font-size="10" fill="currentColor">태양 (초점)</text>
      <line x1="${fx}" y1="${fy}" x2="${pl[0]}" y2="${pl[1]}" stroke="#BE185D" stroke-opacity="0.6"/>
      <circle cx="${pl[0]}" cy="${pl[1]}" r="7" fill="#BE185D"/>
      <text x="${S([peri, 0])[0] + 6}" y="${fy - 8}" font-size="10" fill="#3730A3">근일점</text>
      <text x="${S([-aph, 0])[0] - 6}" y="${fy - 8}" text-anchor="end" font-size="10" fill="#0284C7">원일점</text>
      <rect x="470" y="40" width="150" height="190" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="482" y="62" font-size="11" fill="currentColor" fill-opacity="0.75">근일점 ${peri.toFixed(2)} AU</text>
      <text x="482" y="80" font-size="12" font-weight="800" fill="#3730A3">${speed(peri).toFixed(1)} km/s</text>
      <text x="482" y="106" font-size="11" fill="currentColor" fill-opacity="0.75">원일점 ${aph.toFixed(2)} AU</text>
      <text x="482" y="124" font-size="12" font-weight="800" fill="#0284C7">${speed(aph).toFixed(1)} km/s</text>
      <text x="482" y="152" font-size="11" fill="currentColor" fill-opacity="0.75">T² = a³</text>
      <text x="482" y="170" font-size="11" fill="currentColor">${T.toFixed(2)}² = ${(T * T).toFixed(2)}</text>
      <text x="482" y="186" font-size="11" fill="currentColor">${a.toFixed(1)}³ = ${(a * a * a).toFixed(2)}</text>
      ${p.sweep ? `<text x="482" y="214" font-size="10" fill="currentColor">두 부채꼴 넓이는 같음</text>` : ''}
    `);
    return {
      cond: `e = ${e.toFixed(2)} · a = ${a.toFixed(1)} AU`,
      svg,
      metrics: [
        { label: '공전 주기', value: `${T.toFixed(2)} 년`, color: 'indigo' },
        { label: '근일점 / 원일점 속력', value: `${((1 + e) / (1 - e)).toFixed(2)} 배`, color: 'rose' },
        { label: '근일점 거리', value: `${peri.toFixed(2)} AU`, color: 'teal' },
        { label: '원일점 거리', value: `${aph.toFixed(2)} AU`, color: 'dark' },
      ],
    };
  },
};
