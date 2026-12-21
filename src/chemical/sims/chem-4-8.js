import { choice, slider, note, stageSvg, seeded } from '../../lab-kit/ui.js';

// 화학 Ⅳ-8. 농도·압력·온도와 평형 이동 (르샤틀리에 원리)
// 2NO₂(g, 적갈색) ⇌ N₂O₄(g, 무색)   ΔH = −57 kJ (정반응 발열)
const N_TOTAL = 0.004; // NO₂로 환산한 전체 몰수
const K298 = 170; // Kc (L/mol), 25 ℃
const DH = -57200; // J/mol
const R = 8.314;

function kc(tempC) {
  const T = tempC + 273.15;
  return K298 * Math.exp((-DH / R) * (1 / T - 1 / 298.15));
}

// x = N₂O₄ 몰수, NO₂ = n − 2x, Kc = (x/V) / ((n−2x)/V)² = xV / (n−2x)²
function equilibrium(tempC, volMl, nTotal = N_TOTAL) {
  const V = volMl / 1000;
  const K = kc(tempC);
  let lo = 0, hi = nTotal / 2;
  for (let i = 0; i < 80; i += 1) {
    const x = (lo + hi) / 2;
    const f = x * V - K * (nTotal - 2 * x) ** 2;
    if (f > 0) hi = x; else lo = x;
  }
  const x = (lo + hi) / 2;
  const no2 = nTotal - 2 * x;
  return { K, V, n2o4: x, no2, cNO2: no2 / V, cN2O4: x / V };
}

const BASE = { temp: 25, vol: 60 };

