import { choice, note, stageSvg } from '../../lab-kit/ui.js';

// 물리 Ⅲ-4. 수소 원자의 에너지 준위와 선 스펙트럼
const En = (n) => -13.6 / (n * n);
const SERIES = { 1: '라이먼 계열 (자외선)', 2: '발머 계열 (가시광선)', 3: '파셴 계열 (적외선)' };

function waveColor(nm) {
  if (nm < 380) return '#7C3AED';
  if (nm < 450) return '#6D28D9';
  if (nm < 495) return '#2563EB';
  if (nm < 570) return '#16A34A';
  if (nm < 590) return '#CA8A04';
  if (nm < 620) return '#EA580C';
  if (nm <= 750) return '#DC2626';
  return '#7F1D1D';
}

function calc(p) {
  const hi = Math.max(p.n1, p.n2), lo = Math.min(p.n1, p.n2);
  const dE = En(hi) - En(lo);
  const nm = hi === lo ? null : 1240 / dE;
  return { hi, lo, dE, nm };
}

export default {
  id: 'phys-3-13',
  defaults: { n1: 3, n2: 2, mode: 'emit' },
  meta: {
    tags: ['에너지 준위', '선 스펙트럼', '발머 계열'],
    subtitle: '전자가 에너지 준위 사이를 옮겨 갈 때 내보내거나 흡수하는 빛의 파장',
    presets: [
      { label: '발머 Hα (3 → 2, 빨강)', values: { n1: 3, n2: 2, mode: 'emit' } },
      { label: '라이먼 (2 → 1, 자외선)', values: { n1: 2, n2: 1, mode: 'emit' } },
      { label: '흡수 (2 → 4)', values: { n1: 2, n2: 4, mode: 'absorb' } },
    ],
    summary: [
      '보어 모형에서 수소 원자의 전자는 특정한 에너지 준위만 가질 수 있습니다. Eₙ = −13.6 / n² eV (n = 1, 2, 3 …)',
      '전자가 높은 준위에서 낮은 준위로 옮겨 가면 두 준위의 에너지 차이만큼의 광자를 방출하고(E = hf = hc/λ), 반대로 그만큼의 광자를 흡수하면 높은 준위로 올라갑니다.',
      '에너지 준위가 띄엄띄엄하므로 수소의 스펙트럼은 특정 파장에서만 밝은 선이 나타나는 선 스펙트럼이며, n = 2로 떨어질 때의 발머 계열 일부가 가시광선입니다.',
    ],
    quizzes: [
      {
        q: '전자가 n = 3에서 n = 2로 옮겨 갈 때 방출하는 광자의 에너지는?',
        options: ['1.89 eV', '3.4 eV', '12.1 eV'],
        answer: 0,
        exp: 'E₃ − E₂ = (−1.51) − (−3.40) = 1.89 eV이며, 약 656 nm의 빨간빛(Hα)입니다.',
      },
      {
        q: '라이먼 계열의 빛이 자외선인 까닭은?',
        options: ['n = 1로 떨어져 에너지 차이가 크기 때문', '전자의 질량이 크기 때문', '빛의 속력이 빠르기 때문'],
        answer: 0,
        exp: '바닥상태(n = 1)로 떨어지는 전이는 에너지 차이가 커서 파장이 짧은 자외선을 방출합니다.',
      },
      {
        q: '수소 기체의 스펙트럼이 선 스펙트럼인 까닭은?',
        options: ['에너지 준위가 연속적이기 때문', '에너지 준위가 불연속적이기 때문', '수소가 가벼운 원소이기 때문'],
        answer: 1,
        exp: '에너지 준위가 띄엄띄엄 떨어져 있어 두 준위의 차이에 해당하는 특정 파장의 빛만 나옵니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M10 62H60M10 34H60M10 22H60M10 16H60" stroke="#64748B" stroke-width="1.4"/><path d="M34 22V34" stroke="#DC2626" stroke-width="2"/><path d="M34 34l-3-5h6z" fill="#DC2626"/><rect x="70" y="26" width="44" height="16" fill="#0F172A"/><path d="M78 26v16M88 26v16M104 26v16" stroke="#7C3AED" stroke-width="1.4"/><path d="M110 26v16" stroke="#DC2626" stroke-width="2"/></svg>`,
  },

  controls(p) {
    const opts = [1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `n = ${n}` }));
    const c = calc(p);
    return `
      ${choice(this.id, 'mode', '방출 / 흡수', [{ value: 'emit', label: '빛 방출 (아래로)' }, { value: 'absorb', label: '빛 흡수 (위로)' }], p.mode, 2)}
      ${choice(this.id, 'n1', '처음 준위', opts, p.n1, 3)}
      ${choice(this.id, 'n2', '나중 준위', opts, p.n2, 3)}
      ${c.hi === c.lo ? note('처음과 나중 준위가 같으면 전이가 없습니다.', 'amber')
        : (p.mode === 'emit') !== (p.n1 > p.n2) ? note('방출은 높은 준위 → 낮은 준위, 흡수는 낮은 준위 → 높은 준위입니다. 순서를 바꿔서 계산했어요.', 'amber') : ''}
    `;
  },

  render(p) {
    const c = calc(p);
    const top = 40, bot = 300;
    // 에너지 축: −13.6 ~ 0 eV 를 보기 좋게 (n=1이 너무 아래라 비선형 압축)
    const Y = (e) => top + Math.pow(-e / 13.6, 0.55) * (bot - top);
    const levels = [1, 2, 3, 4, 5, 6].map((n) => `
      <line x1="60" y1="${Y(En(n))}" x2="300" y2="${Y(En(n))}" stroke="${n === c.hi || n === c.lo ? '#3730A3' : '#94A3B8'}" stroke-width="${n === c.hi || n === c.lo ? 2.4 : 1.4}"/>
      <text x="52" y="${Y(En(n)) + 4}" text-anchor="end" font-size="11" fill="currentColor">n = ${n}</text>
      <text x="306" y="${Y(En(n)) + 4}" font-size="10" font-family="JetBrains Mono" fill="currentColor" fill-opacity="0.7">${En(n).toFixed(2)} eV</text>`).join('');
    const emit = p.mode === 'emit';
    const col = c.nm ? waveColor(c.nm) : '#94A3B8';
    const yFrom = Y(En(emit ? c.hi : c.lo)), yTo = Y(En(emit ? c.lo : c.hi));
    const arrow = c.nm ? `<line x1="180" y1="${yFrom}" x2="180" y2="${yTo + (emit ? -8 : 8)}" stroke="${col}" stroke-width="3"/>
      <path d="M180 ${yTo}l-6 ${emit ? -11 : 11}h12z" fill="${col}"/>
      <path d="M190 ${(yFrom + yTo) / 2}q8 -8 16 0t16 0t16 0" stroke="${col}" stroke-width="2" fill="none"/>
      <text x="246" y="${(yFrom + yTo) / 2 + 4}" font-size="11" font-weight="700" fill="${col}">${emit ? '방출' : '흡수'}</text>` : '';

    // 스펙트럼 띠 (100 ~ 2000 nm, 로그 눈금)
    const sx = 350, sw = 270, sy = 210;
    const SX = (nm) => sx + (Math.log10(nm / 80) / Math.log10(2000 / 80)) * sw;
    const allLines = [];
    for (let lo = 1; lo <= 3; lo++) for (let hi = lo + 1; hi <= 6; hi++) allLines.push({ lo, hi, nm: 1240 / (En(hi) - En(lo)) });
    const strip = `<rect x="${sx}" y="${sy}" width="${sw}" height="40" fill="${emit ? '#0F172A' : '#F8FAFC'}" stroke="#94A3B8"/>
      <rect x="${SX(380)}" y="${sy - 10}" width="${SX(750) - SX(380)}" height="6" fill="url(#vis313)"/>
      ${allLines.map((l) => `<line x1="${SX(l.nm)}" y1="${sy}" x2="${SX(l.nm)}" y2="${sy + 40}" stroke="${emit ? waveColor(l.nm) : '#0F172A'}" stroke-width="${l.lo === c.lo && l.hi === c.hi ? 4 : 1.4}" stroke-opacity="${l.lo === c.lo && l.hi === c.hi ? 1 : 0.45}"/>`).join('')}
      ${[100, 400, 700, 1000, 2000].map((nm) => `<text x="${SX(nm)}" y="${sy + 54}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">${nm}</text>`).join('')}
      <text x="${sx + sw}" y="${sy + 68}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">파장 (nm)</text>
      <text x="${sx}" y="${sy - 16}" font-size="11" font-weight="800" fill="currentColor">${emit ? '방출 스펙트럼' : '흡수 스펙트럼'}</text>`;

    const svg = stageSvg(`
      <defs><linearGradient id="vis313" x1="0" x2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset="0.3" stop-color="#2563EB"/><stop offset="0.5" stop-color="#16A34A"/><stop offset="0.7" stop-color="#CA8A04"/><stop offset="1" stop-color="#DC2626"/></linearGradient></defs>
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">수소 원자 에너지 준위</text>
      ${levels}
      ${arrow}
      <rect x="350" y="40" width="270" height="120" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="364" y="64" font-size="12" font-weight="800" fill="currentColor">n = ${emit ? c.hi : c.lo} → n = ${emit ? c.lo : c.hi}</text>
      <text x="364" y="88" font-size="11" fill="currentColor">ΔE = ${c.dE.toFixed(2)} eV</text>
      <text x="364" y="110" font-size="11" fill="currentColor">λ = 1240 ÷ ${c.dE.toFixed(2)} = <tspan font-weight="800" fill="${col}">${c.nm ? c.nm.toFixed(0) + ' nm' : '-'}</tspan></text>
      <text x="364" y="136" font-size="11" font-weight="700" fill="#3730A3">${c.nm && c.lo <= 3 ? SERIES[c.lo] : c.nm ? `n = ${c.lo}로 끝나는 계열 (적외선)` : ''}</text>
      ${strip}
    `);
    return {
      cond: `${emit ? '방출' : '흡수'} · n = ${emit ? c.hi : c.lo} → ${emit ? c.lo : c.hi}`,
      svg,
      metrics: [
        { label: '에너지 차이 ΔE', value: `${c.dE.toFixed(2)} eV`, color: 'indigo' },
        { label: '빛의 파장', value: c.nm ? `${c.nm.toFixed(0)} nm` : '-', color: 'rose' },
        { label: '빛의 종류', value: !c.nm ? '-' : c.nm < 380 ? '자외선' : c.nm <= 750 ? '가시광선' : '적외선', color: 'teal' },
        { label: '계열', value: !c.nm ? '-' : c.lo === 1 ? '라이먼' : c.lo === 2 ? '발머' : c.lo === 3 ? '파셴' : `n=${c.lo} 계열`, color: 'dark' },
      ],
    };
  },
};
