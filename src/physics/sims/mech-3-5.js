import { choice, slider, note, stageSvg, axes, polyline, seeded } from '../../lab-kit/ui.js';

// 역학 Ⅲ-1. 기체 분자 운동과 온도
const R = 8.314;
const KB = 1.38e-23;
const GASES = {
  He: { name: '헬륨 He', M: 0.004, color: '#0284C7' },
  N2: { name: '질소 N₂', M: 0.028, color: '#3730A3' },
  CO2: { name: '이산화 탄소 CO₂', M: 0.044, color: '#BE185D' },
};
const vrms = (T, M) => Math.sqrt((3 * R * T) / M);

export default {
  id: 'mech-3-5',
  defaults: { gas: 'N2', T: 300 },
  animated: true,
  meta: {
    tags: ['평균 운동 에너지', '제곱 평균 제곱근 속력', '절대 온도'],
    subtitle: '상자 속 기체 분자의 빠르기가 온도와 분자 질량에 따라 달라지는 모습',
    presets: [
      { label: '절대 온도 4배 → 속력 2배', values: { gas: 'N2', T: 1200 } },
      { label: '가벼운 헬륨 (같은 온도)', values: { gas: 'He', T: 300 } },
      { label: '무거운 CO₂ (같은 온도)', values: { gas: 'CO2', T: 300 } },
    ],
    summary: [
      '기체 분자 운동론: 기체의 압력은 수많은 분자가 벽에 충돌하며 주는 힘의 평균이며, 같은 부피·분자 수에서 압력은 절대 온도에 비례합니다.',
      '분자 하나의 평균 운동 에너지는 절대 온도에만 비례합니다: Ek = (3/2) kT. 같은 온도라면 기체 종류와 관계없이 평균 운동 에너지가 같습니다.',
      '분자의 빠르기(제곱 평균 제곱근 속력)는 v = √(3RT/M)로, 온도가 높을수록 빠르고 분자량이 클수록 느립니다.',
    ],
    quizzes: [
      {
        q: '같은 온도에서 헬륨 분자와 질소 분자의 평균 운동 에너지를 비교하면?',
        options: ['헬륨이 더 크다', '질소가 더 크다', '같다'],
        answer: 2,
        exp: '평균 운동 에너지는 (3/2)kT로 온도에만 관계하므로 같습니다. 대신 가벼운 헬륨이 더 빠릅니다.',
      },
      {
        q: '기체의 절대 온도를 4배로 하면 분자의 평균 속력(제곱 평균 제곱근)은?',
        options: ['2배', '4배', '16배'],
        answer: 0,
        exp: 'v ∝ √T이므로 √4 = 2배가 됩니다.',
      },
      {
        q: '부피와 분자 수가 일정할 때 온도가 올라가면 압력이 커지는 까닭은?',
        options: ['분자 수가 늘어나서', '분자가 더 빠르게 더 세게 벽에 충돌해서', '분자의 크기가 커져서'],
        answer: 1,
        exp: '온도가 높으면 분자가 빨라져 벽에 더 자주, 더 세게 충돌하므로 압력이 커집니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="10" y="8" width="58" height="54" stroke="#64748B"/><circle cx="22" cy="20" r="3" fill="#3730A3"/><circle cx="48" cy="30" r="3" fill="#3730A3"/><circle cx="34" cy="48" r="3" fill="#3730A3"/><circle cx="58" cy="52" r="3" fill="#3730A3"/><path d="M76 60C84 20 92 14 112 58" stroke="#BE185D" stroke-width="1.6"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'gas', '기체 종류', Object.entries(GASES).map(([value, g]) => ({ value, label: g.name })), p.gas, 3)}
      ${slider(this.id, 'T', '절대 온도 T', { min: 100, max: 1200, step: 50, value: p.T, unit: 'K' })}
      ${note('상자의 부피와 분자 수는 일정합니다. 그림 속 분자의 빠르기는 실제 속력에 비례하게 줄여서 보여 줍니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const g = GASES[p.gas];
    const v = vrms(p.T, g.M);
    const bx = 30, by = 50, bw = 280, bh = 240;
    const speedPx = v * 0.12; // 화면 속도 (px/s)
    const dots = Array.from({ length: 40 }, (_, i) => {
      const ang = seeded(i) * 2 * Math.PI;
      const sp = speedPx * (0.5 + seeded(i + 50));
      const travelX = Math.cos(ang) * sp * t + seeded(i + 9) * bw * 2;
      const travelY = Math.sin(ang) * sp * t + seeded(i + 21) * bh * 2;
      const fold = (s, L) => { const m = ((s % (2 * L)) + 2 * L) % (2 * L); return m < L ? m : 2 * L - m; };
      const x = fold(travelX, bw - 12), y = fold(travelY, bh - 12);
      return `<circle cx="${bx + 6 + x}" cy="${by + 6 + y}" r="${4 + g.M * 60}" fill="${g.color}" fill-opacity="0.85"/>`;
    }).join('');

    // 속력 분포 (맥스웰 분포)
    const gx = 360, gy = 70, gw = 250, gh = 170, vMaxAxis = 3000;
    const f = (vv) => { const m = g.M / 6.022e23; const a = m / (2 * KB * p.T); return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * vv * vv * Math.exp(-a * vv * vv); };
    let peak = 0;
    const pts = [];
    for (let vv = 0; vv <= vMaxAxis; vv += 30) { const y = f(vv); peak = Math.max(peak, y); pts.push([vv, y]); }
    const yScale = 0.0045; // 고정 눈금 (온도 비교용)
    const X = (vv) => gx + (vv / vMaxAxis) * gw;
    const Y = (y) => gy + gh - Math.min(1, y / yScale) * gh;

    const svg = stageSvg(`
      <text x="20" y="30" font-size="13" font-weight="800" fill="currentColor">${g.name} · ${p.T} K</text>
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="#64748B" stroke-width="2.4"/>
      <rect x="${bx + bw - 3}" y="${by}" width="6" height="${bh}" fill="#F59E0B" fill-opacity="${Math.min(0.9, 0.15 + p.T / 1500)}"/>
      ${dots}
      <text x="${bx + bw}" y="${by + bh + 18}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">오른쪽 벽: 충돌이 잦을수록 진하게</text>
      <text x="${gx}" y="${gy - 24}" font-size="12" font-weight="800" fill="currentColor">분자 속력 분포</text>
      ${axes(gx, gy, gw, gh, '속력 (m/s)', '분자 비율')}
      ${[0, 1000, 2000, 3000].map((vv) => `<text x="${X(vv)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${vv}</text>`).join('')}
      ${polyline(pts.map(([vv, y]) => [X(vv), Y(y)]), g.color, 2.4)}
      <line x1="${X(Math.min(v, vMaxAxis))}" y1="${gy}" x2="${X(Math.min(v, vMaxAxis))}" y2="${gy + gh}" stroke="#BE185D" stroke-dasharray="4 3"/>
      <text x="${X(Math.min(v, vMaxAxis)) + 4}" y="${gy + 12}" font-size="11" font-weight="700" fill="#BE185D">v = ${v.toFixed(0)} m/s</text>
    `);
    return {
      cond: `${g.name} · T = ${p.T} K`,
      svg,
      metrics: [
        { label: '제곱 평균 제곱근 속력', value: `${v.toFixed(0)} m/s`, color: 'rose' },
        { label: '분자 1개 평균 운동 에너지', value: `${(1.5 * KB * p.T * 1e21).toFixed(2)}×10⁻²¹ J`, color: 'indigo', small: true },
        { label: '압력 (300 K 대비)', value: `${(p.T / 300).toFixed(2)} 배`, color: 'teal' },
        { label: '분자량', value: `${(g.M * 1000).toFixed(0)} g/mol`, color: 'dark' },
      ],
    };
  },
};
