import { choice, slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물리 Ⅰ-4. 열역학 제1법칙과 열기관 순환 (단원자 이상 기체, kPa × L = J)
const P1 = 200; // kPa
const V1 = 10; // L
const GAMMA = 5 / 3;

const NAMES = { isoP: '등압 과정', isoV: '등적 과정', isoT: '등온 과정', adia: '단열 과정', cycle: '순환 과정 (열기관)' };

const rOf = (p) => (p.proc === 'isoV' ? Math.min(2, Math.max(0.5, p.r)) : Math.min(3, Math.max(1.1, p.r)));

function calc(p) {
  const r = rOf(p);
  if (p.proc === 'isoP') {
    const V2 = V1 * r;
    const W = P1 * (V2 - V1), dU = 1.5 * P1 * (V2 - V1);
    return { path: [[V1, P1], [V2, P1]], W, dU, Q: W + dU, end: [V2, P1] };
  }
  if (p.proc === 'isoV') {
    const P2 = P1 * r;
    const dU = 1.5 * V1 * (P2 - P1);
    return { path: [[V1, P1], [V1, P2]], W: 0, dU, Q: dU, end: [V1, P2] };
  }
  if (p.proc === 'isoT') {
    const path = [];
    for (let i = 0; i <= 40; i++) { const V = V1 * (1 + (r - 1) * i / 40); path.push([V, P1 * V1 / V]); }
    const W = P1 * V1 * Math.log(r);
    return { path, W, dU: 0, Q: W, end: path[path.length - 1] };
  }
  if (p.proc === 'adia') {
    const path = [];
    for (let i = 0; i <= 40; i++) { const V = V1 * (1 + (r - 1) * i / 40); path.push([V, P1 * Math.pow(V1 / V, GAMMA)]); }
    const [V2, P2] = path[path.length - 1];
    const W = (P1 * V1 - P2 * V2) / (GAMMA - 1);
    return { path, W, dU: -W, Q: 0, end: [V2, P2] };
  }
  // 순환: A(V1,P1) → B(rV1,P1) → C(rV1,P1/2) → D(V1,P1/2) → A
  const V2 = V1 * Math.max(r, 1.1);
  const Pl = P1 / 2;
  const path = [[V1, P1], [V2, P1], [V2, Pl], [V1, Pl], [V1, P1]];
  const W = (P1 - Pl) * (V2 - V1);
  const Qin = 2.5 * P1 * (V2 - V1) + 1.5 * V1 * (P1 - Pl);
  return { path, W, dU: 0, Q: W, Qin, eff: W / Qin, end: [V1, P1] };
}

export default {
  id: 'phys-1-4',
  defaults: { proc: 'isoP', r: 2 },
  meta: {
    tags: ['Q = ΔU + W', 'P-V 그래프 넓이', '열효율'],
    subtitle: '기체가 받은 열이 내부 에너지 변화와 외부에 한 일로 나뉘는 방식과 열기관의 효율',
    presets: [
      { label: '등압 팽창 (부피 2배)', values: { proc: 'isoP', r: 2 } },
      { label: '단열 팽창 (온도 내려감)', values: { proc: 'adia', r: 2 } },
      { label: '열기관 한 바퀴', values: { proc: 'cycle', r: 2.5 } },
    ],
    summary: [
      '열역학 제1법칙: 기체가 받은 열(Q)은 내부 에너지 증가(ΔU)와 기체가 외부에 한 일(W)의 합입니다. Q = ΔU + W',
      '기체가 한 일은 P-V 그래프 아래 넓이이고, 이상 기체의 내부 에너지는 온도에만 관계하므로 등온 과정에서는 ΔU = 0, 단열 과정에서는 Q = 0입니다.',
      '열기관은 한 순환 동안 고열원에서 열 Q₁을 받아 일 W를 하고 나머지를 버리며, 열효율은 e = W / Q₁ 으로 항상 1보다 작습니다.',
    ],
    quizzes: [
      {
        q: '기체가 등압 팽창할 때 받은 열 Q와 외부에 한 일 W의 크기 관계는?',
        options: ['Q < W', 'Q = W', 'Q > W'],
        answer: 2,
        exp: '등압 팽창에서는 온도가 올라가 ΔU > 0이므로 Q = ΔU + W > W입니다.',
      },
      {
        q: '단열 팽창하는 기체의 온도는?',
        options: ['올라간다', '내려간다', '변하지 않는다'],
        answer: 1,
        exp: 'Q = 0이므로 기체가 한 일만큼 내부 에너지가 줄어 온도가 내려갑니다 (ΔU = −W).',
      },
      {
        q: '열기관이 한 순환 동안 1000 J의 열을 받아 300 J의 일을 했다면 열효율은?',
        options: ['0.3 (30 %)', '0.7 (70 %)', '3.3'],
        answer: 0,
        exp: 'e = W / Q₁ = 300 / 1000 = 0.3입니다. 나머지 700 J은 저열원으로 버려집니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M18 8V60H112" stroke="#64748B" stroke-width="1.4"/><path d="M34 22H86V46H34Z" fill="#3730A3" fill-opacity="0.18" stroke="#3730A3" stroke-width="2"/><path d="M60 22l-5-3v6z" fill="#3730A3"/><path d="M60 46l5-3v6z" fill="#3730A3"/></svg>`,
  },

  controls(p) {
    const lab = p.proc === 'isoV' ? '나중 압력 / 처음 압력' : '나중 부피 / 처음 부피';
    return `
      ${choice(this.id, 'proc', '과정 고르기', Object.entries(NAMES).map(([value, label]) => ({ value, label })), p.proc, 2)}
      ${slider(this.id, 'r', lab, { min: p.proc === 'isoV' ? 0.5 : 1.1, max: p.proc === 'isoV' ? 2 : 3, step: 0.1, value: rOf(p), unit: '배', fmt: (v) => v.toFixed(1) })}
      ${note(`단원자 이상 기체, 처음 상태 ${P1} kPa · ${V1} L (kPa × L = J). 내부 에너지 U = 3/2 PV.`, 'slate')}
    `;
  },

  render(p) {
    const c = calc(p);
    const gx = 60, gy = 40, gw = 330, gh = 240;
    const vMax = 32, pMax = 420;
    const X = (v) => gx + (v / vMax) * gw;
    const Y = (pp) => gy + gh - (pp / pMax) * gh;
    const pts = c.path.map(([v, pp]) => [X(v), Y(pp)]);
    const area = p.proc === 'cycle'
      ? `<polygon points="${pts.map((q) => q.join(',')).join(' ')}" fill="#3730A3" fill-opacity="0.18"/>`
      : p.proc === 'isoV' ? '' : `<polygon points="${[...pts, [pts[pts.length - 1][0], Y(0)], [pts[0][0], Y(0)]].map((q) => q.join(',')).join(' ')}" fill="#0284C7" fill-opacity="0.15"/>`;
    const arrows = [];
    for (let i = 0; i < c.path.length - 1; i += Math.max(1, Math.floor(c.path.length / 4))) {
      const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      const ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
      arrows.push(`<path d="M${mx + 6} ${my}l-11 -6v12z" transform="rotate(${ang} ${mx} ${my})" fill="#3730A3"/>`);
    }
    const T1 = P1 * V1, T2 = c.end[0] * c.end[1];
    const sign = (x) => (x > 0.5 ? '+' : '') + x.toFixed(0);

    // 에너지 흐름 상자
    const box = (y, label, val, col) => `<rect x="430" y="${y}" width="190" height="46" rx="10" fill="${col}" fill-opacity="0.1" stroke="${col}" stroke-opacity="0.5"/>
      <text x="442" y="${y + 19}" font-size="11" fill="currentColor">${label}</text>
      <text x="608" y="${y + 36}" text-anchor="end" font-size="15" font-weight="800" font-family="JetBrains Mono" fill="${col}">${val}</text>`;

    const svg = stageSvg(`
      ${axes(gx, gy, gw, gh, '부피 V (L)', '압력 P (kPa)')}
      ${[0, 10, 20, 30].map((v) => `<text x="${X(v)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${v}</text>`).join('')}
      ${[0, 100, 200, 300, 400].map((pp) => `<text x="${gx - 6}" y="${Y(pp) + 4}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">${pp}</text>`).join('')}
      ${area}
      ${polyline(pts, '#3730A3', 2.6)}
      ${arrows.join('')}
      <circle cx="${X(V1)}" cy="${Y(P1)}" r="5" fill="#BE185D"/><text x="${X(V1) - 8}" y="${Y(P1) - 8}" text-anchor="end" font-size="11" font-weight="700" fill="#BE185D">처음</text>
      ${p.proc !== 'cycle' ? `<circle cx="${X(c.end[0])}" cy="${Y(c.end[1])}" r="5" fill="#0284C7"/><text x="${X(c.end[0]) + 8}" y="${Y(c.end[1]) - 8}" font-size="11" font-weight="700" fill="#0284C7">나중</text>` : ''}
      <text x="430" y="40" font-size="13" font-weight="800" fill="currentColor">${NAMES[p.proc]}</text>
      ${p.proc === 'cycle'
        ? `${box(56, '고열원에서 받은 열 Q₁', `${c.Qin.toFixed(0)} J`, '#BE185D')}
           ${box(112, '한 순환 동안 한 일 W (넓이)', `${c.W.toFixed(0)} J`, '#3730A3')}
           ${box(168, '저열원으로 버린 열 Q₂', `${(c.Qin - c.W).toFixed(0)} J`, '#D97706')}
           ${box(224, '열효율 e = W / Q₁', `${(c.eff * 100).toFixed(1)} %`, '#0F766E')}`
        : `${box(56, '받은 열 Q', `${sign(c.Q)} J`, '#BE185D')}
           ${box(112, '내부 에너지 변화 ΔU', `${sign(c.dU)} J`, '#0F766E')}
           ${box(168, '기체가 한 일 W (넓이)', `${sign(c.W)} J`, '#3730A3')}
           <text x="430" y="240" font-size="11" fill="currentColor">확인: Q = ΔU + W</text>
           <text x="430" y="258" font-size="11" font-family="JetBrains Mono" fill="currentColor">${c.dU.toFixed(0)} + (${c.W.toFixed(0)}) = ${(c.dU + c.W).toFixed(0)} J</text>
           <text x="430" y="282" font-size="12" fill="currentColor">온도: 처음의 <tspan font-weight="800">${(T2 / T1).toFixed(2)}배</tspan></text>`}
    `);
    return {
      cond: `${NAMES[p.proc]} · ${P1} kPa, ${V1} L에서 시작`,
      svg,
      metrics: p.proc === 'cycle'
        ? [
          { label: '받은 열 Q₁', value: `${c.Qin.toFixed(0)} J`, color: 'rose' },
          { label: '한 일 W', value: `${c.W.toFixed(0)} J`, color: 'indigo' },
          { label: '버린 열 Q₂', value: `${(c.Qin - c.W).toFixed(0)} J`, color: 'amber' },
          { label: '열효율', value: `${(c.eff * 100).toFixed(1)} %`, color: 'teal' },
        ]
        : [
          { label: '받은 열 Q', value: `${sign(c.Q)} J`, color: 'rose' },
          { label: '내부 에너지 변화 ΔU', value: `${sign(c.dU)} J`, color: 'teal' },
          { label: '기체가 한 일 W', value: `${sign(c.W)} J`, color: 'indigo' },
          { label: '나중 온도 / 처음 온도', value: `${(T2 / T1).toFixed(2)}`, color: 'dark' },
        ],
    };
  },
};
