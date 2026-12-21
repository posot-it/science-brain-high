import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 화반세 Ⅰ-2. 산화수 규칙과 산화·환원 반응식 균형 맞추기
// 산화수 계산: 규칙으로 정해지는 원소를 먼저 채우고, 남은 한 원소는 전체 전하에서 역산합니다.
const COMPOUNDS = {
  H2O: { f: 'H₂O', charge: 0, atoms: [['H', 2, 1], ['O', 1, null]], unknown: 'O' },
  H2O2: { f: 'H₂O₂', charge: 0, atoms: [['H', 2, 1], ['O', 2, null]], unknown: 'O', note: '과산화물이라 O의 산화수가 −2가 아닙니다.' },
  NaH: { f: 'NaH', charge: 0, atoms: [['Na', 1, 1], ['H', 1, null]], unknown: 'H', note: '금속 수소화물에서 H는 −1입니다.' },
  OF2: { f: 'OF₂', charge: 0, atoms: [['F', 2, -1], ['O', 1, null]], unknown: 'O', note: 'F는 항상 −1이라 O가 +2가 됩니다.' },
  KMnO4: { f: 'KMnO₄', charge: 0, atoms: [['K', 1, 1], ['O', 4, -2], ['Mn', 1, null]], unknown: 'Mn' },
  K2Cr2O7: { f: 'K₂Cr₂O₇', charge: 0, atoms: [['K', 2, 1], ['O', 7, -2], ['Cr', 2, null]], unknown: 'Cr' },
  SO4: { f: 'SO₄²⁻', charge: -2, atoms: [['O', 4, -2], ['S', 1, null]], unknown: 'S' },
  NO3: { f: 'NO₃⁻', charge: -1, atoms: [['O', 3, -2], ['N', 1, null]], unknown: 'N' },
  NH3: { f: 'NH₃', charge: 0, atoms: [['H', 3, 1], ['N', 1, null]], unknown: 'N' },
  Fe2O3: { f: 'Fe₂O₃', charge: 0, atoms: [['O', 3, -2], ['Fe', 2, null]], unknown: 'Fe' },
  CH4: { f: 'CH₄', charge: 0, atoms: [['H', 4, 1], ['C', 1, null]], unknown: 'C' },
  CO2: { f: 'CO₂', charge: 0, atoms: [['O', 2, -2], ['C', 1, null]], unknown: 'C' },
};
const RULES = {
  K: '1족 금속은 +1', Na: '1족 금속은 +1', F: 'F는 항상 −1', H: '비금속과 결합한 H는 +1', O: 'O는 보통 −2',
};

function solve(c) {
  const known = c.atoms.filter(([el, , v]) => v !== null && el !== c.unknown);
  const sumKnown = known.reduce((s, [, n, v]) => s + n * v, 0);
  const u = c.atoms.find(([el]) => el === c.unknown);
  const ox = u ? (c.charge - sumKnown) / u[1] : null;
  return { known, sumKnown, ox, u };
}

const REACTIONS = {
  mno4: {
    title: 'MnO₄⁻ + Fe²⁺ (산성 용액)',
    skeleton: 'MnO₄⁻ + Fe²⁺ + H⁺ → Mn²⁺ + Fe³⁺ + H₂O',
    steps: [
      '① 산화수 표시: Mn +7 → +2 (5 감소, 환원), Fe +2 → +3 (1 증가, 산화)',
      '② 증가량 = 감소량이 되도록: Mn 1개(−5)에 Fe 5개(+5)를 짝지음',
      '③ 계수 넣기: MnO₄⁻ + 5Fe²⁺ → Mn²⁺ + 5Fe³⁺',
      '④ O는 H₂O, H는 H⁺로 맞춤: MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O',
    ],
    final: 'MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O',
    ox: { el: 'Fe', from: 2, to: 3, n: 5 }, red: { el: 'Mn', from: 7, to: 2, n: 1 },
  },
  cu: {
    title: 'Cu + 묽은 HNO₃',
    skeleton: 'Cu + HNO₃ → Cu(NO₃)₂ + NO + H₂O',
    steps: [
      '① 산화수 표시: Cu 0 → +2 (2 증가, 산화), N +5 → +2 (3 감소, 환원)',
      '② 증가량 = 감소량: 2 × 3 = 3 × 2 → Cu 3개, NO가 되는 N 2개',
      '③ 계수 넣기: 3Cu + … → 3Cu(NO₃)₂ + 2NO (질산 이온으로 남는 N 6개 추가)',
      '④ N·H·O 맞춤: 3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO + 4H₂O',
    ],
    final: '3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO + 4H₂O',
    ox: { el: 'Cu', from: 0, to: 2, n: 3 }, red: { el: 'N', from: 5, to: 2, n: 2 },
  },
  cr: {
    title: 'Cr₂O₇²⁻ + Fe²⁺ (산성 용액)',
    skeleton: 'Cr₂O₇²⁻ + Fe²⁺ + H⁺ → Cr³⁺ + Fe³⁺ + H₂O',
    steps: [
      '① 산화수 표시: Cr +6 → +3 (Cr 1개당 3, 2개라서 6 감소), Fe +2 → +3 (1 증가)',
      '② 증가량 = 감소량: Cr₂O₇²⁻ 1개(−6)에 Fe 6개(+6)',
      '③ 계수 넣기: Cr₂O₇²⁻ + 6Fe²⁺ → 2Cr³⁺ + 6Fe³⁺',
      '④ O·H 맞춤: Cr₂O₇²⁻ + 6Fe²⁺ + 14H⁺ → 2Cr³⁺ + 6Fe³⁺ + 7H₂O',
    ],
    final: 'Cr₂O₇²⁻ + 6Fe²⁺ + 14H⁺ → 2Cr³⁺ + 6Fe³⁺ + 7H₂O',
    ox: { el: 'Fe', from: 2, to: 3, n: 6 }, red: { el: 'Cr', from: 6, to: 3, n: 2 },
  },
};

