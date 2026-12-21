import { slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 물리 Ⅲ-2. 두 파원의 물결파 간섭
const PX = 22; // 1 cm = 22 px
const OX = 300, OY = 300; // 두 파원 가운데

export default {
  id: 'phys-3-11',
  defaults: { lambda: 2, d: 6, px: 3, lines: true },
  animated: true,
  meta: {
    tags: ['보강 간섭', '상쇄 간섭', '경로차'],
    subtitle: '같은 위상으로 진동하는 두 파원에서 나온 물결파가 겹쳐 생기는 간섭무늬',
    presets: [
      { label: '보강 지점 (경로차 = λ)', values: { lambda: 2, d: 6, px: 3.4 } },
      { label: '파장 짧게 → 무늬 촘촘', values: { lambda: 1.2, d: 6 } },
      { label: '파원 간격 넓게', values: { lambda: 2, d: 9 } },
    ],
    summary: [
      '두 파동이 만나 마루와 마루(골과 골)가 겹치면 진폭이 커지는 보강 간섭, 마루와 골이 겹치면 진폭이 작아지는 상쇄 간섭이 일어납니다.',
      '같은 위상의 두 파원에서 경로차가 반파장의 짝수 배(0, λ, 2λ …)인 곳은 보강 간섭, 홀수 배(λ/2, 3λ/2 …)인 곳은 상쇄 간섭이 일어납니다.',
      '파장이 짧을수록, 두 파원 사이 거리가 멀수록 보강·상쇄 간섭선의 개수가 많아집니다. 소음 제거 이어폰은 상쇄 간섭을 이용합니다.',
    ],
    quizzes: [
      {
        q: '파장이 2 cm인 두 파원에서 경로차가 3 cm인 지점에서 일어나는 간섭은?',
        options: ['보강 간섭', '상쇄 간섭', '간섭이 일어나지 않음'],
        answer: 1,
        exp: '3 cm = 1.5λ, 즉 반파장(1 cm)의 홀수 배(3배)이므로 상쇄 간섭입니다.',
      },
      {
        q: '두 파원의 수직이등분선 위의 점에서는 어떤 간섭이 일어날까요?',
        options: ['항상 보강 간섭', '항상 상쇄 간섭', '위치마다 다르다'],
        answer: 0,
        exp: '수직이등분선 위에서는 두 파원까지 거리가 같아 경로차가 0이므로 항상 보강 간섭입니다.',
      },
      {
        q: '소음 제거 헤드폰이 소음을 줄이는 원리는?',
        options: ['보강 간섭', '상쇄 간섭', '전반사'],
        answer: 1,
        exp: '소음과 반대 위상의 소리를 만들어 상쇄 간섭을 일으킵니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="48" cy="62" r="14" stroke="#3730A3" stroke-opacity="0.6"/><circle cx="48" cy="62" r="28" stroke="#3730A3" stroke-opacity="0.4"/><circle cx="48" cy="62" r="42" stroke="#3730A3" stroke-opacity="0.25"/><circle cx="72" cy="62" r="14" stroke="#0284C7" stroke-opacity="0.6"/><circle cx="72" cy="62" r="28" stroke="#0284C7" stroke-opacity="0.4"/><circle cx="72" cy="62" r="42" stroke="#0284C7" stroke-opacity="0.25"/><path d="M60 62V6" stroke="#BE185D" stroke-width="1.6"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'lambda', '파장 λ', { min: 1, max: 3, step: 0.1, value: p.lambda, unit: 'cm', fmt: (v) => v.toFixed(1) })}
      ${slider(this.id, 'd', '두 파원 사이 거리 d', { min: 3, max: 10, step: 0.5, value: p.d, unit: 'cm', fmt: (v) => v.toFixed(1) })}
      ${slider(this.id, 'px', '점 P의 가로 위치 (가운데 0)', { min: -10, max: 10, step: 0.1, value: p.px, unit: 'cm', fmt: (v) => v.toFixed(1) })}
      ${toggle(this.id, 'lines', '보강·상쇄 간섭선 보기', p.lines)}
      ${note('두 파원은 같은 위상으로 진동합니다. 파란 실선 = 보강, 빨간 점선 = 상쇄.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const lam = p.lambda * PX, half = (p.d * PX) / 2;
    const s1 = [OX - half, OY], s2 = [OX + half, OY];
    const P = [OX + p.px * PX, 70];
    const r1 = Math.hypot(P[0] - s1[0], P[1] - s1[1]) / PX;
    const r2 = Math.hypot(P[0] - s2[0], P[1] - s2[1]) / PX;
    const diff = Math.abs(r1 - r2);
    const k = diff / p.lambda; // 파장의 몇 배
    const frac = k - Math.floor(k);
    const kind = frac < 0.15 || frac > 0.85 ? '보강 간섭' : Math.abs(frac - 0.5) < 0.15 ? '상쇄 간섭' : '중간';

    // 퍼져 나가는 마루
    const phase = (t * 0.8) % 1;
    const crests = [];
    for (let n = 0; n < 14; n++) {
      const r = (n + phase) * lam;
      if (r > 330) break;
      crests.push(`<circle cx="${s1[0]}" cy="${s1[1]}" r="${r}" stroke="#3730A3" stroke-opacity="${0.5 - n * 0.03}" fill="none"/>`);
      crests.push(`<circle cx="${s2[0]}" cy="${s2[1]}" r="${r}" stroke="#0284C7" stroke-opacity="${0.5 - n * 0.03}" fill="none"/>`);
    }

    // 간섭선 (쌍곡선): |r1 − r2| = m λ (보강), (m + ½) λ (상쇄)
    const hyper = (pathDiff, col, dash) => {
      const a = pathDiff / 2, c = half;
      if (a >= c - 0.5) return '';
      const b = Math.sqrt(c * c - a * a);
      const pts = [];
      for (let y = 0; y <= 260; y += 8) pts.push([a * Math.sqrt(1 + (y * y) / (b * b)), y]);
      const path = (sgn) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(OX + sgn * x).toFixed(1)} ${(OY - y).toFixed(1)}`).join('');
      return `<path d="${path(1)}" stroke="${col}" stroke-width="1.8" fill="none" ${dash ? 'stroke-dasharray="5 4"' : ''}/>${a > 0 ? `<path d="${path(-1)}" stroke="${col}" stroke-width="1.8" fill="none" ${dash ? 'stroke-dasharray="5 4"' : ''}/>` : ''}`;
    };
    let lines = '';
    let nAnti = 0;
    if (p.lines) {
      for (let m = 0; m * lam < 2 * half; m++) { lines += hyper(m * lam, '#2563EB', false); nAnti += m === 0 ? 1 : 2; }
      for (let m = 0; (m + 0.5) * lam < 2 * half; m++) lines += hyper((m + 0.5) * lam, '#DC2626', true);
    } else {
      for (let m = 0; m * lam < 2 * half; m++) nAnti += m === 0 ? 1 : 2;
    }

    const svg = stageSvg(`
      <defs><clipPath id="tank311"><rect x="20" y="40" width="560" height="262"/></clipPath></defs>
      <rect x="20" y="40" width="560" height="262" fill="#E0F2FE" fill-opacity="0.45"/>
      <g clip-path="url(#tank311)">${crests.join('')}${lines}</g>
      <circle cx="${s1[0]}" cy="${s1[1]}" r="6" fill="#3730A3"/><text x="${s1[0]}" y="${s1[1] + 22}" text-anchor="middle" font-size="11" font-weight="700" fill="#3730A3">S₁</text>
      <circle cx="${s2[0]}" cy="${s2[1]}" r="6" fill="#0284C7"/><text x="${s2[0]}" y="${s2[1] + 22}" text-anchor="middle" font-size="11" font-weight="700" fill="#0284C7">S₂</text>
      <line x1="${s1[0]}" y1="${s1[1]}" x2="${P[0]}" y2="${P[1]}" stroke="#3730A3" stroke-width="1.4" stroke-dasharray="2 3"/>
      <line x1="${s2[0]}" y1="${s2[1]}" x2="${P[0]}" y2="${P[1]}" stroke="#0284C7" stroke-width="1.4" stroke-dasharray="2 3"/>
      <circle cx="${P[0]}" cy="${P[1]}" r="7" fill="${kind === '보강 간섭' ? '#2563EB' : kind === '상쇄 간섭' ? '#DC2626' : '#94A3B8'}" stroke="#fff" stroke-width="2"/>
      <text x="${P[0]}" y="${P[1] - 12}" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">P</text>
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">경로차 |S₁P − S₂P| = ${diff.toFixed(2)} cm = ${k.toFixed(2)}λ → ${kind}</text>
    `);
    return {
      cond: `λ = ${p.lambda.toFixed(1)} cm · d = ${p.d.toFixed(1)} cm`,
      svg,
      metrics: [
        { label: '경로차', value: `${diff.toFixed(2)} cm`, color: 'indigo' },
        { label: '경로차 ÷ 파장', value: `${k.toFixed(2)} λ`, color: 'teal' },
        { label: '점 P의 간섭', value: kind, color: 'rose' },
        { label: '보강 간섭선 수', value: `${nAnti}개`, color: 'dark' },
      ],
    };
  },
};
