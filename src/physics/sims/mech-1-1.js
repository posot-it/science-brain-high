import { slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 역학 Ⅰ-1. 포물선 운동 다중 섬광 사진
const G = 9.8;

function calc(p) {
  const th = (p.angle * Math.PI) / 180;
  const vx = p.v0 * Math.cos(th), vy = p.v0 * Math.sin(th);
  // y(t) = h0 + vy t − ½ g t² = 0
  const T = (vy + Math.sqrt(vy * vy + 2 * G * p.h0)) / G;
  const H = p.h0 + (vy * vy) / (2 * G);
  return { vx, vy, T, H, R: vx * T, tTop: vy / G };
}

export default {
  id: 'mech-1-1',
  defaults: { v0: 15, angle: 45, h0: 0, strobe: 0.2, drop: false },
  animated: true,
  meta: {
    tags: ['운동의 독립성', '최고점·도달 거리', '다중 섬광'],
    subtitle: '비스듬히 또는 수평으로 던진 물체의 궤도를 일정한 시간 간격으로 찍은 다중 섬광 사진',
    presets: [
      { label: '45°로 던지기 (가장 멀리)', values: { v0: 15, angle: 45, h0: 0, drop: false } },
      { label: '수평으로 던지기 vs 자유 낙하', values: { v0: 10, angle: 0, h0: 20, drop: true } },
      { label: '30°와 60° 비교 (같은 거리)', values: { v0: 15, angle: 60, h0: 0, drop: false } },
    ],
    summary: [
      '포물선 운동은 수평 방향의 등속 직선 운동(vx = v₀cos θ 일정)과 연직 방향의 등가속도 운동(가속도 g, 아래 방향)이 합쳐진 운동입니다.',
      '수평으로 던진 물체와 같은 높이에서 가만히 떨어뜨린 물체는 연직 방향 운동이 같아서 동시에 땅에 닿습니다.',
      '최고점에서는 연직 속도가 0이고 수평 속도만 남습니다. 지면에서 던질 때 수평 도달 거리 R = v₀² sin 2θ / g 이므로 45°에서 가장 멀리 가고, 30°와 60°처럼 합이 90°인 두 각도는 도달 거리가 같습니다.',
    ],
    quizzes: [
      {
        q: '포물선 운동하는 물체의 최고점에서 속도는?',
        options: ['0이다', '수평 성분만 남는다', '연직 성분만 남는다'],
        answer: 1,
        exp: '최고점에서 연직 속도는 0이 되지만 수평 속도 v₀cos θ는 그대로 남습니다.',
      },
      {
        q: '같은 높이에서 공 A는 수평으로 던지고 공 B는 가만히 놓았습니다. 바닥에 먼저 닿는 공은? (공기 저항 무시)',
        options: ['A', 'B', '동시에 닿는다'],
        answer: 2,
        exp: '두 공의 연직 방향 운동은 모두 처음 속도 0인 자유 낙하로 같기 때문에 동시에 닿습니다.',
      },
      {
        q: '지면에서 같은 속력으로 던질 때 수평 도달 거리가 가장 긴 각도는?',
        options: ['30°', '45°', '60°'],
        answer: 1,
        exp: 'R = v₀² sin 2θ / g이고 sin 2θ가 최대인 θ = 45°에서 가장 멉니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M6 62H114" stroke="#64748B"/><circle cx="12" cy="60" r="3" fill="#3730A3"/><circle cx="28" cy="38" r="3" fill="#3730A3"/><circle cx="44" cy="24" r="3" fill="#3730A3"/><circle cx="60" cy="19" r="3" fill="#3730A3"/><circle cx="76" cy="24" r="3" fill="#3730A3"/><circle cx="92" cy="38" r="3" fill="#3730A3"/><circle cx="108" cy="60" r="3" fill="#3730A3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'v0', '처음 속력 v₀', { min: 5, max: 30, step: 1, value: p.v0, unit: 'm/s' })}
      ${slider(this.id, 'angle', '던지는 각도 θ', { min: 0, max: 85, step: 5, value: p.angle, unit: '°' })}
      ${slider(this.id, 'h0', '던지는 높이', { min: 0, max: 30, step: 5, value: p.h0, unit: 'm' })}
      ${slider(this.id, 'strobe', '섬광 간격', { min: 0.1, max: 0.5, step: 0.05, value: p.strobe, unit: 's', fmt: (v) => v.toFixed(2) })}
      ${toggle(this.id, 'drop', '같은 높이에서 자유 낙하 공 함께 보기', p.drop)}
      ${note('공기 저항은 무시하고 g = 9.8 m/s²입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    const loop = c.T + 1.2;
    const tt = Math.min(c.T, t % loop);
    const W = 560, Hpx = 240, ox = 50, oy = 300;
    const sc = Math.min(W / Math.max(c.R, 5), Hpx / Math.max(c.H, 3));
    const X = (x) => ox + x * sc, Y = (y) => oy - y * sc;
    const posAt = (s) => [c.vx * s, p.h0 + c.vy * s - 0.5 * G * s * s];
    let path = '';
    for (let i = 0; i <= 60; i++) { const [x, y] = posAt((c.T * i) / 60); path += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; }
    const flashes = [];
    for (let s = 0; s <= tt + 1e-9; s += p.strobe) {
      const [x, y] = posAt(s);
      flashes.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="#3730A3" fill-opacity="0.35"/>`);
      if (p.drop) flashes.push(`<circle cx="${X(0) - 18}" cy="${Y(p.h0 - 0.5 * G * s * s)}" r="6" fill="#D97706" fill-opacity="0.35"/><line x1="${X(0) - 10}" y1="${Y(p.h0 - 0.5 * G * s * s)}" x2="${X(x)}" y2="${Y(y)}" stroke="#94A3B8" stroke-dasharray="2 3" stroke-opacity="0.6"/>`);
    }
    const [bx, by] = posAt(tt);
    const vyNow = c.vy - G * tt;
    const k = 3; // 1 m/s = 3 px
    const arrow = (x1, y1, dx, dy, col) => {
      const len = Math.hypot(dx, dy);
      if (len < 2) return '';
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      return `<line x1="${x1}" y1="${y1}" x2="${x1 + dx}" y2="${y1 + dy}" stroke="${col}" stroke-width="2.4"/><path d="M${x1 + dx} ${y1 + dy}l-8 -4v8z" transform="rotate(${ang} ${x1 + dx} ${y1 + dy})" fill="${col}"/>`;
    };
    const dropY = p.h0 - 0.5 * G * tt * tt;

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">t = ${tt.toFixed(2)} s · 섬광 ${p.strobe.toFixed(2)} s 간격</text>
      <line x1="20" y1="${oy}" x2="630" y2="${oy}" stroke="#64748B" stroke-width="2"/>
      ${p.h0 > 0 ? `<rect x="${X(0) - 30}" y="${Y(p.h0)}" width="30" height="${oy - Y(p.h0)}" fill="#CBD5E1"/>` : ''}
      <path d="${path}" stroke="#3730A3" stroke-opacity="0.35" stroke-dasharray="4 4" fill="none"/>
      ${flashes.join('')}
      ${p.drop ? `<circle cx="${X(0) - 18}" cy="${Y(Math.max(0, dropY))}" r="7" fill="#D97706"/>` : ''}
      <circle cx="${X(bx)}" cy="${Y(by)}" r="8" fill="#3730A3"/>
      ${arrow(X(bx), Y(by), c.vx * k, 0, '#0284C7')}
      ${arrow(X(bx), Y(by), 0, -vyNow * k, '#BE185D')}
      <line x1="${X(c.vx * c.tTop)}" y1="${Y(c.H)}" x2="${X(c.vx * c.tTop)}" y2="${oy}" stroke="#BE185D" stroke-opacity="${c.tTop > 0 ? 0.35 : 0}" stroke-dasharray="3 3"/>
      <text x="460" y="26" font-size="11" fill="#0284C7">→ 수평 속도 ${c.vx.toFixed(1)} m/s (일정)</text>
      <text x="460" y="44" font-size="11" fill="#BE185D">↑ 연직 속도 ${vyNow.toFixed(1)} m/s</text>
      <text x="${X(c.R)}" y="${oy + 18}" text-anchor="end" font-size="11" font-weight="700" fill="currentColor">R = ${c.R.toFixed(1)} m</text>
    `);
    return {
      cond: `v₀ = ${p.v0} m/s · θ = ${p.angle}° · 높이 ${p.h0} m`,
      svg,
      metrics: [
        { label: '최고점 높이', value: `${c.H.toFixed(1)} m`, color: 'rose' },
        { label: '수평 도달 거리', value: `${c.R.toFixed(1)} m`, color: 'indigo' },
        { label: '비행 시간', value: `${c.T.toFixed(2)} s`, color: 'teal' },
        { label: '최고점 속력', value: `${c.vx.toFixed(1)} m/s`, color: 'dark' },
      ],
    };
  },
};
