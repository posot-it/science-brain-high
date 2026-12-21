import { choice, slider, note, stageSvg, seeded } from '../../lab-kit/ui.js';

// 화반세 Ⅱ-4. 수용액의 전기 분해
// (−)극: 이온화 경향이 작은 금속 이온(Cu²⁺)은 환원되고, 큰 금속 이온(Na⁺)이면 물이 대신 환원
// (+)극: Cl⁻은 산화되어 Cl₂, SO₄²⁻·NO₃⁻ 같은 다원자 이온이면 물이 대신 산화
const F = 96500;
const SOLS = {
  CuSO4: {
    name: 'CuSO₄(aq)', liq: '#7DD3FC', neg: { what: 'Cu 석출', eq: 'Cu²⁺ + 2e⁻ → Cu', perE: 0.5, metal: true, mm: 63.5 },
    pos: { what: 'O₂ 발생', eq: '2H₂O → O₂ + 4H⁺ + 4e⁻', perE: 0.25, ion: 'H⁺' }, negIon: null, posIon: 'H+',
    why: 'Cu²⁺은 물보다 쉽게 환원되고, SO₄²⁻은 산화되지 않아 물이 산화됩니다. 용액은 점점 산성이 되고 푸른색이 옅어집니다.',
  },
  NaCl: {
    name: 'NaCl(aq) (진한 용액)', liq: '#F1F5F9', neg: { what: 'H₂ 발생', eq: '2H₂O + 2e⁻ → H₂ + 2OH⁻', perE: 0.5 },
    pos: { what: 'Cl₂ 발생', eq: '2Cl⁻ → Cl₂ + 2e⁻', perE: 0.5 }, negIon: 'OH-', posIon: null,
    why: 'Na⁺은 물보다 환원되기 어려워 물이 환원되어 H₂와 OH⁻이 생깁니다. 그래서 (−)극 주변이 염기성이 되어 페놀프탈레인이 붉게 변합니다.',
  },
  Na2SO4: {
    name: 'Na₂SO₄(aq)', liq: '#F1F5F9', neg: { what: 'H₂ 발생', eq: '2H₂O + 2e⁻ → H₂ + 2OH⁻', perE: 0.5 },
    pos: { what: 'O₂ 발생', eq: '2H₂O → O₂ + 4H⁺ + 4e⁻', perE: 0.25 }, negIon: 'OH-', posIon: 'H+',
    why: 'Na⁺도 SO₄²⁻도 반응하지 않고 물만 전기 분해됩니다. (−)극 주변은 염기성, (+)극 주변은 산성이 됩니다.',
  },
  CuCl2: {
    name: 'CuCl₂(aq)', liq: '#5EEAD4', neg: { what: 'Cu 석출', eq: 'Cu²⁺ + 2e⁻ → Cu', perE: 0.5, metal: true, mm: 63.5 },
    pos: { what: 'Cl₂ 발생', eq: '2Cl⁻ → Cl₂ + 2e⁻', perE: 0.5 }, negIon: null, posIon: null,
    why: '용질 이온이 모두 반응합니다. (−)극에 붉은 구리가 붙고 (+)극에서 황록색 Cl₂ 기체가 나옵니다.',
  },
};
const INDICATORS = {
  pp: { name: '페놀프탈레인', base: '#EC4899', acid: null },
  btb: { name: 'BTB', base: '#2563EB', acid: '#FACC15', neutral: '#22C55E' },
};

