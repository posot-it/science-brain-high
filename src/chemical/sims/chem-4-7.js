import { choice, slider, note, stageSvg, axes, polyline, seeded } from '../../lab-kit/ui.js';

// 화학 Ⅳ-7. 가역 반응과 동적 평형 (밀폐 용기 속 물의 증발·응축)
// 증발 속도는 온도로만 정해지고, 응축 속도는 수증기 분자 수에 비례한다고 단순화합니다.
const TEMPS = {
  20: { evap: 4, vp: 17.5 },
  40: { evap: 9, vp: 55.3 },
  60: { evap: 16, vp: 149.4 },
};
const K_COND = 0.16; // 수증기 1개당 응축 속도

function state(p, time) {
  const T = TEMPS[p.temp];
  if (p.lid === 'open') {
    // 열린 용기: 수증기가 빠져나가 응축이 거의 없음
    const vap = Math.min(10, T.evap * 0.4);
    return { evap: T.evap, cond: vap * K_COND * 0.4, vap, eq: false, waterLoss: T.evap * time * 0.1 };
  }
  const vEq = T.evap / K_COND;
  const vap = vEq * (1 - Math.exp(-K_COND * time));
  const cond = vap * K_COND;
  return { evap: T.evap, cond, vap, eq: Math.abs(T.evap - cond) < 0.05 * T.evap, waterLoss: vap * 0.1 };
}

