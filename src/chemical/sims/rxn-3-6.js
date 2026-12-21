import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 화반세 Ⅲ-6. 탄소 화합물의 작용기와 구조 이성질체
const PREFIX = ['메테인', '에테인', '프로페인', '뷰테인'];
const ALKYL = ['CH₃', 'CH₃CH₂', 'CH₃CH₂CH₂', 'CH₃CH₂CH₂CH₂'];
const GROUPS = {
  oh: {
    label: '하이드록시기 –OH', cls: '알코올',
    name: (n) => ['메탄올', '에탄올', '1-프로판올', '1-뷰탄올'][n - 1],
    formula: (n) => `${ALKYL[n - 1]}OH`,
    acid: '중성', hb: '수소 결합 가능 (–OH)', note: '물에 잘 녹고(탄소 수가 적을수록), 끓는점이 같은 크기의 탄화수소보다 훨씬 높습니다.',
  },
  cho: {
    label: '폼일기 –CHO', cls: '알데하이드',
    name: (n) => ['메탄알 (폼알데하이드)', '에탄알 (아세트알데하이드)', '프로판알', '뷰탄알'][n - 1],
    formula: (n) => (n === 1 ? 'HCHO' : `${ALKYL[n - 2]}CHO`),
    acid: '중성', hb: '분자끼리 수소 결합 못 함 (물과는 가능)', note: '환원성이 있어 펠링 용액(붉은 침전), 은거울 반응을 합니다. 산화되면 카복실산이 됩니다.',
  },
  cooh: {
    label: '카복실기 –COOH', cls: '카복실산',
    name: (n) => ['메탄산 (폼산)', '에탄산 (아세트산)', '프로판산', '뷰탄산'][n - 1],
    formula: (n) => (n === 1 ? 'HCOOH' : `${ALKYL[n - 2]}COOH`),
    acid: '약한 산성 (H⁺ 내놓음)', hb: '수소 결합 가능 (이합체 형성)', note: '물에 녹아 약한 산성을 띠고, 알코올과 에스터화 반응을 합니다. 식초의 주성분은 아세트산입니다.',
  },
  coo: {
    label: '에스터기 –COO–', cls: '에스터',
    name: (n) => ['폼산 메틸', '아세트산 메틸', '프로판산 메틸', '뷰탄산 메틸'][n - 1],
    formula: (n) => (n === 1 ? 'HCOOCH₃' : `${ALKYL[n - 2]}COOCH₃`),
    acid: '중성', hb: '분자끼리 수소 결합 못 함', note: '카복실산 + 알코올 → 에스터 + 물 (산 촉매, 가역 반응). 과일 향을 내는 물질이 많습니다.',
  },
};
const ISOMERS = {
  C2H6O: [
    { name: '에탄올', cond: 'CH₃–CH₂–OH', bp: '78 ℃', note: '–OH가 있어 수소 결합 → 끓는점 높음' },
    { name: '다이메틸 에터', cond: 'CH₃–O–CH₃', bp: '−24 ℃', note: '–OH 없음 → 수소 결합 못 함' },
  ],
  C4H10: [
    { name: '뷰테인 (n-뷰테인)', cond: 'CH₃–CH₂–CH₂–CH₃', bp: '−0.5 ℃', note: '곧은 사슬 → 접촉 면적 커서 분산력 큼' },
    { name: '2-메틸프로페인 (아이소뷰테인)', cond: 'CH₃–CH(CH₃)–CH₃', bp: '−12 ℃', note: '가지 사슬 → 공 모양에 가까워 분산력 작음' },
  ],
  C3H8O: [
    { name: '1-프로판올', cond: 'CH₃–CH₂–CH₂–OH', bp: '97 ℃', note: '1차 알코올' },
    { name: '2-프로판올', cond: 'CH₃–CH(OH)–CH₃', bp: '82 ℃', note: '2차 알코올' },
    { name: '에틸 메틸 에터', cond: 'CH₃–O–CH₂–CH₃', bp: '7 ℃', note: '에터 (수소 결합 못 함)' },
  ],
};

