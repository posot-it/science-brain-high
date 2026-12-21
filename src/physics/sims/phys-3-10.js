import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 물리 Ⅲ-1. 빛의 굴절과 전반사
const MEDIA = {
  air: { name: '공기', n: 1.0, fill: '#F1F5F9' },
  water: { name: '물', n: 1.33, fill: '#BAE6FD' },
  glass: { name: '유리', n: 1.5, fill: '#C7D2FE' },
  diamond: { name: '다이아몬드', n: 2.42, fill: '#E9D5FF' },
};
const deg = (r) => (r * 180) / Math.PI;
const rad = (d) => (d * Math.PI) / 180;

function calc(p) {
  const n1 = MEDIA[p.m1].n, n2 = MEDIA[p.m2].n;
  const s2 = (n1 * Math.sin(rad(p.angle))) / n2;
  const crit = n1 > n2 ? deg(Math.asin(n2 / n1)) : null;
  return { n1, n2, tir: s2 > 1, theta2: s2 <= 1 ? deg(Math.asin(s2)) : null, crit };
}

export default {
  id: 'phys-3-10',
  defaults: { m1: 'glass', m2: 'air', angle: 30 },
  meta: {
    tags: ['스넬 법칙', '임계각', '광섬유'],
    subtitle: '빛이 다른 매질로 들어갈 때 꺾이는 각도와 임계각보다 크면 모두 반사되는 모습',
    presets: [
      { label: '공기 → 물 (법선 쪽으로)', values: { m1: 'air', m2: 'water', angle: 45 } },
      { label: '유리 → 공기 임계각 근처', values: { m1: 'glass', m2: 'air', angle: 41 } },
      { label: '전반사 (광섬유 원리)', values: { m1: 'glass', m2: 'air', angle: 60 } },
    ],
    summary: [
      '빛이 굴절률이 다른 매질로 들어가면 속력이 달라져 경계면에서 꺾입니다. 스넬 법칙: n₁ sin θ₁ = n₂ sin θ₂',
      '굴절률이 큰 매질일수록 빛의 속력이 느리고(v = c/n), 빛은 굴절률이 큰 쪽에서 법선에 더 가깝게 진행합니다.',
      '굴절률이 큰 매질에서 작은 매질로 갈 때 입사각이 임계각(sin θc = n₂/n₁)보다 크면 빛이 모두 반사되는 전반사가 일어나며, 광섬유는 이 원리로 빛을 전달합니다.',
    ],
    quizzes: [
      {
        q: '빛이 공기에서 물로 비스듬히 들어갈 때 굴절각은 입사각보다?',
        options: ['크다', '작다', '같다'],
        answer: 1,
        exp: '물의 굴절률이 더 크므로 빛은 법선 쪽으로 꺾여 굴절각이 입사각보다 작습니다.',
      },
      {
        q: '전반사가 일어날 수 있는 경우는?',
        options: ['공기 → 유리', '물 → 유리', '유리 → 공기'],
        answer: 2,
        exp: '전반사는 굴절률이 큰 매질에서 작은 매질로 진행할 때만 일어납니다.',
      },
      {
        q: '광섬유에서 코어와 클래딩의 굴절률 관계로 옳은 것은?',
        options: ['코어 > 클래딩', '코어 < 클래딩', '코어 = 클래딩'],
        answer: 0,
        exp: '코어의 굴절률이 클래딩보다 커야 경계면에서 전반사가 일어나 빛이 코어 안에 갇힙니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="0" y="36" width="120" height="34" fill="#C7D2FE" fill-opacity="0.6"/><path d="M60 4V66" stroke="#64748B" stroke-dasharray="3 3"/><path d="M28 6L60 36L74 66" stroke="#BE185D" stroke-width="2"/><path d="M60 36L92 6" stroke="#BE185D" stroke-width="1" stroke-opacity="0.4"/></svg>`,
  },

  controls(p) {
    const opts = Object.entries(MEDIA).map(([value, m]) => ({ value, label: `${m.name} ${m.n.toFixed(2)}` }));
    const c = calc(p);
    return `
      ${choice(this.id, 'm1', '빛이 출발하는 매질 (위)', opts, p.m1, 4)}
      ${choice(this.id, 'm2', '빛이 들어가는 매질 (아래)', opts, p.m2, 4)}
      ${slider(this.id, 'angle', '입사각 θ₁', { min: 0, max: 89, step: 1, value: p.angle, unit: '°' })}
      ${c.crit !== null ? note(`이 조합의 임계각은 <b>${c.crit.toFixed(1)}°</b>입니다. 입사각을 이보다 크게 하면 전반사가 일어납니다.`, 'amber') : note('굴절률이 작은 매질에서 큰 매질로 갈 때는 전반사가 일어나지 않습니다.', 'slate')}
    `;
  },

  render(p) {
    const c = calc(p);
    const A = MEDIA[p.m1], B = MEDIA[p.m2];
    const cx = 230, cy = 170, L = 150;
    const a1 = rad(p.angle);
    const inc = [cx - L * Math.sin(a1), cy - L * Math.cos(a1)];
    const refl = [cx + L * Math.sin(a1), cy - L * Math.cos(a1)];
    const refr = c.tir ? null : [cx + L * Math.sin(rad(c.theta2)), cy + L * Math.cos(rad(c.theta2))];
    const arc = (r, from, to, sweep) => {
      const p1 = [cx + r * Math.sin(from), cy + (sweep ? r : -r) * Math.cos(from)];
      const p2 = [cx + r * Math.sin(to), cy + (sweep ? r : -r) * Math.cos(to)];
      return `M${p1[0]} ${p1[1]}A${r} ${r} 0 0 ${sweep ? 0 : 1} ${p2[0]} ${p2[1]}`;
    };
    const reflOpacity = c.tir ? 1 : 0.25;

    // 광섬유 작은 그림
    const fiber = `<g transform="translate(430 210)">
      <rect x="0" y="0" width="190" height="60" rx="8" fill="#E0E7FF" fill-opacity="0.6" stroke="#94A3B8"/>
      <rect x="0" y="14" width="190" height="32" fill="#C7D2FE"/>
      <path d="M0 30L28 16L60 44L92 16L124 44L156 16L190 38" stroke="#BE185D" stroke-width="2" fill="none"/>
      <text x="95" y="76" text-anchor="middle" font-size="10" fill="currentColor">광섬유: 코어(n 큼) 안에서 전반사 반복</text></g>`;

    const svg = stageSvg(`
      <rect x="20" y="20" width="420" height="${cy - 20}" fill="${A.fill}" fill-opacity="0.55"/>
      <rect x="20" y="${cy}" width="420" height="${320 - cy}" fill="${B.fill}" fill-opacity="0.55"/>
      <text x="30" y="40" font-size="12" font-weight="800" fill="currentColor">${A.name} (n = ${A.n.toFixed(2)})</text>
      <text x="30" y="${cy + 22}" font-size="12" font-weight="800" fill="currentColor">${B.name} (n = ${B.n.toFixed(2)})</text>
      <line x1="${cx}" y1="30" x2="${cx}" y2="310" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="5 4"/>
      <text x="${cx + 4}" y="42" font-size="10" fill="currentColor" fill-opacity="0.6">법선</text>
      <line x1="${inc[0]}" y1="${inc[1]}" x2="${cx}" y2="${cy}" stroke="#BE185D" stroke-width="3"/>
      <path d="M${(inc[0] + cx) / 2} ${(inc[1] + cy) / 2}l-9 -5v10z" transform="rotate(${90 - p.angle} ${(inc[0] + cx) / 2} ${(inc[1] + cy) / 2})" fill="#BE185D"/>
      <line x1="${cx}" y1="${cy}" x2="${refl[0]}" y2="${refl[1]}" stroke="#BE185D" stroke-width="${c.tir ? 3 : 1.6}" stroke-opacity="${reflOpacity}"/>
      ${refr ? `<line x1="${cx}" y1="${cy}" x2="${refr[0]}" y2="${refr[1]}" stroke="#3730A3" stroke-width="3"/>` : ''}
      ${p.angle > 2 ? `<path d="${arc(46, 0, -a1, false)}" stroke="#BE185D" fill="none"/><text x="${cx - 54}" y="${cy - 52}" text-anchor="end" font-size="11" font-weight="700" fill="#BE185D">θ₁ = ${p.angle}°</text>` : ''}
      ${refr && c.theta2 > 2 ? `<path d="${arc(46, 0, rad(c.theta2), true)}" stroke="#3730A3" fill="none"/><text x="${cx + 52}" y="${cy + 62}" font-size="11" font-weight="700" fill="#3730A3">θ₂ = ${c.theta2.toFixed(1)}°</text>` : ''}
      ${c.tir ? `<text x="${cx + 40}" y="${cy + 50}" font-size="15" font-weight="800" fill="#BE185D">전반사!</text>` : ''}
      <rect x="460" y="30" width="160" height="150" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="472" y="52" font-size="11" fill="currentColor" fill-opacity="0.75">n₁ sin θ₁ = n₂ sin θ₂</text>
      <text x="472" y="76" font-size="11" fill="currentColor">${A.n.toFixed(2)} × sin ${p.angle}°</text>
      <text x="472" y="94" font-size="11" fill="currentColor">= ${(A.n * Math.sin(a1)).toFixed(3)}</text>
      <text x="472" y="120" font-size="11" fill="currentColor">sin θ₂ = ${((A.n * Math.sin(a1)) / B.n).toFixed(3)}</text>
      <text x="472" y="146" font-size="13" font-weight="800" fill="${c.tir ? '#BE185D' : '#3730A3'}">${c.tir ? '1보다 큼 → 굴절 없음' : `θ₂ = ${c.theta2.toFixed(1)}°`}</text>
      ${c.tir ? fiber : ''}
    `);
    return {
      cond: `${A.name} → ${B.name} · 입사각 ${p.angle}°`,
      svg,
      metrics: [
        { label: '굴절각 θ₂', value: c.tir ? '없음 (전반사)' : `${c.theta2.toFixed(1)}°`, color: 'indigo' },
        { label: '임계각', value: c.crit !== null ? `${c.crit.toFixed(1)}°` : '없음', color: 'rose' },
        { label: `${B.name} 속 빛의 속력`, value: `${(3 / B.n).toFixed(2)}×10⁸ m/s`, color: 'teal', small: true },
        { label: '경계면에서', value: c.tir ? '모두 반사' : '굴절 + 일부 반사', color: 'dark', small: true },
      ],
    };
  },
};
