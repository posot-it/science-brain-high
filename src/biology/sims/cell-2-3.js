import { choice, note, stageSvg } from '../../lab-kit/ui.js';

// 세포 Ⅱ-1. 세포 호흡 단계와 ATP 수지 (포도당 1분자 기준, 최대 32 ATP)
const STAGES = [
  { key: 'glyc', name: '해당 과정', where: '세포질', atp: 2, nadh: 2, fadh: 0, co2: 0, note: '포도당 → 피루브산 2분자 (ATP 2 쓰고 4 생성 → 순 2)' },
  { key: 'pyr', name: '피루브산 산화', where: '미토콘드리아 기질', atp: 0, nadh: 2, fadh: 0, co2: 2, note: '피루브산 2 → 아세틸 CoA 2' },
  { key: 'tca', name: 'TCA 회로', where: '미토콘드리아 기질', atp: 2, nadh: 6, fadh: 2, co2: 4, note: '아세틸 CoA 2바퀴 → CO₂ 4' },
  { key: 'ox', name: '산화적 인산화', where: '미토콘드리아 내막', atp: 28, nadh: 0, fadh: 0, co2: 0, note: 'NADH 10 × 2.5 + FADH₂ 2 × 1.5 = 28 ATP' },
];

function totals(p) {
  if (!p.o2) {
    return { atp: 2, nadh: 0, fadh: 0, co2: p.ferm === 'alcohol' ? 2 : 0, upto: 0 };
  }
  const t = { atp: 0, nadh: 0, fadh: 0, co2: 0, upto: p.step };
  STAGES.slice(0, p.step + 1).forEach((s) => { t.atp += s.atp; t.nadh += s.nadh; t.fadh += s.fadh; t.co2 += s.co2; });
  if (p.step === 3) { t.nadh = 0; t.fadh = 0; } // 산화적 인산화에서 모두 산화됨
  return t;
}