export default {
  id: 'chem-4-7',
  defaults: { temp: 40, lid: 'closed', time: 6 },
  meta: {
    tags: ['증발 속도 = 응축 속도', '밀폐 vs 열린 용기', '증기 압력'],
    subtitle: '밀폐 용기 속 물 분자가 나가고 들어오는 속도가 같아지는 순간 찾기',
    presets: [
      { label: '처음 상태 (증발 > 응축)', values: { lid: 'closed', time: 1 } },
      { label: '평형 도달 (증발 = 응축)', values: { lid: 'closed', time: 30 } },
      { label: '뚜껑 연 용기 (평형 없음)', values: { lid: 'open', time: 30 } },
    ],
    summary: [
      '밀폐 용기에 물을 넣으면 처음에는 증발 속도가 응축 속도보다 커서 수증기가 늘어나고 물의 양이 줄어듭니다.',
      '수증기가 많아질수록 응축 속도가 커지다가 결국 증발 속도와 같아집니다. 이때 겉보기에는 변화가 없지만 증발과 응축은 계속 일어나는 동적 평형 상태입니다.',
      '정반응과 역반응이 모두 일어날 수 있는 반응을 가역 반응이라 하며, 동적 평형에서는 정반응 속도 = 역반응 속도입니다. 온도가 높을수록 평형에서의 수증기 양(증기 압력)이 커집니다.',
    ],
    quizzes: [
      {
        q: '밀폐 용기 속 물이 동적 평형 상태에 있을 때 옳은 것은?',
        options: ['증발과 응축이 모두 멈췄다', '증발 속도와 응축 속도가 같다', '응축 속도가 증발 속도보다 크다'],
        answer: 1,
        exp: '동적 평형에서는 두 과정이 멈춘 것이 아니라 같은 속도로 계속 일어나서 겉보기 변화가 없습니다.',
      },
      {
        q: '뚜껑을 연 비커의 물이 동적 평형에 도달하지 못하는 이유는?',
        options: ['증발이 일어나지 않아서', '수증기가 빠져나가 응축 속도가 증발 속도만큼 커질 수 없어서', '온도가 너무 낮아서'],
        answer: 1,
        exp: '열린 용기에서는 수증기가 공기 중으로 흩어지므로 응축 속도가 계속 작아 물이 다 증발할 때까지 줄어듭니다.',
      },
      {
        q: '같은 밀폐 용기에서 온도를 높여 새 평형에 도달하면 수증기 분자 수는?',
        options: ['늘어난다', '줄어든다', '변하지 않는다'],
        answer: 0,
        exp: '온도가 높으면 증발 속도가 커져, 응축 속도가 이와 같아지려면 더 많은 수증기가 필요합니다. 그래서 증기 압력이 커집니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="24" y="12" width="40" height="50" rx="4" stroke="#64748B" stroke-width="1.5"/><rect x="25" y="42" width="38" height="19" fill="#0EA5E9" fill-opacity="0.3"/><circle cx="36" cy="26" r="2.5" fill="#0EA5E9"/><circle cx="50" cy="20" r="2.5" fill="#0EA5E9"/><circle cx="44" cy="33" r="2.5" fill="#0EA5E9"/><path d="M74 50h36M74 50c10-30 20-34 36-34" stroke="#0F766E" stroke-width="1.5"/><path d="M74 26h36" stroke="#BE185D" stroke-width="1.5"/></svg>`,
  },
  animated: true,

  controls(p) {
    const s = state(p, p.time);
    return `
      ${choice(this.id, 'lid', '1. 용기 상태', [{ value: 'closed', label: '밀폐 용기 (뚜껑 닫음)' }, { value: 'open', label: '열린 용기' }], p.lid, 2)}
      ${choice(this.id, 'temp', '2. 온도', [{ value: 20, label: '20 ℃' }, { value: 40, label: '40 ℃' }, { value: 60, label: '60 ℃' }], p.temp, 3)}
      ${slider(this.id, 'time', '3. 경과 시간', { min: 0, max: 40, step: 1, value: p.time, unit: '분' })}
      ${note(s.eq ? '✅ 증발 속도 = 응축 속도: <strong>동적 평형</strong>입니다. 분자는 계속 드나들지만 물과 수증기의 양이 변하지 않습니다.'
        : p.lid === 'open' ? '열린 용기에서는 수증기가 빠져나가 응축이 거의 일어나지 않습니다.'
        : '아직 증발 속도 > 응축 속도라 수증기가 늘어나는 중입니다. 시간을 늘려 보세요.', s.eq ? 'teal' : 'amber')}
    `;
  },

  render(p, t = 0) {
    const s = state(p, p.time);
    const T = TEMPS[p.temp];
    // 왼쪽: 용기 그림
    const nVap = Math.round(s.vap * 0.9);
    let mols = '';
    for (let i = 0; i < nVap; i += 1) {
      const x = 50 + ((seeded(i) * 160 + t * (20 + 30 * seeded(i + 7))) % 160);
      const y = 70 + ((seeded(i + 3) * 120 + t * (15 + 25 * seeded(i + 11))) % 120);
      mols += `<circle cx="${x}" cy="${y}" r="4" fill="#0EA5E9"/>`;
    }
    // 수면에서 나가고 들어오는 분자 (화살표)
    const waterTop = 200 + Math.min(30, s.waterLoss * 2);
    const up = `<path d="M90 ${waterTop - 5} v-30" stroke="#0F766E" stroke-width="${1 + s.evap * 0.2}" marker-end="url(#ah1)"/>`;
    const down = `<path d="M170 ${waterTop - 35} v30" stroke="#BE185D" stroke-width="${1 + s.cond * 0.2}" marker-end="url(#ah2)"/>`;
    const lidSvg = p.lid === 'closed' ? '<rect x="36" y="52" width="188" height="10" rx="3" fill="#475569"/>' : '';

    // 오른쪽: 속도-시간 그래프
    const gx = 320, gy = 50, gw = 290, gh = 220, tMax = 40, rMax = 18;
    const evapLine = [[gx, gy + gh - (T.evap / rMax) * gh], [gx + gw, gy + gh - (T.evap / rMax) * gh]];
    const condPts = [];
    for (let k = 0; k <= 80; k += 1) {
      const tt = (k / 80) * tMax;
      condPts.push([gx + (tt / tMax) * gw, gy + gh - (state(p, tt).cond / rMax) * gh]);
    }
    const nowX = gx + (p.time / tMax) * gw;

    const svg = stageSvg(`
      <defs>
        <marker id="ah1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0F766E"/></marker>
        <marker id="ah2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#BE185D"/></marker>
      </defs>
      <text x="40" y="36" font-size="13" font-weight="800" fill="currentColor">${p.lid === 'closed' ? '밀폐 용기' : '열린 용기'} · ${p.temp} ℃</text>
      ${lidSvg}
      <rect x="40" y="60" width="180" height="240" rx="6" fill="none" stroke="#64748B" stroke-width="2"/>
      <rect x="42" y="${waterTop}" width="176" height="${298 - waterTop}" fill="#0EA5E9" fill-opacity="0.25"/>
      ${mols}${up}${down}
      <text x="78" y="${waterTop + 26}" font-size="11" font-weight="700" fill="#0F766E">증발</text>
      <text x="158" y="${waterTop + 26}" font-size="11" font-weight="700" fill="#BE185D">응축</text>
      ${axes(gx, gy, gw, gh, '시간 →', '속도')}
      ${polyline(evapLine, '#0F766E', 2.5)}
      ${polyline(condPts, '#BE185D', 2.5)}
      <line x1="${nowX}" y1="${gy}" x2="${nowX}" y2="${gy + gh}" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="4,3"/>
      <text x="${gx + 8}" y="${evapLine[0][1] - 6}" font-size="11" font-weight="700" fill="#0F766E">증발 속도</text>
      <text x="${gx + gw - 4}" y="${condPts[80][1] + 16}" text-anchor="end" font-size="11" font-weight="700" fill="#BE185D">응축 속도</text>
      ${s.eq ? `<text x="${gx + gw / 2}" y="${gy + 20}" text-anchor="middle" font-size="12" font-weight="800" fill="#4338CA">동적 평형 (두 속도가 같음)</text>` : ''}
    `);
    return {
      cond: `${p.temp} ℃ · ${p.time}분 경과`,
      svg,
      metrics: [
        { label: '증발 속도 (상대)', value: s.evap.toFixed(1), color: 'teal' },
        { label: '응축 속도 (상대)', value: s.cond.toFixed(1), color: 'rose' },
        { label: '현재 상태', value: s.eq ? '동적 평형' : '증발 > 응축', color: 'indigo', small: true },
        { label: `평형 증기 압력 (${p.temp} ℃)`, value: p.lid === 'closed' ? `${T.vp} mmHg` : '도달 못함', small: p.lid !== 'closed' },
      ],
    };
  },
};