const sgn = (v) => (v > 0 ? `+${v}` : `${v}`);

export default {
  id: 'rxn-1-2',
  defaults: { tab: 'ox', comp: 'KMnO4', rxn: 'mno4', step: 1 },
  meta: {
    tags: ['산화수 자동 계산', '증가량 = 감소량', '단계별 계수 맞추기'],
    subtitle: '화학식 속 원자의 산화수를 구하고, 산화수 변화로 반응식 계수를 완성',
    presets: [
      { label: 'KMnO₄ 속 Mn의 산화수', values: { tab: 'ox', comp: 'KMnO4' } },
      { label: '예외: H₂O₂, NaH', values: { tab: 'ox', comp: 'H2O2' } },
      { label: 'MnO₄⁻ + Fe²⁺ 계수 맞추기', values: { tab: 'bal', rxn: 'mno4', step: 1 } },
    ],
    summary: [
      '산화수는 공유 전자쌍을 전기 음성도가 큰 원자가 모두 가진다고 가정할 때 각 원자가 갖는 전하입니다. 홑원소 물질은 0, 화합물의 산화수 합은 0, 다원자 이온은 이온의 전하와 같습니다.',
      '1족 금속은 +1, 2족 금속은 +2, F는 −1, 화합물 속 H는 보통 +1(금속 수소화물은 −1), O는 보통 −2(과산화물 −1, OF₂ +2)입니다. 나머지 원소는 전체 합에서 거꾸로 구합니다.',
      '산화수가 증가하면 산화, 감소하면 환원입니다. 산화·환원 반응식은 증가한 산화수의 총합과 감소한 산화수의 총합이 같도록 계수를 정한 뒤, 나머지 원자(O는 H₂O, H는 H⁺)를 맞춥니다.',
    ],
    quizzes: [
      {
        q: 'K₂Cr₂O₇에서 Cr의 산화수는?',
        options: ['+3', '+6', '+7'],
        answer: 1,
        exp: '2(+1) + 2x + 7(−2) = 0 → 2x = 12, x = +6입니다.',
      },
      {
        q: 'H₂O₂에서 O의 산화수는?',
        options: ['−2', '−1', '0'],
        answer: 1,
        exp: '과산화물에서는 2(+1) + 2x = 0 → x = −1입니다.',
      },
      {
        q: 'MnO₄⁻ + Fe²⁺ → Mn²⁺ + Fe³⁺ 반응에서 Fe²⁺의 계수를 MnO₄⁻의 몇 배로 해야 할까?',
        options: ['1배', '3배', '5배'],
        answer: 2,
        exp: 'Mn은 +7 → +2로 5 감소, Fe는 +2 → +3으로 1 증가하므로 Fe²⁺가 5배 필요합니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><text x="18" y="40" font-size="16" font-weight="700" fill="#334155">KMnO₄</text><text x="44" y="18" font-size="10" font-weight="700" fill="#BE185D">+7</text><path d="M80 36h24" stroke="#4338CA" stroke-width="2"/><path d="M98 30l6 6-6 6" stroke="#4338CA" stroke-width="2"/><text x="84" y="58" font-size="10" fill="#4338CA">−5e⁻</text></svg>`,
  },

  controls(p) {
    const isOx = p.tab === 'ox';
    return `
      ${choice(this.id, 'tab', '1. 활동', [{ value: 'ox', label: '산화수 구하기' }, { value: 'bal', label: '반응식 계수 맞추기' }], p.tab, 2)}
      ${isOx
        ? choice(this.id, 'comp', '2. 화학식', Object.entries(COMPOUNDS).map(([k, c]) => ({ value: k, label: c.f })), p.comp, 4)
        : `${choice(this.id, 'rxn', '2. 반응', Object.entries(REACTIONS).map(([k, r]) => ({ value: k, label: r.title })), p.rxn, 1)}
           ${slider(this.id, 'step', '3. 단계', { min: 1, max: 4, step: 1, value: p.step, fmt: (v) => `${v} / 4` })}`}
      ${note(isOx ? '규칙으로 정해지는 원소를 먼저 쓰고, 남은 원소 하나를 (전체 전하 − 아는 값의 합) ÷ 원자 수로 구합니다.' : '산화수가 늘어난 총량과 줄어든 총량이 같아야 주고받은 전자 수가 같습니다.', 'teal')}
    `;
  },

  render(p) {
    if (p.tab === 'ox') {
      const c = COMPOUNDS[p.comp];
      const r = solve(c);
      const all = c.atoms.map(([el, n, v]) => [el, n, el === c.unknown ? r.ox : v]);
      const boxes = all.map(([el, n, v], i) => {
        const x = 70 + i * 170;
        const ruled = el !== c.unknown;
        return `<rect x="${x}" y="80" width="140" height="120" rx="14" fill="${ruled ? '#F0FDFA' : '#FDF2F8'}" stroke="${ruled ? '#0F766E' : '#BE185D'}" stroke-width="2"/>
          <text x="${x + 70}" y="146" text-anchor="middle" font-size="30" font-weight="800" fill="#0F172A">${el}</text>
          <text x="${x + 70}" y="106" text-anchor="middle" font-size="18" font-weight="800" font-family="JetBrains Mono" fill="${ruled ? '#0F766E' : '#BE185D'}">${sgn(v)}</text>
          <text x="${x + 70}" y="166" text-anchor="middle" font-size="11" fill="#334155">원자 ${n}개 → 합 ${sgn(n * v)}</text>
          <text x="${x + 70}" y="186" text-anchor="middle" font-size="10" fill="#64748B">${ruled ? (RULES[el] || '') : '전체 합에서 계산'}</text>`;
      }).join('');
      const eq = `${r.known.map(([el, n, v]) => `${n}(${sgn(v)})`).join(' + ')} + ${r.u[1]}x = ${c.charge}`;
      const svg = stageSvg(`
        <text x="20" y="40" font-size="26" font-weight="800" fill="currentColor">${c.f}</text>
        <text x="20" y="62" font-size="12" fill="currentColor" fill-opacity="0.75">전체 전하 ${c.charge}${c.note ? ' · ' + c.note : ''}</text>
        ${boxes}
        <text x="20" y="250" font-size="14" font-family="JetBrains Mono" font-weight="700" fill="currentColor">${eq}</text>
        <text x="20" y="276" font-size="14" font-family="JetBrains Mono" font-weight="700" fill="#BE185D">→ ${c.unknown}의 산화수 x = ${sgn(r.ox)}</text>
      `);
      return {
        cond: `${c.f} · 산화수 합 = ${c.charge}`,
        svg,
        metrics: [
          { label: `${c.unknown}의 산화수`, value: sgn(r.ox), color: 'rose' },
          { label: '규칙으로 정한 값의 합', value: sgn(r.sumKnown), color: 'teal' },
          { label: '전체 전하', value: sgn(c.charge), color: 'indigo' },
          { label: '계산식', value: eq, small: true },
        ],
      };
    }
    const R = REACTIONS[p.rxn];
    const lines = R.steps.slice(0, p.step).map((s, i) => `<text x="30" y="${150 + i * 34}" font-size="13" font-weight="${i === p.step - 1 ? 800 : 500}" fill="${i === p.step - 1 ? '#0F766E' : 'currentColor'}">${s}</text>`).join('');
    const ox = R.ox, red = R.red;
    const svg = stageSvg(`
      <text x="20" y="34" font-size="15" font-weight="800" fill="currentColor">${R.title}</text>
      <text x="20" y="64" font-size="13" font-family="JetBrains Mono" fill="currentColor" fill-opacity="0.8">골격: ${R.skeleton}</text>
      <rect x="20" y="80" width="290" height="40" rx="10" fill="#FDF2F8" stroke="#BE185D"/>
      <text x="32" y="105" font-size="12" font-weight="700" fill="#BE185D">산화: ${ox.el} ${sgn(ox.from)} → ${sgn(ox.to)} (×${ox.n}개)</text>
      <rect x="330" y="80" width="290" height="40" rx="10" fill="#EEF2FF" stroke="#4338CA"/>
      <text x="342" y="105" font-size="12" font-weight="700" fill="#4338CA">환원: ${red.el} ${sgn(red.from)} → ${sgn(red.to)} (×${red.n}개)</text>
      ${lines}
      ${p.step === 4 ? `<rect x="20" y="294" width="600" height="36" rx="10" fill="#F0FDFA" stroke="#0F766E"/><text x="320" y="317" text-anchor="middle" font-size="14" font-family="JetBrains Mono" font-weight="800" fill="#0F766E">${R.final}</text>` : ''}
    `);
    const up = (ox.to - ox.from) * ox.n, down = (red.from - red.to) * red.n;
    return {
      cond: `${p.step}단계 / 4`,
      svg,
      metrics: [
        { label: '산화수 증가 총량', value: `+${up}`, color: 'rose' },
        { label: '산화수 감소 총량', value: `−${down}`, color: 'indigo' },
        { label: '이동한 전자 수', value: `${up}개`, color: 'teal' },
        { label: '완성된 반응식', value: p.step === 4 ? '완성' : '진행 중', small: true },
      ],
    };
  },
};
