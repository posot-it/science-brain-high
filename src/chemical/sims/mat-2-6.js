import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 물·에 Ⅱ-6. 반응 엔탈피(ΔH)와 헤스 법칙
const SYSTEMS = {
  carbon: {
    title: '탄소의 연소',
    levels: [
      { y: 0, label: 'C(s, 흑연) + O₂(g)' },
      { y: -110.5, label: 'CO(g) + ½O₂(g)' },
      { y: -393.5, label: 'CO₂(g)' },
    ],
    direct: { label: 'C + O₂ → CO₂', dh: -393.5 },
    steps: [{ label: 'C + ½O₂ → CO', dh: -110.5 }, { label: 'CO + ½O₂ → CO₂', dh: -283.0 }],
  },
  naoh: {
    title: '수산화 나트륨과 염산',
    levels: [
      { y: 0, label: 'NaOH(s) + HCl(aq)' },
      { y: -44.5, label: 'NaOH(aq) + HCl(aq)' },
      { y: -101.6, label: 'NaCl(aq) + H₂O(l)' },
    ],
    direct: { label: 'NaOH(s) + HCl(aq) → NaCl(aq) + H₂O', dh: -101.6 },
    steps: [{ label: 'NaOH(s) → NaOH(aq) (용해)', dh: -44.5 }, { label: 'NaOH(aq) + HCl(aq) → … (중화)', dh: -57.1 }],
  },
};

