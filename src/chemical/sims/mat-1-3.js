import { slider, toggle, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물·에 Ⅰ-3. 분자 간 상호 작용과 증기 압력·끓는점
// 클라우지우스-클라페이롱 식으로 근사: P(T) = exp(−ΔH/R × (1/T − 1/Tb)) atm
const R = 8.314;
const LIQUIDS = [
  { key: 'ether', name: '다이에틸 에터', tb: 34.6, dh: 26500, color: '#F59E0B', force: '분산력 + 약한 쌍극자 힘' },
  { key: 'ethanol', name: '에탄올', tb: 78.4, dh: 38600, color: '#4338CA', force: '수소 결합 (–OH 1개)' },
  { key: 'water', name: '물', tb: 100.0, dh: 40700, color: '#0EA5E9', force: '수소 결합 (분자당 최대 4개)' },
];

const vp = (L, tC) => Math.exp((-L.dh / R) * (1 / (tC + 273.15) - 1 / (L.tb + 273.15)));
const bp = (L, P) => 1 / (1 / (L.tb + 273.15) - (R * Math.log(P)) / L.dh) - 273.15;

export default {
  id: 'mat-1-3',
  defaults: { pExt: 1.0, temp: 50, showLine: true },
  meta: {
    tags: ['증기 압력 곡선 3종', '외부 압력과 끓는점', '높은 산 · 압력솥'],
    subtitle: '분자 사이 힘이 셀수록 증기 압력이 낮고 끓는점이 높아지는 이유를 곡선으로 확인',
    presets: [
      { label: '해수면 1 atm', values: { pExt: 1.0, temp: 50 } },
      { label: '높은 산 (약 0.6 atm)', values: { pExt: 0.6, temp: 85 } },
      { label: '압력솥 (약 1.5 atm)', values: { pExt: 1.5, temp: 110 } },
    ],
    summary: [
      '증기 압력은 밀폐 용기에서 액체와 기체가 동적 평형을 이룰 때 증기가 나타내는 압력입니다. 분자 사이 힘이 약할수록 쉽게 증발하므로 같은 온도에서 증기 압력이 큽니다.',
      '액체의 증기 압력이 외부 압력과 같아지는 온도가 끓는점이며, 외부 압력이 1 atm일 때의 끓는점을 기준 끓는점이라고 합니다.',
      '분자 사이 힘의 세기는 대략 분산력 < 쌍극자-쌍극자 힘 < 수소 결합 순이며, 그래서 기준 끓는점은 다이에틸 에터 < 에탄올 < 물입니다. 외부 압력이 낮은 높은 산에서는 끓는점이 낮아집니다.',
    ],
    quizzes: [
      {
        q: '같은 온도에서 증기 압력이 가장 큰 액체는?',
        options: ['물', '에탄올', '다이에틸 에터'],
        answer: 2,
        exp: '다이에틸 에터는 수소 결합을 하지 못해 분자 사이 힘이 가장 약하므로 가장 쉽게 증발합니다.',
      },
      {
        q: '높은 산에서 밥이 설익는 이유는?',
        options: ['외부 압력이 낮아 물의 끓는점이 낮아져서', '산소가 부족해서', '물의 증기 압력이 작아져서'],
        answer: 0,
        exp: '외부 압력이 낮으면 증기 압력이 더 낮은 온도에서 외부 압력과 같아져 100 ℃보다 낮은 온도에서 끓습니다.',
      },
      {
        q: '어떤 액체의 증기 압력 곡선이 1 atm 선과 만나는 온도는?',
        options: ['녹는점', '기준 끓는점', '임계 온도'],
        answer: 1,
        exp: '증기 압력 = 외부 압력(1 atm)이 되는 온도가 기준 끓는점입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M14 60H110M14 60V8" stroke="#64748B"/><path d="M16 56C40 50 50 30 60 10" stroke="#F59E0B" stroke-width="1.8"/><path d="M16 59C50 55 70 36 84 10" stroke="#4338CA" stroke-width="1.8"/><path d="M16 60C60 58 82 40 100 12" stroke="#0EA5E9" stroke-width="1.8"/><path d="M14 30H110" stroke="#BE185D" stroke-dasharray="3 3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'pExt', '1. 외부 압력', { min: 0.3, max: 1.5, step: 0.05, value: p.pExt, unit: 'atm', fmt: (v) => v.toFixed(2) })}
      ${slider(this.id, 'temp', '2. 액체의 온도', { min: 0, max: 120, step: 1, value: p.temp, unit: '℃' })}
      ${toggle(this.id, 'showLine', '끓는점 표시선', p.showLine)}
      ${note(LIQUIDS.map((L) => `<div><strong style="color:${L.color}">${L.name}</strong>: ${L.force}</div>`).join(''), 'slate')}
    `;
  },

  render(p) {
    const gx = 70, gy = 30, gw = 380, gh = 250, tMax = 120, pMax = 2;
    const X = (tC) => gx + (tC / tMax) * gw;
    const Y = (P) => gy + gh - (Math.min(P, pMax) / pMax) * gh;
    let curves = '';
    const rows = LIQUIDS.map((L) => {
      const pts = [];
      for (let tC = 0; tC <= tMax; tC += 2) {
        if (vp(L, tC) > pMax * 1.02) break;
        pts.push([X(tC), Y(vp(L, tC))]);
      }
      curves += polyline(pts, L.color, 2.6);
      const b = bp(L, p.pExt);
      const v = vp(L, p.temp);
      if (p.showLine && b <= tMax) {
        curves += `<line x1="${X(b)}" y1="${Y(p.pExt)}" x2="${X(b)}" y2="${gy + gh}" stroke="${L.color}" stroke-dasharray="3,3"/>
          <circle cx="${X(b)}" cy="${Y(p.pExt)}" r="4.5" fill="${L.color}"/>`;
      }
      return { L, b, v, boiling: v >= p.pExt };
    });
    let ticks = '';
    for (let tC = 0; tC <= tMax; tC += 20) ticks += `<text x="${X(tC)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${tC}</text>`;
    for (let P = 0; P <= pMax; P += 0.5) ticks += `<text x="${gx - 6}" y="${Y(P) + 4}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">${P.toFixed(1)}</text>`;
    const panel = rows.map((r, i) => `
      <text x="478" y="${70 + i * 70}" font-size="12" font-weight="800" fill="${r.L.color}">${r.L.name}</text>
      <text x="478" y="${88 + i * 70}" font-size="11" fill="currentColor">끓는점 ${r.b.toFixed(1)} ℃</text>
      <text x="478" y="${104 + i * 70}" font-size="11" fill="currentColor">${p.temp} ℃ 증기 압력 ${r.v.toFixed(2)} atm</text>
      <text x="610" y="${70 + i * 70}" text-anchor="end" font-size="11" font-weight="800" fill="${r.boiling ? '#BE185D' : '#64748B'}">${r.boiling ? '끓음' : '안 끓음'}</text>`).join('');
    const svg = stageSvg(`
      ${axes(gx, gy, gw, gh, '온도 (℃)', '증기 압력 (atm)')}
      ${ticks}
      <line x1="${gx}" y1="${Y(p.pExt)}" x2="${gx + gw}" y2="${Y(p.pExt)}" stroke="#BE185D" stroke-width="1.8" stroke-dasharray="6,4"/>
      <text x="${gx + gw - 4}" y="${Y(p.pExt) - 6}" text-anchor="end" font-size="11" font-weight="700" fill="#BE185D">외부 압력 ${p.pExt.toFixed(2)} atm</text>
      <line x1="${X(p.temp)}" y1="${gy}" x2="${X(p.temp)}" y2="${gy + gh}" stroke="#64748B" stroke-width="1"/>
      ${curves}
      <rect x="465" y="40" width="160" height="230" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      ${panel}
    `);
    return {
      cond: `외부 압력 ${p.pExt.toFixed(2)} atm · ${p.temp} ℃`,
      svg,
      metrics: rows.map((r) => ({ label: `${r.L.name} 끓는점`, value: `${r.b.toFixed(1)} ℃`, color: r.L.key === 'ether' ? 'amber' : r.L.key === 'ethanol' ? 'indigo' : 'teal' }))
        .concat([{ label: `${p.temp} ℃에서 끓는 액체`, value: rows.filter((r) => r.boiling).map((r) => r.L.name).join(', ') || '없음', small: true }]),
    };
  },
};
