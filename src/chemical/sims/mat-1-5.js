import { choice, slider, note, stageSvg, seeded } from '../../lab-kit/ui.js';

// 물·에 Ⅰ-5. 묽은 용액의 총괄성 (증기 압력 내림 · 끓는점 오름 · 어는점 내림 · 삼투압)
const KB = 0.52, KF = 1.86, P0 = 23.8; // 물: ℃·kg/mol, mmHg(25 ℃)
const SOLUTES = {
  sugar: { name: '포도당 (비전해질)', i: 1, color: '#F59E0B' },
  nacl: { name: 'NaCl (i ≈ 2)', i: 2, color: '#4338CA' },
  cacl2: { name: 'CaCl₂ (i ≈ 3)', i: 3, color: '#BE185D' },
};

function calc(p) {
  const s = SOLUTES[p.solute];
  const mEff = p.m * s.i; // 입자 몰랄 농도
  const x = mEff / (mEff + 55.5); // 용질 입자 몰 분율
  return {
    s, mEff,
    dP: P0 * x,
    dTb: KB * mEff,
    dTf: KF * mEff,
    pi: mEff * 0.082 * 298, // atm (묽은 수용액이라 몰농도 ≈ 몰랄 농도)
  };
}

export default {
  id: 'mat-1-5',
  defaults: { solute: 'sugar', m: 0.5, view: 'osmosis' },
  meta: {
    tags: ['입자 수에 비례', '반투막 U자관', 'ΔTb = Kb·m'],
    subtitle: '용질의 종류가 아니라 녹아 있는 입자 수에 따라 달라지는 네 가지 성질',
    presets: [
      { label: '포도당 0.5 m', values: { solute: 'sugar', m: 0.5 } },
      { label: '같은 농도 NaCl (입자 2배)', values: { solute: 'nacl', m: 0.5 } },
      { label: '끓는점·어는점 보기', values: { view: 'temps' } },
    ],
    summary: [
      '비휘발성 용질이 녹은 용액은 표면의 용매 분자 비율이 줄어 순수한 용매보다 증기 압력이 낮습니다(라울 법칙). 그 결과 끓는점은 높아지고 어는점은 낮아집니다.',
      '묽은 용액의 끓는점 오름(ΔTb = Kb·m)과 어는점 내림(ΔTf = Kf·m)은 용질의 종류와 관계없이 용질 입자의 몰랄 농도에 비례합니다. NaCl처럼 이온으로 나뉘는 물질은 입자 수만큼 효과가 커집니다.',
      '반투막을 사이에 두면 용매가 묽은 쪽에서 진한 쪽으로 이동하는데, 이를 막는 데 필요한 압력이 삼투압(π = CRT)입니다.',
    ],
    quizzes: [
      {
        q: '0.1 m 포도당 수용액과 0.1 m NaCl 수용액 중 어는점이 더 낮은 것은?',
        options: ['포도당 수용액', 'NaCl 수용액', '같다'],
        answer: 1,
        exp: 'NaCl은 Na⁺과 Cl⁻으로 나뉘어 입자 몰랄 농도가 약 0.2 m이므로 어는점 내림이 약 2배입니다.',
      },
      {
        q: '반투막으로 나눈 U자관의 한쪽에 물, 다른 쪽에 설탕물을 넣었습니다. 시간이 지나면?',
        options: ['물 쪽 수면이 높아진다', '설탕물 쪽 수면이 높아진다', '변화 없다'],
        answer: 1,
        exp: '용매(물)가 반투막을 지나 설탕물 쪽으로 더 많이 이동하므로 설탕물 쪽 수면이 높아집니다.',
      },
      {
        q: '물의 Kb가 0.52 ℃/m일 때 1 m 포도당 수용액의 끓는점은? (1기압)',
        options: ['99.48 ℃', '100.52 ℃', '101.86 ℃'],
        answer: 1,
        exp: 'ΔTb = 0.52 × 1 = 0.52 ℃이므로 끓는점은 100.52 ℃입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M30 10v44a8 8 0 0 0 8 8h44a8 8 0 0 0 8-8V10" stroke="#64748B" stroke-width="1.5"/><path d="M60 30v32" stroke="#BE185D" stroke-dasharray="3 2"/><rect x="31" y="34" width="28" height="27" fill="#0EA5E9" fill-opacity="0.3"/><rect x="61" y="22" width="28" height="39" fill="#F59E0B" fill-opacity="0.3"/></svg>`,
  },
  animated: true,

  controls(p) {
    const c = calc(p);
    return `
      ${choice(this.id, 'solute', '1. 용질', Object.entries(SOLUTES).map(([k, s]) => ({ value: k, label: s.name })), p.solute, 3)}
      ${slider(this.id, 'm', '2. 몰랄 농도', { min: 0.1, max: 2, step: 0.1, value: p.m, unit: 'm', fmt: (v) => v.toFixed(1) })}
      ${choice(this.id, 'view', '3. 보기', [{ value: 'osmosis', label: '반투막 U자관 (삼투)' }, { value: 'temps', label: '끓는점·어는점 온도계' }], p.view, 2)}
      ${note(`용질 입자 몰랄 농도 = ${p.m.toFixed(1)} × i(${c.s.i}) = <strong>${c.mEff.toFixed(1)} m</strong>`, 'teal')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    let body;
    if (p.view === 'osmosis') {
      // 높이 차는 삼투압에 비례하게 그림 (실제로는 수 m 이상이라 축소)
      const h = Math.min(110, c.pi * 2.2);
      const prog = Math.min(1, (t % 8) / 4);
      const dh = h * prog;
      const lLevel = 160 + dh / 2, rLevel = 160 - dh / 2;
      let parts = '';
      const nSol = Math.round(c.mEff * 10);
      for (let i = 0; i < nSol; i += 1) parts += `<circle cx="${330 + seeded(i) * 70}" cy="${Math.max(rLevel + 8, 180 + seeded(i + 5) * 100)}" r="4" fill="${c.s.color}"/>`;
      let water = '';
      for (let i = 0; i < 6; i += 1) {
        const ph = (t * 0.5 + i / 6) % 1;
        water += `<circle cx="${300 + ph * 40}" cy="${210 + i * 12}" r="3" fill="#0EA5E9"/>`;
      }
      body = `
        <path d="M200 ${lLevel} V290 a20 20 0 0 0 20 20 H400 a20 20 0 0 0 20 -20 V${rLevel}" fill="none" stroke="none"/>
        <rect x="220" y="${lLevel}" width="100" height="${300 - lLevel}" fill="#0EA5E9" fill-opacity="0.25"/>
        <rect x="320" y="${rLevel}" width="100" height="${300 - rLevel}" fill="${c.s.color}" fill-opacity="0.18"/>
        <path d="M220 60 V300 H420 V60" fill="none" stroke="#475569" stroke-width="2.4"/>
        <line x1="320" y1="180" x2="320" y2="300" stroke="#BE185D" stroke-width="2.5" stroke-dasharray="5,3"/>
        ${parts}${water}
        <text x="270" y="${lLevel - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#0369A1">순수한 물</text>
        <text x="370" y="${rLevel - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="${c.s.color}">용액</text>
        <line x1="430" y1="${rLevel}" x2="430" y2="${lLevel}" stroke="#BE185D" stroke-width="2"/>
        <text x="440" y="${(rLevel + lLevel) / 2 + 4}" font-size="11" font-weight="700" fill="#BE185D">높이 차 h ∝ π</text>
        <text x="320" y="328" text-anchor="middle" font-size="11" fill="#BE185D">┆ 반투막 (물 분자만 통과)</text>`;
    } else {
      const thermo = (x, label, base, delta, color, sign) => {
        const val = base + sign * delta;
        const H = 70 + Math.min(100, delta * 18) * sign;
        return `
          <rect x="${x - 12}" y="60" width="24" height="230" rx="12" fill="#fff" stroke="#94A3B8"/>
          <circle cx="${x}" cy="290" r="18" fill="${color}"/>
          <rect x="${x - 6}" y="${290 - 70 - H}" width="12" height="${70 + H}" fill="${color}"/>
          <line x1="${x + 14}" y1="${220 - 70}" x2="${x + 30}" y2="${220 - 70}" stroke="currentColor"/>
          <text x="${x + 34}" y="${154}" font-size="10" fill="currentColor" fill-opacity="0.7">순수한 물 ${base} ℃</text>
          <text x="${x}" y="44" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">${label}</text>
          <text x="${x}" y="330" text-anchor="middle" font-size="13" font-family="JetBrains Mono" font-weight="700" fill="${color}">${val.toFixed(2)} ℃</text>`;
      };
      body = `${thermo(170, '끓는점', 100, c.dTb, '#BE185D', 1)}${thermo(440, '어는점', 0, c.dTf, '#0EA5E9', -1)}`;
    }
    const svg = stageSvg(`<text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${c.s.name} ${p.m.toFixed(1)} m 수용액</text>${body}`, 340);
    return {
      cond: `입자 농도 ${c.mEff.toFixed(1)} m · 25 ℃`,
      svg,
      metrics: [
        { label: '증기 압력 내림 (25 ℃)', value: `${c.dP.toFixed(2)} mmHg`, color: 'teal' },
        { label: '끓는점 오름 ΔTb', value: `${c.dTb.toFixed(2)} ℃`, color: 'rose' },
        { label: '어는점 내림 ΔTf', value: `${c.dTf.toFixed(2)} ℃`, color: 'indigo' },
        { label: '삼투압 π (25 ℃)', value: `${c.pi.toFixed(1)} atm` },
      ],
    };
  },
};