export default {
  id: 'rxn-2-4',
  defaults: { sol: 'NaCl', ind: 'pp', charge: 965 },
  meta: {
    tags: ['물 vs 용질 이온 경쟁', '전극 주변 지시약 색', '석출 질량 계산'],
    subtitle: '수용액 속 이온과 물 중 어느 쪽이 먼저 산화·환원되는지 전극별로 예측',
    presets: [
      { label: 'NaCl(aq) + 페놀프탈레인', values: { sol: 'NaCl', ind: 'pp' } },
      { label: 'CuSO₄(aq): 구리 석출', values: { sol: 'CuSO4', ind: 'btb' } },
      { label: 'Na₂SO₄(aq) + BTB', values: { sol: 'Na2SO4', ind: 'btb' } },
    ],
    summary: [
      '수용액을 전기 분해하면 각 전극에서 용질 이온과 물 분자가 경쟁합니다. (−)극에서는 Cu²⁺, Ag⁺처럼 이온화 경향이 작은 금속 이온은 환원되지만 K⁺, Na⁺처럼 큰 금속 이온 대신 물이 환원되어 H₂와 OH⁻이 생깁니다.',
      '(+)극에서는 Cl⁻ 같은 할로젠화 이온은 산화되어 할로젠이 되지만, SO₄²⁻, NO₃⁻ 같은 다원자 이온 대신 물이 산화되어 O₂와 H⁺이 생깁니다.',
      '전극에서 생기는 물질의 양은 흘려 준 전하량에 비례합니다. 전자 1 mol(96500 C)이 흐르면 Cu는 0.5 mol, H₂는 0.5 mol, O₂는 0.25 mol 생깁니다.',
    ],
    quizzes: [
      {
        q: 'NaCl 수용액을 전기 분해할 때 (−)극에서 생기는 물질은?',
        options: ['Na', 'H₂', 'Cl₂'],
        answer: 1,
        exp: 'Na⁺은 물보다 환원되기 어려워 물이 환원되어 H₂ 기체와 OH⁻이 생깁니다.',
      },
      {
        q: 'CuSO₄ 수용액을 전기 분해하면 용액의 pH는?',
        options: ['커진다', '작아진다', '변하지 않는다'],
        answer: 1,
        exp: '(+)극에서 물이 산화되어 H⁺이 생기므로 용액이 점점 산성이 되어 pH가 작아집니다.',
      },
      {
        q: '0.02 mol의 전자가 흘렀을 때 CuSO₄ 수용액의 (−)극에 석출되는 구리의 질량은? (Cu = 63.5)',
        options: ['0.635 g', '1.27 g', '2.54 g'],
        answer: 0,
        exp: 'Cu²⁺ + 2e⁻ → Cu이므로 Cu는 0.01 mol, 0.01 × 63.5 = 0.635 g입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M24 22v36a4 4 0 0 0 4 4h64a4 4 0 0 0 4-4V22" stroke="#64748B" stroke-width="1.5"/><rect x="25" y="32" width="70" height="29" fill="#F1F5F9"/><rect x="38" y="16" width="6" height="40" fill="#334155"/><rect x="76" y="16" width="6" height="40" fill="#334155"/><ellipse cx="41" cy="50" rx="10" ry="8" fill="#EC4899" fill-opacity="0.5"/><circle cx="79" cy="40" r="2" fill="#A3E635"/><circle cx="82" cy="34" r="2" fill="#A3E635"/></svg>`,
  },
  animated: true,

  controls(p) {
    const S = SOLS[p.sol];
    return `
      ${choice(this.id, 'sol', '1. 전기 분해할 수용액', Object.entries(SOLS).map(([k, s]) => ({ value: k, label: s.name })), p.sol, 2)}
      ${choice(this.id, 'ind', '2. 지시약', [{ value: 'pp', label: '페놀프탈레인' }, { value: 'btb', label: 'BTB' }], p.ind, 2)}
      ${slider(this.id, 'charge', '3. 흘려 준 전하량', { min: 0, max: 3860, step: 193, value: p.charge, unit: 'C' })}
      ${note(S.why, 'teal')}
    `;
  },

  render(p, t = 0) {
    const S = SOLS[p.sol];
    const I = INDICATORS[p.ind];
    const eMol = p.charge / F;
    const on = p.charge > 0;
    const negAmt = eMol * S.neg.perE, posAmt = eMol * S.pos.perE;
    const strength = Math.min(1, p.charge / 1930);
    const colorAt = (ion) => {
      if (!on) return null;
      if (ion === 'OH-') return I.base;
      if (ion === 'H+') return I.acid;
      return null;
    };
    const negColor = colorAt(S.negIon), posColor = colorAt(S.posIon);
    const bg = p.ind === 'btb' ? INDICATORS.btb.neutral : null;
    let bubbles = '';
    if (on) {
      for (let k = 0; k < 8; k += 1) {
        const ph = (t * 0.7 + k / 8) % 1;
        if (!S.neg.metal) bubbles += `<circle cx="${200 + seeded(k) * 16}" cy="${280 - ph * 140}" r="${2 + (k % 2)}" fill="#fff" stroke="#0369A1" stroke-width="0.8"/>`;
        bubbles += `<circle cx="${432 + seeded(k + 3) * 16}" cy="${280 - ph * 140}" r="${2 + (k % 2)}" fill="${S.pos.what.startsWith('Cl') ? '#D9F99D' : '#fff'}" stroke="${S.pos.what.startsWith('Cl') ? '#65A30D' : '#BE185D'}" stroke-width="0.8"/>`;
      }
    }
    const svg = stageSvg(`
      <rect x="260" y="20" width="120" height="36" rx="8" fill="#0F172A"/>
      <text x="320" y="43" text-anchor="middle" font-size="12" font-weight="700" fill="#F8FAFC">직류 전원</text>
      <polyline points="260,38 208,38 208,110" fill="none" stroke="#334155" stroke-width="2.5"/>
      <polyline points="380,38 440,38 440,110" fill="none" stroke="#334155" stroke-width="2.5"/>
      <path d="M120 110 V290 a14 14 0 0 0 14 14 H506 a14 14 0 0 0 14 -14 V110" fill="${S.liq}" fill-opacity="${p.sol === 'CuSO4' ? 0.75 - strength * 0.45 : 0.6}" stroke="#475569" stroke-width="2.2"/>
      ${bg ? `<rect x="122" y="140" width="396" height="162" fill="${bg}" fill-opacity="0.18"/>` : ''}
      ${negColor ? `<ellipse cx="208" cy="230" rx="${40 + strength * 30}" ry="${50 + strength * 20}" fill="${negColor}" fill-opacity="${0.25 + strength * 0.4}"/>` : ''}
      ${posColor ? `<ellipse cx="440" cy="230" rx="${40 + strength * 30}" ry="${50 + strength * 20}" fill="${posColor}" fill-opacity="${0.25 + strength * 0.4}"/>` : ''}
      <rect x="200" y="110" width="16" height="170" fill="#334155"/>
      <rect x="432" y="110" width="16" height="170" fill="#334155"/>
      ${S.neg.metal && on ? `<rect x="196" y="${170}" width="24" height="110" rx="3" fill="#C2410C" fill-opacity="${0.4 + strength * 0.6}"/>` : ''}
      ${bubbles}
      <text x="208" y="102" text-anchor="middle" font-size="12" font-weight="800" fill="#0369A1">(−)극</text>
      <text x="440" y="102" text-anchor="middle" font-size="12" font-weight="800" fill="#BE185D">(+)극</text>
      <text x="40" y="330" font-size="11" fill="#0369A1" font-weight="700">(−)극: ${S.neg.eq}</text>
      <text x="350" y="330" font-size="11" fill="#BE185D" font-weight="700">(+)극: ${S.pos.eq}</text>
      <text x="20" y="80" font-size="12" font-weight="800" fill="currentColor">${S.name} · ${I.name}</text>
    `);
    return {
      cond: `${p.charge} C = 전자 ${eMol.toFixed(3)} mol`,
      svg,
      metrics: [
        { label: '(−)극 생성물', value: S.neg.what, color: 'indigo', small: true },
        { label: '(−)극 생성량', value: S.neg.metal ? `${(negAmt * S.neg.mm).toFixed(3)} g` : `${(negAmt * 24000).toFixed(0)} mL`, color: 'teal' },
        { label: '(+)극 생성물', value: S.pos.what, color: 'rose', small: true },
        { label: '(+)극 생성량 (25 ℃)', value: `${(posAmt * 24000).toFixed(0)} mL` },
      ],
    };
  },
};
