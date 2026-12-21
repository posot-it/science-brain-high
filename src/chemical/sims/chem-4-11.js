import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 화학 Ⅳ-11. 몰농도(M)와 표준 용액 제조
const SOLUTES = {
  NaCl: { name: '염화 나트륨 NaCl', mw: 58.5, color: '#E2E8F0', liq: '#E0F2FE' },
  NaOH: { name: '수산화 나트륨 NaOH', mw: 40.0, color: '#F8FAFC', liq: '#E0F2FE' },
  CuSO4: { name: '황산 구리(Ⅱ) 오수화물 CuSO₄·5H₂O', mw: 249.7, color: '#38BDF8', liq: '#7DD3FC' },
};
const STEPS = ['① 전자저울로 용질 계량', '② 비커에서 적은 양의 물에 녹이기', '③ 부피 플라스크로 옮기고 헹군 물도 넣기', '④ 표선까지 물 채우고 흔들어 섞기'];
const MARK = { exact: 0, over: 0.04, under: -0.04 }; // 표선 실수: 부피 비율 오차

export default {
  id: 'chem-4-11',
  defaults: { solute: 'CuSO4', target: 0.1, flask: 250, step: 4, mark: 'exact', dilute: 0 },
  meta: {
    tags: ['필요한 질량 계산', '부피 플라스크 표선', '희석 몰수 보존'],
    subtitle: '전자저울 계량부터 부피 플라스크 표선 맞추기, 희석까지 단계별 실습',
    presets: [
      { label: '0.1 M CuSO₄ 250 mL 만들기', values: { solute: 'CuSO4', target: 0.1, flask: 250, step: 4, mark: 'exact', dilute: 0 } },
      { label: '표선을 넘겨 버린 실수', values: { step: 4, mark: 'over' } },
      { label: '만든 용액 10 mL를 100 mL로 희석', values: { step: 4, mark: 'exact', dilute: 100 } },
    ],
    summary: [
      '몰농도(M)는 용액 1 L에 녹아 있는 용질의 몰수(mol/L)입니다. 필요한 용질의 질량 = 몰농도 × 용액 부피(L) × 화학식량입니다.',
      '표준 용액은 계량한 용질을 비커에서 먼저 녹인 뒤 부피 플라스크에 옮기고, 비커를 헹군 물까지 넣은 다음 표선까지 물을 채워 만듭니다. 표선을 넘기면 농도가 작아집니다.',
      '용액을 묽혀도 용질의 몰수는 변하지 않으므로 M₁V₁ = M₂V₂가 성립합니다.',
    ],
    quizzes: [
      {
        q: '0.1 M NaOH(화학식량 40) 수용액 500 mL를 만들 때 필요한 NaOH의 질량은?',
        options: ['2.0 g', '4.0 g', '20 g'],
        answer: 0,
        exp: '0.1 mol/L × 0.5 L = 0.05 mol, 0.05 mol × 40 g/mol = 2.0 g입니다.',
      },
      {
        q: '부피 플라스크에 물을 넣다가 표선을 넘겼습니다. 만들어진 용액의 농도는?',
        options: ['목표보다 크다', '목표보다 작다', '목표와 같다'],
        answer: 1,
        exp: '용질 몰수는 그대로인데 용액 부피가 더 커졌으므로 몰농도가 작아집니다. 물을 따라 내도 되돌릴 수 없어 처음부터 다시 만들어야 합니다.',
      },
      {
        q: '1.0 M 용액 10 mL에 물을 넣어 100 mL로 만들면 몰농도는?',
        options: ['0.01 M', '0.1 M', '10 M'],
        answer: 1,
        exp: 'M₁V₁ = M₂V₂ → 1.0 × 10 = M₂ × 100, M₂ = 0.1 M입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M54 8h12v20l16 26a6 6 0 0 1-5 9H43a6 6 0 0 1-5-9l16-26z" stroke="#334155" stroke-width="1.5"/><path d="M44 44h32l5 9a4 4 0 0 1-4 6H43a4 4 0 0 1-4-6z" fill="#38BDF8" fill-opacity="0.5"/><path d="M54 16h12" stroke="#BE185D" stroke-width="1.5"/></svg>`,
  },

  controls(p) {
    const s = SOLUTES[p.solute];
    const mass = p.target * (p.flask / 1000) * s.mw;
    return `
      ${choice(this.id, 'solute', '1. 용질', [{ value: 'NaCl', label: 'NaCl' }, { value: 'NaOH', label: 'NaOH' }, { value: 'CuSO4', label: 'CuSO₄·5H₂O' }], p.solute, 3)}
      ${slider(this.id, 'target', '2. 목표 몰농도', { min: 0.05, max: 1, step: 0.05, value: p.target, unit: 'M', fmt: (v) => v.toFixed(2) })}
      ${choice(this.id, 'flask', '3. 부피 플라스크', [{ value: 100, label: '100 mL' }, { value: 250, label: '250 mL' }, { value: 500, label: '500 mL' }], p.flask, 3)}
      ${slider(this.id, 'step', '4. 실습 단계', { min: 1, max: 4, step: 1, value: p.step, fmt: (v) => STEPS[v - 1] })}
      ${choice(this.id, 'mark', '5. 표선 맞추기', [{ value: 'under', label: '표선 미달' }, { value: 'exact', label: '정확히 표선' }, { value: 'over', label: '표선 넘김' }], p.mark, 3)}
      ${choice(this.id, 'dilute', '6. (선택) 만든 용액 10 mL를 희석', [{ value: 0, label: '희석 안 함' }, { value: 50, label: '50 mL로' }, { value: 100, label: '100 mL로' }], p.dilute, 3)}
      ${note(`계산: ${p.target.toFixed(2)} mol/L × ${(p.flask / 1000).toFixed(3)} L × ${s.mw} g/mol = <strong>${mass.toFixed(2)} g</strong>`, 'teal')}
    `;
  },

  render(p) {
    const s = SOLUTES[p.solute];
    const mol = p.target * (p.flask / 1000);
    const mass = mol * s.mw;
    const actualV = p.flask * (1 + (p.step === 4 ? MARK[p.mark] : 0));
    const actualM = p.step === 4 ? mol / (actualV / 1000) : null;
    const err = actualM ? ((actualM - p.target) / p.target) * 100 : 0;
    const diluted = p.dilute && actualM ? (actualM * 10) / p.dilute : null;
    const st = p.step;

    const balance = `
      <rect x="30" y="230" width="130" height="50" rx="8" fill="#334155"/>
      <rect x="50" y="244" width="90" height="22" rx="3" fill="#0F172A"/>
      <text x="95" y="260" text-anchor="middle" font-size="13" font-family="JetBrains Mono" fill="#34D399">${st >= 1 ? mass.toFixed(2) : '0.00'} g</text>
      <rect x="45" y="216" width="100" height="10" rx="3" fill="#94A3B8"/>
      ${st === 1 ? `<path d="M70 216 q25 -24 50 0z" fill="${s.color}" stroke="#64748B"/>` : ''}
      <text x="95" y="300" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity="0.7">전자저울</text>`;
    const beaker = `
      <path d="M200 160 v110 a8 8 0 0 0 8 8 h84 a8 8 0 0 0 8 -8 v-110" fill="none" stroke="#475569" stroke-width="2"/>
      ${st === 2 ? `<rect x="201" y="220" width="98" height="57" fill="${s.liq}" fill-opacity="0.8"/><text x="250" y="252" text-anchor="middle" font-size="11" fill="#0F172A">녹이는 중</text>` : ''}
      <text x="250" y="300" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity="0.7">비커</text>`;
    const neckTop = 60, markY = 92;
    const flaskPath = `M440 ${neckTop} h24 v80 l52 70 a12 12 0 0 1 -10 18 h-108 a12 12 0 0 1 -10 -18 l52 -70 z`;
    // 표선 오차를 눈에 보이게 키워서(×400) 액면 높이를 정합니다.
    const level = st < 3 ? null : st === 3 ? 185 : markY - MARK[p.mark] * 400;
    const flask = `
      <clipPath id="flaskClip"><path d="${flaskPath}"/></clipPath>
      ${level !== null ? `<rect x="380" y="${level}" width="150" height="${300 - level}" fill="${s.liq}" fill-opacity="0.85" clip-path="url(#flaskClip)"/>` : ''}
      <path d="${flaskPath}" fill="none" stroke="#475569" stroke-width="2.2"/>
      <line x1="434" y1="${markY}" x2="470" y2="${markY}" stroke="#BE185D" stroke-width="2"/>
      <text x="478" y="${markY + 4}" font-size="11" font-weight="700" fill="#BE185D">표선</text>
      <text x="452" y="300" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity="0.7">${p.flask} mL 부피 플라스크</text>`;

    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">${s.name} · 목표 ${p.target.toFixed(2)} M, ${p.flask} mL</text>
      <text x="20" y="48" font-size="12" font-weight="700" fill="#0F766E">${STEPS[st - 1]}</text>
      ${balance}${beaker}${flask}
      <path d="M165 255 h25" stroke="#94A3B8" stroke-width="2" marker-end="url(#ar)"/>
      <path d="M310 230 h50" stroke="#94A3B8" stroke-width="2" marker-end="url(#ar)"/>
      <defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#94A3B8"/></marker></defs>
      ${diluted ? `<rect x="540" y="150" width="70" height="120" rx="8" fill="${s.liq}" fill-opacity="0.35" stroke="#475569"/><text x="575" y="200" text-anchor="middle" font-size="11" fill="currentColor">10 mL →</text><text x="575" y="216" text-anchor="middle" font-size="11" fill="currentColor">${p.dilute} mL</text><text x="575" y="290" text-anchor="middle" font-size="11" font-family="JetBrains Mono" fill="#4338CA">${diluted.toFixed(3)} M</text>` : ''}
    `);

    return {
      cond: `${p.target.toFixed(2)} M × ${p.flask} mL`,
      svg,
      metrics: [
        { label: '필요한 용질 질량', value: `${mass.toFixed(2)} g`, color: 'teal' },
        { label: '용질 몰수', value: `${mol.toFixed(4)} mol`, color: 'indigo' },
        { label: '만들어진 몰농도', value: actualM ? `${actualM.toFixed(3)} M (${err >= 0 ? '+' : ''}${err.toFixed(1)}%)` : '제조 중', color: 'rose', small: true },
        { label: '희석 후 농도 (M₁V₁ = M₂V₂)', value: diluted ? `${diluted.toFixed(3)} M` : '희석 안 함', small: !diluted },
      ],
    };
  },
};
