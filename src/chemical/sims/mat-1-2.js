import { choice, slider, toggle, note, stageSvg, seeded } from '../../lab-kit/ui.js';

// 물·에 Ⅰ-2. 혼합 기체와 돌턴의 부분 압력 법칙 (온도 일정)
function calc(p) {
  const nA = p.pA * p.vA; // PV ∝ n (같은 온도)
  const nB = p.pB * p.vB;
  if (!p.open) return { nA, nB, PA: p.pA, PB: p.pB, total: null, xA: null };
  const V = p.vA + p.vB;
  const PA = nA / V, PB = nB / V;
  return { nA, nB, PA, PB, total: PA + PB, xA: nA / (nA + nB) };
}

export default {
  id: 'mat-1-2',
  defaults: { pA: 2.0, vA: 2, pB: 1.0, vB: 3, open: false },
  meta: {
    tags: ['콕 열기 전후', '부분 압력 = 몰 분율 × 전체 압력', '보일 법칙'],
    subtitle: '콕으로 연결된 두 플라스크의 기체를 섞을 때 압력을 나눠 갖는 방식',
    presets: [
      { label: '2 atm·2 L + 1 atm·3 L 섞기', values: { pA: 2.0, vA: 2, pB: 1.0, vB: 3, open: true } },
      { label: '같은 압력, 다른 부피', values: { pA: 1.5, vA: 1, pB: 1.5, vB: 4, open: true } },
      { label: '콕 열기 전 상태', values: { open: false } },
    ],
    summary: [
      '서로 반응하지 않는 기체를 섞으면 각 기체는 다른 기체가 없는 것처럼 전체 부피를 차지하며, 각 기체가 나타내는 압력을 부분 압력이라고 합니다.',
      '혼합 기체의 전체 압력은 각 기체의 부분 압력의 합입니다(돌턴의 부분 압력 법칙): P전체 = PA + PB.',
      '부분 압력은 몰 분율에 비례합니다: PA = xA × P전체. 온도가 일정하면 콕을 연 뒤의 부분 압력은 보일 법칙(PA,처음 VA = PA × V전체)으로 구할 수 있습니다.',
    ],
    quizzes: [
      {
        q: '2 atm, 2 L의 He와 1 atm, 3 L의 Ne를 콕을 열어 섞었습니다(온도 일정). He의 부분 압력은?',
        options: ['0.8 atm', '1.0 atm', '2.0 atm'],
        answer: 0,
        exp: '보일 법칙으로 2 atm × 2 L = PHe × 5 L, PHe = 0.8 atm입니다.',
      },
      {
        q: '위 혼합 기체의 전체 압력은?',
        options: ['1.4 atm', '1.5 atm', '3.0 atm'],
        answer: 0,
        exp: 'PNe = 1 × 3 / 5 = 0.6 atm이므로 P전체 = 0.8 + 0.6 = 1.4 atm입니다.',
      },
      {
        q: '혼합 기체에서 어떤 기체의 몰 분율이 0.25이고 전체 압력이 4 atm일 때 그 기체의 부분 압력은?',
        options: ['0.25 atm', '1 atm', '4 atm'],
        answer: 1,
        exp: '부분 압력 = 몰 분율 × 전체 압력 = 0.25 × 4 = 1 atm입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="34" cy="38" r="18" stroke="#0F766E" stroke-width="1.5"/><circle cx="86" cy="38" r="22" stroke="#4338CA" stroke-width="1.5"/><path d="M52 38h12" stroke="#334155" stroke-width="3"/><circle cx="58" cy="38" r="3" fill="#F59E0B"/><circle cx="28" cy="34" r="2.5" fill="#0F766E"/><circle cx="38" cy="44" r="2.5" fill="#0F766E"/><circle cx="82" cy="32" r="2.5" fill="#4338CA"/><circle cx="92" cy="46" r="2.5" fill="#4338CA"/></svg>`,
  },
  animated: true,

  controls(p) {
    return `
      <div class="p-3 rounded-xl border border-teal-200 dark:border-teal-800 space-y-2">
        <div class="text-xs font-bold text-chemteal dark:text-teal-300">플라스크 A · 헬륨(He)</div>
        ${slider(this.id, 'pA', '처음 압력', { min: 0.5, max: 3, step: 0.5, value: p.pA, unit: 'atm', fmt: (v) => v.toFixed(1) })}
        ${slider(this.id, 'vA', '부피', { min: 1, max: 5, step: 1, value: p.vA, unit: 'L' })}
      </div>
      <div class="p-3 rounded-xl border border-indigo-200 dark:border-indigo-800 space-y-2">
        <div class="text-xs font-bold text-matterindigo dark:text-indigo-300">플라스크 B · 네온(Ne)</div>
        ${slider(this.id, 'pB', '처음 압력', { min: 0.5, max: 3, step: 0.5, value: p.pB, unit: 'atm', fmt: (v) => v.toFixed(1) })}
        ${slider(this.id, 'vB', '부피', { min: 1, max: 5, step: 1, value: p.vB, unit: 'L' })}
      </div>
      ${toggle(this.id, 'open', '콕 열기 (기체 섞기)', p.open)}
      ${note('온도는 일정하고 두 기체는 서로 반응하지 않습니다. 연결관 부피는 무시합니다.', 'teal')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    const rA = 40 + p.vA * 12, rB = 40 + p.vB * 12;
    const ax = 60 + rA, bx = 580 - rB, cy = 128;
    const nAdots = Math.round(c.nA * 4), nBdots = Math.round(c.nB * 4);
    const dot = (i, color, home, r) => {
      // 콕을 열면 두 플라스크 어디에나 퍼짐
      const inA = !p.open ? home === 'A' : seeded(i * 3.1) < p.vA / (p.vA + p.vB);
      const cx0 = inA ? ax : bx, rr = inA ? rA : rB;
      const ang = seeded(i) * 6.283 + t * (0.6 + seeded(i + 9));
      const rad = Math.sqrt(seeded(i + 4)) * (rr - 10);
      return `<circle cx="${cx0 + Math.cos(ang) * rad}" cy="${cy + Math.sin(ang) * rad}" r="${r}" fill="${color}"/>`;
    };
    let dots = '';
    for (let i = 0; i < nAdots; i += 1) dots += dot(i, '#0F766E', 'A', 4);
    for (let i = 0; i < nBdots; i += 1) dots += dot(i + 500, '#4338CA', 'B', 5);
    const gauge = (x, label, val, color) => `
      <text x="${x}" y="272" font-size="11" fill="currentColor" fill-opacity="0.75">${label}</text>
      <rect x="${x}" y="280" width="140" height="12" rx="6" fill="currentColor" fill-opacity="0.1"/>
      <rect x="${x}" y="280" width="${Math.min(140, (val / 3) * 140)}" height="12" rx="6" fill="${color}"/>
      <text x="${x + 146}" y="291" font-size="11" font-family="JetBrains Mono" font-weight="700" fill="${color}">${val.toFixed(2)}</text>`;
    const svg = stageSvg(`
      <circle cx="${ax}" cy="${cy}" r="${rA}" fill="#0F766E" fill-opacity="0.05" stroke="#0F766E" stroke-width="2"/>
      <circle cx="${bx}" cy="${cy}" r="${rB}" fill="#4338CA" fill-opacity="0.05" stroke="#4338CA" stroke-width="2"/>
      <rect x="${ax + rA}" y="${cy - 6}" width="${bx - rB - ax - rA}" height="12" fill="#CBD5E1" stroke="#64748B"/>
      <circle cx="${(ax + rA + bx - rB) / 2}" cy="${cy}" r="12" fill="${p.open ? '#34D399' : '#F59E0B'}" stroke="#334155"/>
      <rect x="${(ax + rA + bx - rB) / 2 - (p.open ? 2 : 10)}" y="${cy - (p.open ? 10 : 2)}" width="${p.open ? 4 : 20}" height="${p.open ? 20 : 4}" fill="#334155"/>
      <text x="${(ax + rA + bx - rB) / 2}" y="${cy - 22}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">콕 ${p.open ? '열림' : '닫힘'}</text>
      ${dots}
      <text x="${ax}" y="${cy + rA + 16}" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">A · He ${p.vA} L</text>
      <text x="${bx}" y="${cy + rB + 16}" text-anchor="middle" font-size="12" font-weight="700" fill="#4338CA">B · Ne ${p.vB} L</text>
      ${gauge(30, 'He 부분 압력 (atm)', c.PA, '#0F766E')}
      ${gauge(240, 'Ne 부분 압력 (atm)', c.PB, '#4338CA')}
      ${p.open ? gauge(450, '전체 압력 (atm)', c.total, '#BE185D') : '<text x="450" y="290" font-size="11" fill="currentColor" fill-opacity="0.7">콕을 열면 전체 압력이 정해집니다</text>'}
    `);
    return {
      cond: p.open ? `섞은 뒤 전체 부피 ${p.vA + p.vB} L` : '콕 닫힘 (따로 있음)',
      svg,
      metrics: [
        { label: 'He 부분 압력', value: `${c.PA.toFixed(2)} atm`, color: 'teal' },
        { label: 'Ne 부분 압력', value: `${c.PB.toFixed(2)} atm`, color: 'indigo' },
        { label: '전체 압력', value: p.open ? `${c.total.toFixed(2)} atm` : '—', color: 'rose' },
        { label: 'He 몰 분율', value: p.open ? c.xA.toFixed(3) : `${(c.nA / (c.nA + c.nB)).toFixed(3)}` },
      ],
    };
  },
};
