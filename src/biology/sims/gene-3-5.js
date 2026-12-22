import { slider, toggle, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 유전 Ⅲ-1. PCR 증폭과 젤 전기 영동
const LADDER = [1500, 1000, 700, 500, 300, 200, 100];
const PRODUCT = 400; // 프라이머 사이 길이 (bp)
const PLATEAU = 1e12; // 재료가 떨어져 더 늘지 않는 양

function copies(n0, cycles, primer) {
  if (!primer) return n0;
  let c = n0;
  for (let i = 0; i < cycles; i++) c += c * (1 - c / PLATEAU) * 0.95;
  return c;
}
// 짧은 DNA일수록 젤 그물 사이를 빨리 지나간다 (이동 거리 ∝ −log 길이)
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function sci(v) {
  if (v < 1e5) return Math.round(v).toLocaleString();
  const e = Math.floor(Math.log10(v));
  return `${(v / 10 ** e).toFixed(1)}×10${String(e).split('').map((d) => SUP[d]).join('')}`;
}
function travel(bp, V, min, gel) {
  const mob = Math.max(0, 3.6 - Math.log10(bp)) / (gel * 1.2);
  return Math.min(1, mob * (V / 100) * (min / 40) * 0.55);
}

export default {
  id: 'gene-3-5',
  defaults: { n0: 1, cycles: 30, primer: true, V: 100, min: 30, gel: 1.0 },
  meta: {
    tags: ['PCR', '프라이머', '전기 영동', 'DNA 지문'],
    subtitle: 'PCR 주기마다 DNA가 두 배로 늘어나는 모습과, 전기 영동에서 짧은 DNA가 더 멀리 이동하는 모습을 확인',
    presets: [
      { label: '10회만 돌림', values: { n0: 1, cycles: 10, primer: true, V: 100, min: 30, gel: 1.0 } },
      { label: '30회 (충분히 증폭)', values: { n0: 1, cycles: 30, primer: true, V: 100, min: 30, gel: 1.0 } },
      { label: '프라이머 없음', values: { n0: 1, cycles: 30, primer: false, V: 100, min: 30, gel: 1.0 } },
      { label: '오래 전기 영동', values: { n0: 1, cycles: 30, primer: true, V: 120, min: 60, gel: 1.5 } },
    ],
    summary: [
      'PCR(중합 효소 연쇄 반응)은 높은 온도에서 DNA 두 가닥을 떼고(변성, 약 95 ℃), 프라이머를 붙인 뒤(결합, 약 55 ℃), 열에 강한 DNA 중합 효소로 새 가닥을 이어 붙이는(신장, 약 72 ℃) 과정을 반복합니다.',
      '한 주기마다 DNA가 이론적으로 2배가 되므로 n번 반복하면 처음의 2ⁿ배가 됩니다. 실제로는 재료가 줄어들어 일정 양 이상 늘지 않습니다.',
      'DNA는 인산기 때문에 음(−)전하를 띠어 전기 영동에서 (+)극 쪽으로 이동합니다. 젤 그물 사이를 지나므로 길이가 짧은 DNA일수록 더 멀리 이동합니다.',
    ],
    quizzes: [
      {
        q: 'DNA 1분자로 PCR을 10회 반복하면 이론적으로 몇 분자가 될까?',
        options: ['20', '100', '1024'],
        answer: 2,
        exp: '주기마다 2배가 되므로 2¹⁰ = 1024분자입니다.',
      },
      {
        q: '전기 영동에서 DNA가 (+)극 쪽으로 이동하는 까닭은?',
        options: ['염기가 (+)전하를 띠어서', '인산기 때문에 (−)전하를 띠어서', 'DNA가 가벼워서'],
        answer: 1,
        exp: 'DNA 골격의 인산기는 음전하를 띠므로 반대 극인 (+)극으로 끌려갑니다.',
      },
      {
        q: 'PCR에서 프라이머가 하는 일은?',
        options: ['DNA 두 가닥을 떼어 낸다', '증폭할 부위의 시작점을 정해 준다', '새 뉴클레오타이드를 만든다'],
        answer: 1,
        exp: 'DNA 중합 효소는 이미 있는 가닥에만 뉴클레오타이드를 이을 수 있어서, 프라이머가 붙은 곳에서부터 그 부위만 복제됩니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="62" y="6" width="52" height="58" rx="4" fill="#E2E8F0"/><g stroke="#0F172A" stroke-width="3"><path d="M68 18H82M68 28H82M68 40H82M68 52H82"/><path d="M96 34H110" stroke="#047857" stroke-width="4"/></g><path d="M6 60C20 60 30 58 38 40S50 12 56 10" stroke="#047857" stroke-width="2"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'cycles', 'PCR 반복 횟수', { min: 0, max: 35, step: 1, value: p.cycles, unit: '회' })}
      ${slider(this.id, 'n0', '처음 주형 DNA 수', { min: 1, max: 100, step: 1, value: p.n0, unit: '분자' })}
      ${toggle(this.id, 'primer', '프라이머 넣기', p.primer)}
      ${slider(this.id, 'V', '전압', { min: 50, max: 150, step: 10, value: p.V, unit: 'V' })}
      ${slider(this.id, 'min', '전기 영동 시간', { min: 5, max: 60, step: 5, value: p.min, unit: '분' })}
      ${slider(this.id, 'gel', '아가로스 젤 농도', { min: 0.6, max: 2.0, step: 0.1, value: p.gel, unit: '%', fmt: (v) => v.toFixed(1) })}
      ${note('젤이 진할수록 그물이 촘촘해져 DNA가 천천히 움직입니다. 띠가 보이려면 DNA가 약 1억(10⁸) 분자 이상 있어야 한다고 가정했습니다.', 'slate')}
    `;
  },

  render(p) {
    const c = copies(p.n0, p.cycles, p.primer);
    const ideal = p.primer ? p.n0 * 2 ** p.cycles : p.n0;
    // 증폭 그래프 (로그 눈금)
    const gx = 56, gy = 60, gw = 250, gh = 200;
    const X = (k) => gx + (k / 35) * gw;
    const Y = (v) => gy + gh - (Math.log10(Math.max(1, v)) / 13) * gh;
    const pts = [], idealPts = [];
    for (let k = 0; k <= 35; k++) {
      pts.push([X(k), Y(copies(p.n0, k, p.primer))]);
      if (p.primer && p.n0 * 2 ** k <= 1e13) idealPts.push([X(k), Y(p.n0 * 2 ** k)]);
    }
    const detect = 1e8;
    // 젤
    const lx = 380, ly = 56, lh = 250, lanes = [
      { name: 'M', bands: LADDER.map((bp) => ({ bp, a: 0.85 })) },
      { name: 'PCR', bands: c >= detect / 20 ? [{ bp: PRODUCT, a: Math.min(1, Math.log10(c / (detect / 20)) / 3) }] : [] },
      { name: '대조', bands: [] },
    ];
    const laneW = 62;
    const gelSvg = lanes.map((ln, i) => {
      const x = lx + 14 + i * (laneW + 12);
      return `
        <rect x="${x}" y="${ly + 6}" width="${laneW}" height="8" rx="2" fill="#0F172A" fill-opacity="0.55"/>
        <text x="${x + laneW / 2}" y="${ly - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${ln.name}</text>
        ${ln.bands.map((b) => {
          const y = ly + 20 + travel(b.bp, p.V, p.min, p.gel) * (lh - 30);
          return `<rect x="${x + 4}" y="${y}" width="${laneW - 8}" height="6" rx="3" fill="${i === 1 ? '#10B981' : '#38BDF8'}" fill-opacity="${b.a}"/>
            ${i === 0 ? `<text x="${lx - 4}" y="${y + 6}" text-anchor="end" font-size="9" font-family="JetBrains Mono" fill="currentColor" fill-opacity="0.7">${b.bp}</text>` : ''}`;
        }).join('')}`;
    }).join('');
    const prodY = travel(PRODUCT, p.V, p.min, p.gel);
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">PCR ${p.cycles}회 → 약 ${sci(c)} 분자</text>
      ${axes(gx, gy, gw, gh, 'PCR 반복 횟수', 'DNA 분자 수 (log)')}
      ${[0, 4, 8, 12].map((e) => `<text x="${gx - 6}" y="${Y(10 ** e) + 4}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.7">10${['⁰', '⁴', '⁸', '¹²'][e / 4]}</text>`).join('')}
      ${[0, 10, 20, 30].map((k) => `<text x="${X(k)}" y="${gy + gh + 14}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">${k}</text>`).join('')}
      <line x1="${gx}" y1="${Y(detect)}" x2="${gx + gw}" y2="${Y(detect)}" stroke="#D97706" stroke-dasharray="3 3"/>
      <text x="${gx + 4}" y="${Y(detect) - 4}" font-size="9" fill="#D97706">띠가 보이는 양</text>
      ${idealPts.length ? polyline(idealPts, '#94A3B8', 1.4, '4 4') : ''}
      ${polyline(pts, '#047857', 2.4)}
      <circle cx="${X(p.cycles)}" cy="${Y(c)}" r="5" fill="#BE185D"/>
      <text x="${gx + 6}" y="${gy + 10}" font-size="9" fill="#94A3B8">점선: 매번 정확히 2배</text>
      <text x="${lx}" y="34" font-size="11" font-weight="700" fill="currentColor">젤 전기 영동 (${p.gel.toFixed(1)}% · ${p.V} V · ${p.min}분)</text>
      <rect x="${lx}" y="${ly}" width="230" height="${lh}" rx="8" fill="#1E293B" fill-opacity="0.9"/>
      ${gelSvg}
      <text x="${lx + 236}" y="${ly + 16}" font-size="12" font-weight="800" fill="#334155">−</text>
      <text x="${lx + 234}" y="${ly + lh}" font-size="12" font-weight="800" fill="#BE185D">+</text>
      <text x="${lx}" y="${ly + lh + 22}" font-size="9" fill="currentColor" fill-opacity="0.65">M: 크기 표지(bp) · PCR: ${PRODUCT} bp 산물 · 대조: 주형 없음</text>
    `);
    return {
      cond: `${p.n0}분자 · ${p.cycles}회 · 프라이머 ${p.primer ? 'O' : 'X'} · ${p.V} V ${p.min}분`,
      svg,
      metrics: [
        { label: '이론값 (2ⁿ배)', value: sci(ideal), color: 'indigo' },
        { label: '실제 분자 수', value: sci(c), color: 'teal' },
        { label: 'PCR 띠', value: c >= detect ? '선명함' : c >= detect / 20 ? '흐림' : '안 보임', color: c >= detect ? 'teal' : 'rose' },
        { label: `${PRODUCT} bp 이동 비율`, value: `${(prodY * 100).toFixed(0)} %`, color: 'amber' },
      ],
    };
  },
};