export default {
  id: 'mat-2-6',
  defaults: { sys: 'naoh', path: 'both', n: 0.05, water: 100 },
  meta: {
    tags: ['엔탈피 계단 도표', '간이 열량계 q = mcΔT', '경로와 무관한 ΔH'],
    subtitle: '경로가 달라도 처음과 나중 상태가 같으면 반응 엔탈피 합이 같음을 확인',
    presets: [
      { label: 'NaOH: 한 번에 vs 두 단계', values: { sys: 'naoh', path: 'both' } },
      { label: '탄소 연소 계단', values: { sys: 'carbon', path: 'both' } },
      { label: 'NaOH 0.1 mol, 물 200 g', values: { sys: 'naoh', n: 0.1, water: 200 } },
    ],
    summary: [
      '일정한 압력에서 반응할 때 출입하는 열을 반응 엔탈피(ΔH)라고 합니다. 열을 내놓는 발열 반응은 ΔH < 0, 흡수하는 흡열 반응은 ΔH > 0입니다.',
      '간이 열량계에서는 용액이 얻거나 잃은 열 q = m·c·ΔT로 반응열을 구하고, 반응한 몰수로 나누어 1 mol당 ΔH를 계산합니다.',
      '엔탈피는 상태 함수라 반응 경로와 관계없이 처음과 나중 상태만으로 정해집니다. 따라서 여러 단계의 ΔH를 더하면 전체 반응의 ΔH가 됩니다(헤스 법칙).',
    ],
    quizzes: [
      {
        q: 'C + ½O₂ → CO (ΔH = −110.5 kJ), CO + ½O₂ → CO₂ (ΔH = −283.0 kJ)일 때 C + O₂ → CO₂의 ΔH는?',
        options: ['−172.5 kJ', '−393.5 kJ', '+393.5 kJ'],
        answer: 1,
        exp: '두 반응식을 더하면 C + O₂ → CO₂이므로 ΔH = −110.5 + (−283.0) = −393.5 kJ입니다.',
      },
      {
        q: '물 100 g의 온도가 5.0 ℃ 올라갔습니다. 용액이 얻은 열은? (비열 4.18 J/g·℃)',
        options: ['418 J', '2090 J', '20.9 kJ'],
        answer: 1,
        exp: 'q = 100 × 4.18 × 5.0 = 2090 J입니다.',
      },
      {
        q: '헤스 법칙이 성립하는 까닭은?',
        options: ['엔탈피가 상태 함수라서', '모든 반응이 발열 반응이라서', '열량계가 완벽하게 단열되어서'],
        answer: 0,
        exp: '상태 함수는 처음과 나중 상태로만 값이 정해지므로 어떤 경로로 가도 ΔH의 합이 같습니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M14 12h30M50 30h30M14 58h92" stroke="#334155" stroke-width="2"/><path d="M28 14v42" stroke="#BE185D" stroke-width="1.6"/><path d="M40 14l14 14M66 32l14 24" stroke="#4338CA" stroke-width="1.6"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'sys', '1. 반응 선택', [{ value: 'naoh', label: 'NaOH + HCl (열량계)' }, { value: 'carbon', label: '탄소 연소 (계단 도표)' }], p.sys, 2)}
      ${choice(this.id, 'path', '2. 경로 표시', [{ value: 'direct', label: '한 번에' }, { value: 'steps', label: '두 단계' }, { value: 'both', label: '둘 다' }], p.path, 3)}
      ${p.sys === 'naoh' ? `
        ${slider(this.id, 'n', '3. NaOH 양', { min: 0.025, max: 0.2, step: 0.025, value: p.n, unit: 'mol', fmt: (v) => v.toFixed(3) })}
        ${slider(this.id, 'water', '4. 열량계 속 용액 질량', { min: 50, max: 250, step: 25, value: p.water, unit: 'g' })}
        ${note('용액의 비열은 물과 같은 4.18 J/g·℃, 열량계로 빠져나가는 열은 없다고 봅니다.', 'teal')}` : note('흑연이 산소와 반응해 CO를 거쳐 CO₂가 되든, 한 번에 CO₂가 되든 방출하는 열의 합은 같습니다.', 'teal')}
    `;
  },

  render(p) {
    const S = SYSTEMS[p.sys];
    const gx = 40, gy = 50, gh = 240;
    const minY = S.levels[2].y;
    const Y = (v) => gy + (v / minY) * gh;
    let diagram = S.levels.map((L, i) => {
      const x = i === 1 ? 200 : 60;
      const w = i === 1 ? 200 : i === 2 ? 340 : 200;
      return `<line x1="${x}" y1="${Y(L.y)}" x2="${x + w}" y2="${Y(L.y)}" stroke="currentColor" stroke-width="3"/>
        <text x="${x + 4}" y="${Y(L.y) - 7}" font-size="12" font-weight="700" fill="currentColor">${L.label}</text>`;
    }).join('');
    const arrow = (x1, y1, x2, y2, color, label, dh) => `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2 - 6}" stroke="${color}" stroke-width="3"/>
      <polygon points="${x2},${y2} ${x2 - 6},${y2 - 10} ${x2 + 6},${y2 - 10}" fill="${color}"/>
      <text x="${x2 + 8}" y="${(y1 + y2) / 2}" font-size="12" font-family="JetBrains Mono" font-weight="700" fill="${color}">${dh.toFixed(1)}</text>
      <text x="${x2 + 8}" y="${(y1 + y2) / 2 + 15}" font-size="10" fill="${color}">${label}</text>`;
    if (p.path !== 'steps') diagram += arrow(90, Y(0) + 4, 90, Y(minY) - 2, '#BE185D', '한 번에', S.direct.dh);
    if (p.path !== 'direct') {
      diagram += arrow(240, Y(0) + 4, 240, Y(S.levels[1].y) - 2, '#4338CA', '1단계', S.steps[0].dh);
      diagram += arrow(330, Y(S.levels[1].y) + 4, 330, Y(minY) - 2, '#4338CA', '2단계', S.steps[1].dh);
    }
    const sum = S.steps[0].dh + S.steps[1].dh;

    let calo = '';
    let metrics;
    if (p.sys === 'naoh') {
      const dT = (dh) => (-dh * 1000 * p.n) / (p.water * 4.18);
      const tD = dT(S.direct.dh), t1 = dT(S.steps[0].dh), t2 = dT(S.steps[1].dh);
      const cup = (x, label, d) => `
        <rect x="${x}" y="150" width="56" height="90" rx="6" fill="#E0F2FE" stroke="#475569"/>
        <rect x="${x + 22}" y="70" width="12" height="110" rx="6" fill="#fff" stroke="#94A3B8"/>
        <rect x="${x + 25}" y="${170 - Math.min(90, d * 4)}" width="6" height="${Math.min(90, d * 4) + 10}" fill="#EF4444"/>
        <text x="${x + 28}" y="258" text-anchor="middle" font-size="11" font-family="JetBrains Mono" font-weight="700" fill="#EF4444">+${d.toFixed(1)} ℃</text>
        <text x="${x + 28}" y="276" text-anchor="middle" font-size="10" fill="currentColor">${label}</text>`;
      calo = `<rect x="440" y="40" width="190" height="250" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
        <text x="535" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">간이 열량계 온도 상승</text>
        ${cup(452, '한 번에', tD)}${cup(512, '1단계', t1)}${cup(572, '2단계', t2)}`;
      metrics = [
        { label: '한 번에: 온도 상승', value: `${tD.toFixed(2)} ℃`, color: 'rose' },
        { label: '두 단계 온도 상승 합', value: `${(t1 + t2).toFixed(2)} ℃`, color: 'indigo' },
        { label: '방출한 열 q = mcΔT', value: `${((p.water * 4.18 * tD) / 1000).toFixed(2)} kJ`, color: 'teal' },
        { label: 'ΔH (1 mol당)', value: `${S.direct.dh} = ${S.steps[0].dh} + (${S.steps[1].dh})`, small: true },
      ];
    } else {
      metrics = [
        { label: '한 번에 ΔH', value: `${S.direct.dh.toFixed(1)} kJ`, color: 'rose' },
        { label: '1단계 ΔH', value: `${S.steps[0].dh.toFixed(1)} kJ`, color: 'indigo' },
        { label: '2단계 ΔH', value: `${S.steps[1].dh.toFixed(1)} kJ`, color: 'indigo' },
        { label: '두 단계 합', value: `${sum.toFixed(1)} kJ`, color: 'teal' },
      ];
    }
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${S.title} · 엔탈피 계단 도표 (kJ)</text>
      <text x="${gx - 22}" y="${gy + 4}" font-size="10" fill="currentColor" fill-opacity="0.7">H</text>
      <line x1="${gx - 14}" y1="${gy - 10}" x2="${gx - 14}" y2="${gy + gh + 10}" stroke="currentColor" stroke-opacity="0.4"/>
      ${diagram}${calo}
      <text x="60" y="320" font-size="12" font-weight="700" fill="#0F766E">헤스 법칙: ${S.steps[0].dh} + (${S.steps[1].dh}) = ${sum.toFixed(1)} kJ = 한 번에 ${S.direct.dh} kJ</text>
    `);
    return { cond: S.direct.label, svg, metrics };
  },
};
