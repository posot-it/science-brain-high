import { choice, slider, note, stageSvg, seeded } from '../../lab-kit/ui.js';

// 화반세 Ⅱ-5. 철의 부식 조건과 음극화 보호
const ENV = {
  dry: { name: '마른 공기 (염화 칼슘)', rate: 0, why: '물이 없어 철이 거의 녹슬지 않습니다.' },
  boiled: { name: '끓인 물 + 기름막 (산소 없음)', rate: 0.05, why: '산소가 거의 없어 녹이 매우 느립니다.' },
  wet: { name: '물과 공기 모두 있음', rate: 1, why: '물과 산소가 함께 있어 철이 녹습니다.' },
  salt: { name: '소금물 + 공기', rate: 1.8, why: '전해질(NaCl)이 있으면 이온이 잘 움직여 부식이 더 빨라집니다.' },
};
const PROTECT = {
  none: { name: '보호 없음', coat: null, factor: 1, sac: null, why: '철 표면이 그대로 드러나 있습니다.' },
  zn: { name: '아연 도금 (흠집 남)', coat: '#94A3B8', factor: 0, sac: 'Zn', why: '흠집이 나도 철보다 반응성이 큰 Zn이 먼저 산화되어 철을 지킵니다 (희생 양극).' },
  sn: { name: '주석 도금 (흠집 남)', coat: '#E5E7EB', factor: 1.6, sac: null, why: 'Sn은 철보다 반응성이 작아 흠집이 나면 오히려 철이 먼저 산화되어 더 빨리 녹습니다.' },
  mg: { name: '마그네슘 막대 연결', coat: null, factor: 0, sac: 'Mg', why: 'Mg이 철 대신 산화되므로 철은 보호됩니다. 배·송유관에 쓰는 음극화 보호입니다.' },
};