// 간단한 구조식: 탄소 사슬을 가로로 그리고 끝에 작용기를 붙임
function drawChain(n, g, x0, y0) {
  const s = 62;
  let svg = '';
  const atom = (x, y, t, c = '#0F172A') => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${c}" stroke-width="1.6"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${c}">${t}</text>`;
  const bond = (x1, y1, x2, y2, dbl = false) => dbl
    ? `<line x1="${x1}" y1="${y1 - 3}" x2="${x2}" y2="${y2 - 3}" stroke="#334155" stroke-width="2"/><line x1="${x1}" y1="${y1 + 3}" x2="${x2}" y2="${y2 + 3}" stroke="#334155" stroke-width="2"/>`
    : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#334155" stroke-width="2"/>`;
  const H = (x, y) => `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" fill="#64748B">H</text>`;
  // 알데하이드·카복실산·에스터는 마지막 탄소가 작용기 탄소
  const carbons = n;
  for (let i = 0; i < carbons; i += 1) {
    const x = x0 + i * s;
    if (i > 0) svg += bond(x - s + 15, y0, x - 15, y0);
    const isFg = (g === 'cho' || g === 'cooh' || g === 'coo') && i === carbons - 1;
    if (!isFg) {
      svg += bond(x, y0 - 15, x, y0 - 36) + H(x, y0 - 44) + bond(x, y0 + 15, x, y0 + 36) + H(x, y0 + 44);
      if (i === 0) svg += bond(x - 15, y0, x - 34, y0) + H(x - 42, y0);
    } else if (i === 0) {
      svg += bond(x - 15, y0, x - 34, y0) + H(x - 42, y0);
    }
    svg += atom(x, y0, 'C');
  }
  const xl = x0 + (carbons - 1) * s;
  const red = '#BE185D';
  if (g === 'oh') {
    svg += bond(xl + 15, y0, xl + s - 15, y0) + atom(xl + s, y0, 'O', red) + bond(xl + s + 15, y0, xl + s + 34, y0) + H(xl + s + 42, y0);
  } else {
    svg += bond(xl, y0 - 15, xl, y0 - 46, true) + atom(xl, y0 - 60, 'O', red);
    if (g === 'cho') svg += bond(xl + 15, y0, xl + 34, y0) + H(xl + 42, y0);
    if (g === 'cooh') svg += bond(xl + 15, y0, xl + s - 15, y0) + atom(xl + s, y0, 'O', red) + bond(xl + s + 15, y0, xl + s + 34, y0) + H(xl + s + 42, y0);
    if (g === 'coo') svg += bond(xl + 15, y0, xl + s - 15, y0) + atom(xl + s, y0, 'O', red) + bond(xl + s + 15, y0, xl + 2 * s - 15, y0) + atom(xl + 2 * s, y0, 'C') + `<text x="${xl + 2 * s + 18}" y="${y0 + 5}" font-size="12" fill="#64748B">H₃</text>`;
  }
  return svg;
}