export default {
  id: 'cell-2-3',
  defaults: { step: 0, o2: true, ferm: 'lactic' },
  meta: {
    tags: ['해당 과정', 'TCA 회로', '산화적 인산화'],
    subtitle: '포도당 1분자가 분해되는 단계마다 생기는 NADH·FADH₂·ATP·CO₂를 세어 보기',
    presets: [
      { label: '해당 과정만', values: { o2: true, step: 0 } },
      { label: '끝까지 (최대 32 ATP)', values: { o2: true, step: 3 } },
      { label: '산소 없음: 젖산 발효', values: { o2: false, ferm: 'lactic' } },
    ],
    summary: [
      '세포 호흡은 해당 과정(세포질) → 피루브산 산화와 TCA 회로(미토콘드리아 기질) → 산화적 인산화(미토콘드리아 내막) 순서로 일어납니다.',
      '해당 과정과 TCA 회로에서는 기질 수준 인산화로 ATP가 조금 만들어지고, 대부분의 에너지는 NADH와 FADH₂에 실려 전자 전달계로 갑니다. 포도당 1분자에서 최대 32 ATP가 생깁니다.',
      '산소가 없으면 전자 전달계가 멈춰 NADH를 다시 쓸 수 없으므로, 피루브산을 젖산이나 에탄올로 바꾸며 NAD⁺를 되살리는 발효로 해당 과정의 2 ATP만 얻습니다.',
    ],
    quizzes: [
      {
        q: 'TCA 회로가 일어나는 장소는?',
        options: ['세포질', '미토콘드리아 기질', '미토콘드리아 내막'],
        answer: 1,
        exp: '피루브산 산화와 TCA 회로는 미토콘드리아 기질에서, 산화적 인산화는 내막에서 일어납니다.',
      },
      {
        q: '포도당 1분자가 세포 호흡으로 완전히 분해될 때 가장 많은 ATP를 만드는 단계는?',
        options: ['해당 과정', 'TCA 회로', '산화적 인산화'],
        answer: 2,
        exp: '32 ATP 중 28 ATP가 전자 전달계와 화학 삼투에 의한 산화적 인산화에서 만들어집니다.',
      },
      {
        q: '젖산 발효로 포도당 1분자에서 얻는 ATP는?',
        options: ['2 ATP', '4 ATP', '32 ATP'],
        answer: 0,
        exp: '발효는 해당 과정의 순 2 ATP만 얻고, 남은 단계는 NAD⁺를 되살리는 데 씁니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><ellipse cx="74" cy="36" rx="38" ry="24" stroke="#047857" stroke-width="2"/><path d="M44 36c6-10 10 10 16 0s10 10 16 0 10 10 16 0 10 10 12 0" stroke="#047857" stroke-width="1.4"/><circle cx="16" cy="36" r="8" fill="#D97706" fill-opacity="0.8"/><path d="M26 36h8" stroke="#64748B"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'o2', '산소', [{ value: true, label: '있음 (세포 호흡)' }, { value: false, label: '없음 (발효)' }], p.o2, 2)}
      ${p.o2
        ? choice(this.id, 'step', '어디까지 진행할까요', STAGES.map((s, i) => ({ value: i, label: `${i + 1}. ${s.name}` })), p.step, 2)
        : choice(this.id, 'ferm', '발효 종류', [{ value: 'lactic', label: '젖산 발효 (근육)' }, { value: 'alcohol', label: '알코올 발효 (효모)' }], p.ferm, 2)}
      ${note('2022 개정 교과서 기준: NADH 1분자 → 2.5 ATP, FADH₂ 1분자 → 1.5 ATP', 'slate')}
    `;
  },

  render(p) {
    const tt = totals(p);
    const active = (i) => p.o2 && i <= p.step;
    const cur = (i) => p.o2 && i === p.step;
    const box = (x, y, w, h, i) => {
      const s = STAGES[i];
      const on = active(i), now = cur(i);
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${now ? '#D1FAE5' : on ? '#ECFDF5' : '#F8FAFC'}" stroke="${now ? '#047857' : on ? '#6EE7B7' : '#CBD5E1'}" stroke-width="${now ? 2.4 : 1.2}"/>
        <text x="${x + 10}" y="${y + 18}" font-size="12" font-weight="800" fill="${on ? '#065F46' : '#94A3B8'}">${i + 1}. ${s.name}</text>
        <text x="${x + 10}" y="${y + 34}" font-size="10" fill="${on ? '#334155' : '#94A3B8'}">${s.where}</text>
        <text x="${x + 10}" y="${y + 50}" font-size="9.5" font-family="JetBrains Mono" fill="${on ? '#0F172A' : '#CBD5E1'}">${[s.atp ? `ATP ${s.atp}` : '', s.nadh ? `NADH ${s.nadh}` : '', s.fadh ? `FADH₂ ${s.fadh}` : '', s.co2 ? `CO₂ ${s.co2}` : ''].filter(Boolean).join(' · ')}</text>`;
    };
    const bar = (x, label, val, max, col) => `
      <text x="${x + 14}" y="300" text-anchor="middle" font-size="10" fill="currentColor">${label}</text>
      <rect x="${x}" y="${280 - (val / max) * 160}" width="28" height="${(val / max) * 160}" fill="${col}" fill-opacity="0.85"/>
      <text x="${x + 14}" y="${274 - (val / max) * 160}" text-anchor="middle" font-size="11" font-weight="800" font-family="JetBrains Mono" fill="${col}">${val}</text>`;

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${p.o2 ? `포도당 1분자 · ${STAGES[p.step].name}까지` : `산소 없음 → ${p.ferm === 'lactic' ? '젖산 발효' : '알코올 발효'}`}</text>
      <rect x="20" y="40" width="404" height="262" rx="22" fill="#FEF9C3" fill-opacity="0.35" stroke="#CA8A04" stroke-opacity="0.4"/>
      <text x="34" y="60" font-size="10" fill="#A16207">세포질</text>
      ${box(34, 70, 150, 62, 0)}
      ${p.o2 ? `
        <rect x="196" y="52" width="218" height="242" rx="40" fill="#FCE7F3" fill-opacity="0.45" stroke="#BE185D" stroke-opacity="0.6" stroke-width="2"/>
        <text x="305" y="70" text-anchor="middle" font-size="10" fill="#9D174D">미토콘드리아</text>
        ${box(208, 78, 196, 62, 1)}
        ${box(208, 148, 196, 62, 2)}
        ${box(208, 218, 196, 62, 3)}
        <path d="M184 101 L208 108" stroke="#64748B" fill="none"/>`
        : `<rect x="34" y="150" width="170" height="80" rx="10" fill="#FEF3C7" stroke="#D97706"/>
           <text x="46" y="172" font-size="12" font-weight="800" fill="#92400E">${p.ferm === 'lactic' ? '젖산 발효' : '알코올 발효'}</text>
           <text x="46" y="192" font-size="10" fill="#334155">피루브산 2 + NADH 2 →</text>
           <text x="46" y="208" font-size="10" fill="#334155">${p.ferm === 'lactic' ? '젖산 2 + NAD⁺ 2' : '에탄올 2 + CO₂ 2 + NAD⁺ 2'}</text>
           <text x="230" y="200" font-size="11" fill="#BE185D">전자 전달계 멈춤 (O₂ 없음)</text>`}
      <text x="20" y="326" font-size="10.5" fill="currentColor" fill-opacity="0.75">${p.o2 ? STAGES[p.step].note : ''}</text>
      <text x="450" y="52" font-size="12" font-weight="800" fill="currentColor">지금까지 모인 양</text>
      ${bar(450, 'ATP', tt.atp, 32, '#047857')}
      ${bar(492, 'NADH', tt.nadh, 32, '#0284C7')}
      ${bar(534, 'FADH₂', tt.fadh, 32, '#4338CA')}
      ${bar(576, 'CO₂', tt.co2, 32, '#64748B')}
    `);
    return {
      cond: p.o2 ? `유산소 · ${p.step + 1}단계까지` : `무산소 · ${p.ferm === 'lactic' ? '젖산' : '알코올'} 발효`,
      svg,
      metrics: [
        { label: 'ATP', value: `${tt.atp} 분자`, color: 'teal' },
        { label: 'NADH (남은 것)', value: `${tt.nadh}`, color: 'indigo' },
        { label: 'FADH₂ (남은 것)', value: `${tt.fadh}`, color: 'rose' },
        { label: '나온 CO₂', value: `${tt.co2} 분자`, color: 'dark' },
      ],
    };
  },
};
