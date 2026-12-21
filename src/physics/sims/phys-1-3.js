import { slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 물리 Ⅰ-3. 역학적 에너지 보존 롤러코스터
const G = 9.8;
const M = 500; // 열차 질량 (kg)
const LEN = 120; // 트랙 가로 길이 (m)

// 트랙 높이: 출발점 h0 → 골짜기 → 언덕 → 골짜기 → 작은 언덕 → 끝
function keyPoints(h0) {
  return [[0, h0], [25, 0], [50, 22], [72, 4], [92, 14], [120, 2]];
}
function heightAt(x, h0) {
  const k = keyPoints(h0);
  for (let i = 0; i < k.length - 1; i++) {
    const [xa, ya] = k[i], [xb, yb] = k[i + 1];
    if (x <= xb) {
      const s = (x - xa) / (xb - xa);
      return ya + (yb - ya) * (1 - Math.cos(Math.PI * s)) / 2;
    }
  }
  return k[k.length - 1][1];
}

// 시간에 따른 위치를 미리 계산 (마찰 손실 = μ m g × 지나온 길이)
const cache = new Map();
function simulate(h0, mu) {
  const key = `${h0}|${mu}`;
  if (cache.has(key)) return cache.get(key);
  const dt = 0.02;
  const pts = [];
  let x = 0.01, dir = 1, s = 0;
  const E0 = M * G * h0;
  for (let i = 0; i < 1000; i++) {
    const h = heightAt(x, h0);
    const heat = mu * M * G * s;
    const ke = E0 - heat - M * G * h;
    pts.push({ x, h, ke: Math.max(0, ke), heat });
    if (x >= LEN) break;
    let v = Math.sqrt(Math.max(0, 2 * ke / M));
    if (v < 0.4) {
      // 멈출 듯하면 방향을 바꿉니다 (언덕을 못 넘음)
      const slope = heightAt(x + 0.1, h0) - heightAt(x - 0.1, h0);
      dir = slope > 0 ? -1 : 1;
      if (s > 1 && E0 - heat <= M * G * h + 50 && Math.abs(slope) < 0.02) break;
      v = 0.6;
    }
    const dh = (heightAt(x + 0.05, h0) - heightAt(x - 0.05, h0)) / 0.1;
    const dx = dir * v * dt / Math.sqrt(1 + dh * dh);
    s += Math.abs(dx) * Math.sqrt(1 + dh * dh);
    x = Math.max(0.01, Math.min(LEN, x + dx));
  }
  cache.set(key, pts);
  return pts;
}

export default {
  id: 'phys-1-3',
  defaults: { h0: 30, friction: false, mu: 0.02 },
  animated: true,
  meta: {
    tags: ['위치 에너지', '운동 에너지', '마찰과 열'],
    subtitle: '높이에 따라 위치 에너지와 운동 에너지가 바뀌고, 마찰이 있으면 열로 새어 나가는 모습',
    presets: [
      { label: '마찰 없음 · 30 m 출발', values: { h0: 30, friction: false } },
      { label: '두 번째 언덕보다 낮게 출발', values: { h0: 20, friction: false } },
      { label: '마찰 있음 · 열 손실 보기', values: { h0: 30, friction: true, mu: 0.03 } },
    ],
    summary: [
      '높이 h에 있는 질량 m인 물체의 중력 퍼텐셜 에너지는 mgh, 속력 v인 물체의 운동 에너지는 ½mv²입니다.',
      '마찰과 공기 저항이 없으면 역학적 에너지(위치 에너지 + 운동 에너지)는 보존되어 낮은 곳일수록 빠르고, 출발 높이보다 높은 언덕은 넘지 못합니다.',
      '마찰이 있으면 이동한 거리만큼 역학적 에너지가 열에너지로 바뀌지만, 열까지 더한 전체 에너지는 보존됩니다.',
    ],
    quizzes: [
      {
        q: '마찰이 없을 때 높이 20 m에서 정지 상태로 출발한 열차가 높이 0 m를 지날 때 속력은? (g = 10 m/s²)',
        options: ['10 m/s', '20 m/s', '200 m/s'],
        answer: 1,
        exp: 'mgh = ½mv²에서 v = √(2gh) = √(2 × 10 × 20) = 20 m/s입니다. 질량과 관계없습니다.',
      },
      {
        q: '마찰이 없을 때 출발 높이가 20 m인 열차는 높이 22 m인 언덕을 넘을 수 있을까요?',
        options: ['넘을 수 있다', '넘을 수 없다', '질량이 크면 넘는다'],
        answer: 1,
        exp: '역학적 에너지가 보존되므로 출발할 때 가진 에너지(높이 20 m)보다 높은 곳에는 올라갈 수 없습니다.',
      },
      {
        q: '마찰이 있을 때 열차가 움직일수록 늘어나는 것은?',
        options: ['역학적 에너지', '마찰로 생긴 열에너지', '출발점의 위치 에너지'],
        answer: 1,
        exp: '마찰이 한 일만큼 역학적 에너지가 줄고 그만큼 열에너지가 늘어납니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M6 14C20 14 24 60 38 60S52 30 62 30S74 54 84 54S98 40 114 46" stroke="#3730A3" stroke-width="2"/><circle cx="62" cy="26" r="4" fill="#BE185D"/><rect x="96" y="8" width="5" height="22" fill="#3730A3" fill-opacity="0.4"/><rect x="104" y="18" width="5" height="12" fill="#0284C7" fill-opacity="0.7"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'h0', '출발 높이', { min: 10, max: 40, step: 1, value: p.h0, unit: 'm' })}
      ${toggle(this.id, 'friction', '마찰 켜기', p.friction)}
      ${p.friction ? slider(this.id, 'mu', '마찰 계수 μ', { min: 0.01, max: 0.08, step: 0.01, value: p.mu, fmt: (v) => v.toFixed(2) }) : ''}
      ${note('열차 질량 500 kg, g = 9.8 m/s². 언덕 높이는 22 m, 14 m입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const mu = p.friction ? p.mu : 0;
    const pts = simulate(p.h0, mu);
    const total = pts.length * 0.02;
    const idx = Math.min(pts.length - 1, Math.floor(((t % (total + 1.5)) / 0.02)));
    const cur = pts[idx];
    const E0 = M * G * p.h0;
    const pe = M * G * cur.h;
    const v = Math.sqrt(2 * cur.ke / M);

    const gx = 20, gw = 440, top = 50, base = 290;
    const X = (x) => gx + (x / LEN) * gw;
    const Y = (h) => base - (h / 40) * (base - top);
    let d = '';
    for (let x = 0; x <= LEN; x += 1) d += `${x ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(heightAt(x, p.h0)).toFixed(1)}`;

    // 에너지 막대 (전체 = 처음 위치 에너지)
    const bx = 500, bw = 26, bh = 220, by = 70;
    const H = (e) => (e / E0) * bh;
    const bars = [
      ['위치', pe, '#3730A3'],
      ['운동', cur.ke, '#0284C7'],
      ['열', cur.heat, '#D97706'],
    ];

    const svg = stageSvg(`
      <path d="${d} L${X(LEN)} ${base} L${gx} ${base} Z" fill="#E0E7FF" fill-opacity="0.45"/>
      <path d="${d}" stroke="#3730A3" stroke-width="3" fill="none"/>
      <line x1="${gx}" y1="${Y(p.h0)}" x2="${gx + gw}" y2="${Y(p.h0)}" stroke="#BE185D" stroke-dasharray="5 4" stroke-opacity="0.6"/>
      <text x="${gx + gw}" y="${Y(p.h0) - 6}" text-anchor="end" font-size="11" fill="#BE185D">출발 높이 ${p.h0} m</text>
      ${[0, 10, 20, 30, 40].map((h) => `<text x="${gx + gw + 4}" y="${Y(h) + 4}" font-size="9" fill="currentColor" fill-opacity="0.6">${h}</text>`).join('')}
      <circle cx="${X(cur.x)}" cy="${Y(cur.h) - 9}" r="9" fill="#BE185D" stroke="#fff" stroke-width="2"/>
      <text x="${gx}" y="30" font-size="13" font-weight="800" fill="currentColor">높이 ${cur.h.toFixed(1)} m · 속력 ${v.toFixed(1)} m/s</text>

      <text x="${bx}" y="${by - 26}" font-size="12" font-weight="800" fill="currentColor">에너지 (kJ)</text>
      <rect x="${bx - 6}" y="${by}" width="${bars.length * (bw + 12) + 2}" height="${bh}" fill="none" stroke="currentColor" stroke-opacity="0.15"/>
      ${bars.map(([lb, e, col], i) => `
        <rect x="${bx + i * (bw + 12)}" y="${by + bh - H(e)}" width="${bw}" height="${H(e)}" fill="${col}" fill-opacity="0.85"/>
        <text x="${bx + i * (bw + 12) + bw / 2}" y="${by + bh + 16}" text-anchor="middle" font-size="11" fill="currentColor">${lb}</text>
        <text x="${bx + i * (bw + 12) + bw / 2}" y="${by + bh - H(e) - 5}" text-anchor="middle" font-size="9" font-family="JetBrains Mono" fill="currentColor">${(e / 1000).toFixed(0)}</text>`).join('')}
      <text x="${bx}" y="${by + bh + 36}" font-size="11" fill="currentColor">합계 ${(E0 / 1000).toFixed(0)} kJ 일정</text>
    `);
    return {
      cond: `출발 ${p.h0} m · ${p.friction ? `μ = ${p.mu.toFixed(2)}` : '마찰 없음'}`,
      svg,
      metrics: [
        { label: '위치 에너지', value: `${(pe / 1000).toFixed(1)} kJ`, color: 'indigo' },
        { label: '운동 에너지', value: `${(cur.ke / 1000).toFixed(1)} kJ`, color: 'teal' },
        { label: '열로 바뀐 에너지', value: `${(cur.heat / 1000).toFixed(1)} kJ`, color: 'amber' },
        { label: '마찰 없을 때 바닥 속력', value: `${Math.sqrt(2 * G * p.h0).toFixed(1)} m/s`, color: 'rose' },
      ],
    };
  },
};