export default {
  id: 'rxn-2-5',
  defaults: { env: 'wet', prot: 'none', days: 10 },
  meta: {
    tags: ['물 + 산소 = 부식', '희생 양극 (Zn, Mg)', '주석 도금 흠집'],
    subtitle: '철이 녹스는 조건과 아연·주석 도금에 흠집이 났을 때의 차이 비교',
    presets: [
      { label: '못 3개 실험 (물·공기)', values: { env: 'wet', prot: 'none', days: 14 } },
      { label: '함석 vs 양철 흠집', values: { env: 'salt', prot: 'sn', days: 14 } },
      { label: 'Mg 막대 연결 (음극화 보호)', values: { env: 'salt', prot: 'mg', days: 14 } },
    ],
    summary: [
      '철의 부식은 산화·환원 반응입니다. 철이 Fe → Fe²⁺ + 2e⁻로 산화되고, 그 전자를 산소와 물이 받아 O₂ + 2H₂O + 4e⁻ → 4OH⁻로 환원되며, 결국 붉은 녹(Fe₂O₃·xH₂O)이 생깁니다. 물과 산소가 모두 있어야 합니다.',
      '아연 도금 철(함석)은 흠집이 나도 철보다 반응성이 큰 아연이 먼저 산화되어 철을 보호합니다. 이처럼 더 쉽게 산화되는 금속을 연결해 철을 지키는 방법을 음극화 보호(희생 양극법)라고 합니다.',
      '주석 도금 철(양철)은 흠집이 없을 때는 잘 보호되지만, 흠집이 나면 반응성이 작은 주석 대신 철이 산화되어 오히려 더 빨리 부식됩니다.',
    ],
    quizzes: [
      {
        q: '철이 녹스는 데 반드시 필요한 두 가지는?',
        options: ['물과 산소', '소금과 산소', '물과 이산화 탄소'],
        answer: 0,
        exp: '철이 내놓은 전자를 물과 산소가 함께 받아야 반응이 계속되므로 둘 다 필요합니다.',
      },
      {
        q: '아연 도금 철판에 흠집이 났을 때 먼저 산화되는 금속은?',
        options: ['철', '아연', '둘 다 산화되지 않음'],
        answer: 1,
        exp: '아연이 철보다 반응성이 커서 아연이 대신 산화되므로 철은 보호됩니다.',
      },
      {
        q: '바닷물 속 강철 선체에 마그네슘 덩어리를 붙여 두는 이유는?',
        options: ['배를 무겁게 하려고', 'Mg이 철 대신 산화되도록 해서', 'Mg이 산소를 흡수해서'],
        answer: 1,
        exp: 'Mg이 희생 양극이 되어 먼저 산화되므로 철 선체의 부식을 막습니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="14" y="30" width="92" height="16" rx="2" fill="#78716C"/><rect x="14" y="26" width="92" height="5" fill="#94A3B8"/><rect x="54" y="26" width="10" height="5" fill="#fff"/><circle cx="59" cy="38" r="5" fill="#B45309"/><circle cx="40" cy="38" r="3" fill="#B45309" fill-opacity="0.6"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'env', '1. 환경', Object.entries(ENV).map(([k, e]) => ({ value: k, label: e.name })), p.env, 2)}
      ${choice(this.id, 'prot', '2. 철판 보호 방법', Object.entries(PROTECT).map(([k, e]) => ({ value: k, label: e.name })), p.prot, 2)}
      ${slider(this.id, 'days', '3. 경과 일수', { min: 0, max: 30, step: 1, value: p.days, unit: '일' })}
      ${note(`${ENV[p.env].why} ${PROTECT[p.prot].why}`, 'teal')}
    `;
  },

  render(p) {
    const E = ENV[p.env], P = PROTECT[p.prot];
    const rate = E.rate * P.factor;
    const rust = Math.min(1, (rate * p.days) / 30);
    const sacLoss = P.sac ? Math.min(1, (E.rate * p.days) / 40) : 0;
    // 녹 점: 흠집 주변 + 노출된 철 표면
    let spots = '';
    const nSpots = Math.round(rust * 40);
    for (let i = 0; i < nSpots; i += 1) {
      const nearScratch = P.coat ? true : seeded(i) < 0.3;
      const x = nearScratch ? 320 + (seeded(i + 1) - 0.5) * (P.coat ? 60 + rust * 80 : 400) : 110 + seeded(i + 2) * 420;
      spots += `<circle cx="${x}" cy="${168 + (seeded(i + 3) - 0.5) * 40}" r="${3 + seeded(i + 4) * 7 * rust}" fill="#B45309" fill-opacity="${0.45 + 0.4 * seeded(i + 5)}"/>`;
    }
    const water = p.env !== 'dry';
    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">${E.name} · ${P.name} · ${p.days}일 뒤</text>
      ${water ? `<rect x="60" y="110" width="520" height="140" rx="12" fill="${p.env === 'salt' ? '#BAE6FD' : '#E0F2FE'}" fill-opacity="0.6"/>` : ''}
      ${p.env === 'boiled' ? '<rect x="60" y="104" width="520" height="10" fill="#FDE68A" fill-opacity="0.8"/><text x="590" y="112" font-size="10" fill="#B45309">기름막</text>' : ''}
      <rect x="100" y="150" width="440" height="36" rx="4" fill="#78716C"/>
      ${P.coat ? `<rect x="100" y="142" width="440" height="8" fill="${P.coat}"/><rect x="100" y="186" width="440" height="8" fill="${P.coat}"/><rect x="306" y="140" width="28" height="12" fill="${water ? '#E0F2FE' : '#fff'}"/><text x="320" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#BE185D">흠집</text>` : ''}
      ${spots}
      ${p.prot === 'mg' ? `<line x1="540" y1="168" x2="580" y2="168" stroke="#334155" stroke-width="3"/><rect x="580" y="${140 + sacLoss * 20}" width="30" height="${56 - sacLoss * 40}" rx="4" fill="#CBD5E1" stroke="#64748B"/><text x="595" y="226" text-anchor="middle" font-size="11" fill="currentColor">Mg</text>` : ''}
      ${P.sac && p.days ? `<text x="320" y="230" text-anchor="middle" font-size="12" font-weight="700" fill="#0F766E">${P.sac} → ${P.sac}²⁺ + 2e⁻ (철 대신 산화) · ${P.sac} 소모 ${(sacLoss * 100).toFixed(0)}%</text>` : ''}
      <text x="20" y="290" font-size="11" fill="currentColor">산화 (철): Fe → Fe²⁺ + 2e⁻</text>
      <text x="20" y="310" font-size="11" fill="currentColor">환원 (물·산소): O₂ + 2H₂O + 4e⁻ → 4OH⁻</text>
      <text x="20" y="330" font-size="11" fill="currentColor" fill-opacity="0.75">반응성: Mg > Zn > Fe > Sn</text>
      <rect x="430" y="278" width="190" height="16" rx="8" fill="currentColor" fill-opacity="0.1"/>
      <rect x="430" y="278" width="${190 * rust}" height="16" rx="8" fill="#B45309"/>
      <text x="430" y="312" font-size="11" font-weight="700" fill="#B45309">철 부식 정도 ${(rust * 100).toFixed(0)}%</text>
    `);
    return {
      cond: `${p.days}일 경과`,
      svg,
      metrics: [
        { label: '철 부식 정도', value: `${(rust * 100).toFixed(0)} %`, color: 'rose' },
        { label: '상대 부식 속도', value: `${rate.toFixed(2)} 배`, color: 'indigo' },
        { label: '먼저 산화되는 금속', value: P.sac || (rate > 0 ? 'Fe (철)' : '거의 없음'), color: 'teal', small: true },
        { label: '보호 원리', value: P.sac ? '희생 양극 (음극화 보호)' : P.coat ? '흠집 → 보호 실패' : '없음', small: true },
      ],
    };
  },
};