export default {
  id: 'chem-4-8',
  defaults: { temp: 25, vol: 60, stage: 'eq' },
  meta: {
    tags: ['NO₂ ⇌ N₂O₄ 주사기', '압력·온도 변화', '압축 직후 vs 평형 후'],
    subtitle: '적갈색 NO₂와 무색 N₂O₄ 주사기를 누르고 데우며 색 변화로 평형 이동 읽기',
    presets: [
      { label: '주사기 누르기 (압력 ↑)', values: { temp: 25, vol: 30, stage: 'eq' } },
      { label: '뜨거운 물에 담그기 (온도 ↑)', values: { temp: 60, vol: 60, stage: 'eq' } },
      { label: '얼음물에 담그기 (온도 ↓)', values: { temp: 0, vol: 60, stage: 'eq' } },
    ],
    summary: [
      '평형 상태에 있는 반응에 농도·압력·온도 변화를 주면, 그 변화를 줄이는 방향으로 반응이 진행되어 새로운 평형에 도달합니다(르샤틀리에 원리).',
      '압력을 높이면(부피 감소) 기체 분자 수가 줄어드는 방향으로 이동합니다. 2NO₂ ⇌ N₂O₄에서는 정반응 쪽(2몰 → 1몰)이라 적갈색이 압축 직후보다 옅어집니다.',
      '정반응이 발열 반응이므로 온도를 높이면 흡열 방향인 역반응 쪽으로 이동해 NO₂가 늘어 색이 진해지고, 온도를 낮추면 색이 옅어집니다. 온도를 바꿀 때만 평형 상수 K가 변합니다.',
    ],
    quizzes: [
      {
        q: '2NO₂ ⇌ N₂O₄ 평형 혼합물이 든 주사기를 눌러 부피를 줄였습니다. 새 평형에서 일어난 일로 옳은 것은?',
        options: ['역반응 쪽으로 이동해 NO₂ 몰수가 늘었다', '정반응 쪽으로 이동해 N₂O₄ 몰수가 늘었다', '평형 상수 K가 커졌다'],
        answer: 1,
        exp: '압력이 커지면 기체 몰수가 줄어드는 정반응 쪽으로 이동합니다. 온도가 그대로이므로 K는 변하지 않습니다.',
      },
      {
        q: '같은 주사기를 뜨거운 물에 담갔더니 색이 진해졌습니다. 이 반응의 정반응은?',
        options: ['발열 반응', '흡열 반응', '알 수 없다'],
        answer: 0,
        exp: '온도를 높이면 흡열 방향으로 이동합니다. NO₂가 늘었으니 역반응이 흡열, 정반응은 발열(ΔH < 0)입니다.',
      },
      {
        q: '주사기를 누른 직후 색이 잠깐 진해졌다가 다시 조금 옅어졌습니다. 처음에 진해진 이유는?',
        options: ['NO₂가 새로 생겨서', '부피가 줄어 NO₂의 농도가 순간적으로 커져서', '온도가 올라가서'],
        answer: 1,
        exp: '누르는 순간에는 몰수는 그대로인데 부피만 줄어 농도가 커집니다. 그 뒤 평형이 정반응 쪽으로 이동해 조금 옅어집니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="14" y="26" width="70" height="22" rx="3" stroke="#64748B" stroke-width="1.5"/><rect x="15" y="27" width="40" height="20" fill="#B45309" fill-opacity="0.55"/><rect x="55" y="24" width="4" height="26" fill="#334155"/><path d="M59 37h40" stroke="#334155" stroke-width="2"/><rect x="99" y="28" width="6" height="18" fill="#334155"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'vol', '1. 주사기 부피 (누르면 압력 ↑)', { min: 20, max: 100, step: 5, value: p.vol, unit: 'mL' })}
      ${choice(this.id, 'temp', '2. 주사기를 담근 물의 온도', [{ value: 0, label: '얼음물 0 ℃' }, { value: 25, label: '실온 25 ℃' }, { value: 60, label: '뜨거운 물 60 ℃' }], p.temp, 3)}
      ${choice(this.id, 'stage', '3. 보기', [{ value: 'instant', label: '변화 직후 (아직 그대로)' }, { value: 'eq', label: '새 평형 도달 후' }], p.stage, 2)}
      ${note('기준 상태는 25 ℃, 60 mL 평형입니다. "변화 직후"는 몰수는 기준 그대로 두고 부피만 바뀐 순간이고, "새 평형"은 반응이 이동한 뒤입니다.', 'teal')}
    `;
  },

  render(p) {
    const base = equilibrium(BASE.temp, BASE.vol);
    const eq = equilibrium(p.temp, p.vol);
    const show = p.stage === 'instant'
      ? { ...base, V: p.vol / 1000, cNO2: base.no2 / (p.vol / 1000), cN2O4: base.n2o4 / (p.vol / 1000), K: eq.K }
      : eq;
    const Q = show.cN2O4 / show.cNO2 ** 2;
    const dir = Math.abs(Q - eq.K) / eq.K < 0.01 ? '평형' : Q < eq.K ? '정반응 쪽으로 이동 (→ N₂O₄)' : '역반응 쪽으로 이동 (← NO₂)';
    // 색 진하기는 NO₂ 농도에 비례
    const shade = Math.min(0.92, show.cNO2 / 0.03);
    const len = 70 + (p.vol / 100) * 300;

    // 입자: NO₂(갈색 점) / N₂O₄(회색 쌍)
    const scaleN = 30 / N_TOTAL;
    const nNO2 = Math.round(show.no2 * scaleN);
    const nN2O4 = Math.round(show.n2o4 * scaleN);
    let parts = '';
    for (let i = 0; i < nNO2; i += 1) {
      parts += `<circle cx="${62 + seeded(i) * (len - 20)}" cy="${120 + seeded(i + 50) * 60}" r="5" fill="#B45309"/>`;
    }
    for (let i = 0; i < nN2O4; i += 1) {
      const x = 62 + seeded(i + 200) * (len - 24), y = 120 + seeded(i + 300) * 60;
      parts += `<circle cx="${x}" cy="${y}" r="4.2" fill="#CBD5E1" stroke="#64748B"/><circle cx="${x + 7}" cy="${y}" r="4.2" fill="#CBD5E1" stroke="#64748B"/>`;
    }
    const bath = p.temp === 0 ? '#BFDBFE' : p.temp === 60 ? '#FECACA' : 'none';
    const svg = stageSvg(`
      <text x="20" y="30" font-size="13" font-weight="800" fill="currentColor">2NO₂(g, 적갈색) ⇌ N₂O₄(g, 무색)   ΔH = −57 kJ</text>
      ${bath !== 'none' ? `<rect x="30" y="86" width="440" height="128" rx="14" fill="${bath}" fill-opacity="0.6"/><text x="40" y="206" font-size="11" fill="currentColor" fill-opacity="0.7">${p.temp === 0 ? '얼음물' : '뜨거운 물'}</text>` : ''}
      <rect x="50" y="110" width="${len}" height="80" rx="8" fill="#B45309" fill-opacity="${shade}" stroke="#475569" stroke-width="2"/>
      ${parts}
      <rect x="${50 + len}" y="104" width="10" height="92" fill="#334155"/>
      <rect x="${60 + len}" y="146" width="${430 - len}" height="8" fill="#334155"/>
      <rect x="${490}" y="120" width="12" height="60" rx="3" fill="#334155"/>
      <text x="${50 + len / 2}" y="232" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="currentColor">${p.vol} mL</text>
      <rect x="520" y="70" width="104" height="150" rx="10" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="572" y="92" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity="0.75">색 진하기</text>
      <rect x="547" y="102" width="50" height="50" rx="8" fill="#B45309" fill-opacity="${shade}" stroke="#475569"/>
      <text x="572" y="172" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">[NO₂]</text>
      <text x="572" y="190" text-anchor="middle" font-size="12" font-family="JetBrains Mono" font-weight="700" fill="#B45309">${(show.cNO2 * 1000).toFixed(1)} mM</text>
      <text x="20" y="276" font-size="12" font-weight="700" fill="currentColor">${p.stage === 'instant' ? '변화 직후: Q = ' + Q.toFixed(0) + ', K = ' + eq.K.toFixed(0) + ' → ' + dir : '새 평형: Q = K = ' + eq.K.toFixed(0)}</text>
      <text x="20" y="300" font-size="11" fill="currentColor" fill-opacity="0.75">● NO₂ ${nNO2}개   ●● N₂O₄ ${nN2O4}개 (그림 속 입자 수, 기준 몰수 비례)</text>
    `);
    return {
      cond: `${p.temp} ℃ · ${p.vol} mL · ${p.stage === 'instant' ? '변화 직후' : '새 평형'}`,
      svg,
      metrics: [
        { label: '[NO₂] (적갈색)', value: `${(show.cNO2 * 1000).toFixed(1)} mM`, color: 'rose' },
        { label: '[N₂O₄] (무색)', value: `${(show.cN2O4 * 1000).toFixed(1)} mM`, color: 'indigo' },
        { label: `평형 상수 Kc (${p.temp} ℃)`, value: eq.K.toFixed(0), color: 'teal' },
        { label: '반응 진행 방향', value: p.stage === 'instant' ? dir : '새 평형 도달', small: true },
      ],
    };
  },
};