export default {
  id: 'rxn-3-6',
  defaults: { tab: 'fg', n: 2, group: 'oh', formula: 'C2H6O', ester: false },
  meta: {
    tags: ['작용기 블록 조립', '에스터화 반응', '구조 이성질체 끓는점'],
    subtitle: '탄소 골격에 작용기를 붙여 이름과 성질을 비교하고, 같은 분자식의 다른 구조를 찾기',
    presets: [
      { label: '에탄올 → 아세트산 (산화)', values: { tab: 'fg', n: 2, group: 'cooh' } },
      { label: '아세트산 메틸 (에스터)', values: { tab: 'fg', n: 2, group: 'coo' } },
      { label: 'C₂H₆O 이성질체', values: { tab: 'iso', formula: 'C2H6O' } },
    ],
    summary: [
      '탄소 화합물의 성질은 탄소 골격보다 작용기에 의해 크게 달라집니다. 하이드록시기(–OH)는 알코올, 폼일기(–CHO)는 알데하이드, 카복실기(–COOH)는 카복실산, 에스터기(–COO–)는 에스터를 만듭니다.',
      '–OH나 –COOH가 있으면 분자끼리 수소 결합을 해 끓는점이 높고 물에 잘 녹습니다. 카복실산은 물에서 H⁺을 내놓아 약한 산성을 띱니다.',
      '분자식은 같지만 원자의 연결 순서가 다른 화합물을 구조 이성질체라고 합니다. C₂H₆O의 에탄올과 다이메틸 에터처럼 작용기가 달라지면 성질도 크게 다릅니다.',
    ],
    quizzes: [
      {
        q: '아세트산(CH₃COOH)과 에탄올(C₂H₅OH)이 산 촉매 아래 반응하면 생기는 물질은?',
        options: ['아세트산 에틸 + 물', '에탄알 + 수소', '다이에틸 에터 + 물'],
        answer: 0,
        exp: '카복실산 + 알코올 → 에스터 + 물인 에스터화 반응으로 아세트산 에틸(CH₃COOC₂H₅)이 생깁니다.',
      },
      {
        q: '에탄올(78 ℃)이 다이메틸 에터(−24 ℃)보다 끓는점이 훨씬 높은 이유는?',
        options: ['분자량이 더 커서', '–OH가 있어 분자끼리 수소 결합을 해서', '탄소 수가 더 많아서'],
        answer: 1,
        exp: '둘은 분자식(C₂H₆O)이 같은 구조 이성질체이므로 분자량이 같습니다. 에탄올만 수소 결합을 합니다.',
      },
      {
        q: '수용액이 산성을 띠는 작용기는?',
        options: ['–OH', '–CHO', '–COOH'],
        answer: 2,
        exp: '카복실기의 H가 H⁺으로 이온화되어 약한 산성을 나타냅니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="26" cy="40" r="8" stroke="#334155" stroke-width="1.5"/><circle cx="56" cy="40" r="8" stroke="#334155" stroke-width="1.5"/><circle cx="56" cy="14" r="7" stroke="#BE185D" stroke-width="1.5"/><circle cx="86" cy="40" r="7" stroke="#BE185D" stroke-width="1.5"/><path d="M34 40h14M64 40h14M53 32V22M59 32V22" stroke="#334155" stroke-width="1.5"/><text x="96" y="44" font-size="9" fill="#64748B">H</text></svg>`,
  },

  controls(p) {
    if (p.tab === 'iso') {
      return `
        ${choice(this.id, 'tab', '1. 활동', [{ value: 'fg', label: '작용기 조립' }, { value: 'iso', label: '구조 이성질체' }], p.tab, 2)}
        ${choice(this.id, 'formula', '2. 분자식', [{ value: 'C2H6O', label: 'C₂H₆O' }, { value: 'C4H10', label: 'C₄H₁₀' }, { value: 'C3H8O', label: 'C₃H₈O' }], p.formula, 3)}
        ${note('분자식이 같아도 연결 방식이 다르면 다른 물질입니다. 끓는점을 비교해 보세요.', 'teal')}`;
    }
    return `
      ${choice(this.id, 'tab', '1. 활동', [{ value: 'fg', label: '작용기 조립' }, { value: 'iso', label: '구조 이성질체' }], p.tab, 2)}
      ${slider(this.id, 'n', '2. 탄소 수 (작용기 탄소 포함)', { min: 1, max: 4, step: 1, value: p.n, unit: '개' })}
      ${choice(this.id, 'group', '3. 작용기 블록', Object.entries(GROUPS).map(([k, g]) => ({ value: k, label: g.label })), p.group, 2)}
      ${note(GROUPS[p.group].note, 'teal')}
    `;
  },

  render(p) {
    if (p.tab === 'iso') {
      const list = ISOMERS[p.formula];
      const cards = list.map((iso, i) => {
        const y = 50 + i * 92;
        return `<rect x="30" y="${y}" width="580" height="78" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
          <text x="48" y="${y + 28}" font-size="14" font-weight="800" fill="currentColor">${iso.name}</text>
          <text x="48" y="${y + 56}" font-size="17" font-family="JetBrains Mono" font-weight="700" fill="#4338CA">${iso.cond}</text>
          <text x="590" y="${y + 30}" text-anchor="end" font-size="13" font-weight="800" fill="#BE185D">끓는점 ${iso.bp}</text>
          <text x="590" y="${y + 56}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity="0.8">${iso.note}</text>`;
      }).join('');
      const svg = stageSvg(`<text x="30" y="32" font-size="15" font-weight="800" fill="currentColor">분자식 ${p.formula.replace(/(\d+)/g, (d) => d.split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''))} · 구조 이성질체 ${list.length}가지</text>${cards}`);
      return {
        cond: `구조 이성질체 ${list.length}가지`,
        svg,
        metrics: [
          { label: '이성질체 수', value: `${list.length}가지`, color: 'teal' },
          { label: '가장 높은 끓는점', value: list.reduce((a, b) => (parseFloat(b.bp) > parseFloat(a.bp) ? b : a)).name, color: 'rose', small: true },
          { label: '분자량', value: '모두 같음', color: 'indigo', small: true },
          { label: '차이를 만드는 것', value: '연결 순서·작용기', small: true },
        ],
      };
    }
    const G = GROUPS[p.group];
    const n = p.group === 'coo' ? Math.max(1, p.n) : p.n;
    const width = (n + (p.group === 'coo' ? 2 : 1)) * 62;
    const x0 = Math.max(70, 320 - width / 2 + 31);
    const svg = stageSvg(`
      <text x="20" y="30" font-size="15" font-weight="800" fill="currentColor">${G.name(n)} · ${G.cls}</text>
      <text x="20" y="54" font-size="14" font-family="JetBrains Mono" fill="#4338CA">${G.formula(n)}</text>
      ${drawChain(n, p.group, x0, 170)}
      <rect x="20" y="262" width="600" height="66" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="36" y="286" font-size="12" fill="currentColor">수용액 액성: <tspan font-weight="800" fill="${p.group === 'cooh' ? '#BE185D' : '#0F766E'}">${G.acid}</tspan></text>
      <text x="36" y="312" font-size="12" fill="currentColor">분자 사이 힘: <tspan font-weight="800">${G.hb}</tspan></text>
      ${p.group === 'coo' ? `<text x="620" y="54" text-anchor="end" font-size="11" fill="#0F766E">${n === 1 ? 'HCOOH' : ALKYL[n - 2] + 'COOH'} + CH₃OH ⇌ ${G.formula(n)} + H₂O</text>` : ''}
    `);
    return {
      cond: `${PREFIX[n - 1]} 골격 + ${G.label}`,
      svg,
      metrics: [
        { label: '화합물 이름', value: G.name(n), color: 'teal', small: true },
        { label: '분류', value: G.cls, color: 'indigo' },
        { label: '수용액 액성', value: G.acid, color: 'rose', small: true },
        { label: '수소 결합', value: G.hb, small: true },
      ],
    };
  },
};
