import { slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 역학 Ⅰ-2. 등속 원운동과 구심력
function calc(p) {
  const a = (p.v * p.v) / p.r;
  return { a, F: p.m * a, T: (2 * Math.PI * p.r) / p.v, w: p.v / p.r };
}

export default {
  id: 'mech-1-2',
  defaults: { r: 1.5, v: 4, m: 1, cut: false },
  animated: true,
  meta: {
    tags: ['구심 가속도', '구심력', '주기'],
    subtitle: '줄에 매달려 원운동하는 물체의 속도·구심력 방향과 줄이 끊어진 뒤의 운동',
    presets: [
      { label: '속력 2배 → 구심력 4배', values: { r: 1.5, v: 8, m: 1, cut: false } },
      { label: '반지름 2배 → 구심력 1/2', values: { r: 3, v: 4, m: 1, cut: false } },
      { label: '줄 끊기', values: { cut: true } },
    ],
    summary: [
      '등속 원운동은 속력은 일정하지만 운동 방향이 계속 바뀌는 가속도 운동이며, 속도는 원의 접선 방향입니다.',
      '가속도와 알짜힘은 항상 원의 중심을 향합니다. 구심 가속도 a = v²/r, 구심력 F = mv²/r 입니다.',
      '주기 T = 2πr / v 이고, 구심력이 사라지면(줄이 끊어지면) 물체는 그 순간의 접선 방향으로 등속 직선 운동합니다.',
    ],
    quizzes: [
      {
        q: '반지름은 그대로 두고 속력만 2배로 하면 필요한 구심력은?',
        options: ['2배', '4배', '1/2배'],
        answer: 1,
        exp: 'F = mv²/r에서 v가 2배면 F는 4배입니다.',
      },
      {
        q: '등속 원운동하는 물체의 가속도 방향은?',
        options: ['접선 방향', '원의 중심 방향', '가속도가 0이다'],
        answer: 1,
        exp: '속력은 일정해도 방향이 바뀌므로 가속도가 있고, 그 방향은 원의 중심입니다.',
      },
      {
        q: '원운동하던 물체의 줄이 끊어지면 물체는?',
        options: ['원의 중심으로 간다', '바깥쪽(반지름 방향)으로 날아간다', '접선 방향으로 직선 운동한다'],
        answer: 2,
        exp: '구심력이 사라지면 관성에 따라 그 순간의 속도 방향, 즉 접선 방향으로 직선 운동합니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="60" cy="36" r="26" stroke="#94A3B8" stroke-dasharray="3 3"/><line x1="60" y1="36" x2="82" y2="22" stroke="#64748B"/><circle cx="82" cy="22" r="5" fill="#3730A3"/><path d="M82 22L96 44" stroke="#0284C7" stroke-width="2"/><path d="M82 22L70 30" stroke="#BE185D" stroke-width="2"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'r', '반지름 r', { min: 0.5, max: 3, step: 0.1, value: p.r, unit: 'm', fmt: (v) => v.toFixed(1) })}
      ${slider(this.id, 'v', '속력 v', { min: 1, max: 10, step: 0.5, value: p.v, unit: 'm/s', fmt: (v) => v.toFixed(1) })}
      ${slider(this.id, 'm', '질량 m', { min: 0.5, max: 5, step: 0.5, value: p.m, unit: 'kg', fmt: (v) => v.toFixed(1) })}
      ${toggle(this.id, 'cut', '줄 끊기', p.cut)}
      ${note('수평면 위의 원운동을 위에서 본 그림입니다 (중력은 생각하지 않음). 그림의 회전은 실제보다 느리게 보여 줍니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    const cx = 220, cy = 175;
    const R = 40 + p.r * 40;
    const speedVis = Math.min(3, c.w) * 0.8; // 보기 좋은 각속도 (rad/s)
    let x, y, ang;
    if (!p.cut) {
      ang = t * speedVis;
      x = cx + R * Math.cos(ang); y = cy - R * Math.sin(ang);
    } else {
      // 위쪽(90°)에서 줄이 끊어져 접선 방향(왼쪽)으로 날아감
      const s = t % 3;
      ang = Math.PI / 2;
      x = cx - s * R * speedVis; y = cy - R;
      if (x < 10) x = 10;
    }
    const tx = -Math.sin(ang), ty = -Math.cos(ang); // 화면 좌표 접선 (반시계)
    const vLen = 20 + p.v * 7;
    const fLen = Math.min(120, 14 + Math.sqrt(c.F) * 8);
    const head = (x2, y2, a, col) => `<path d="M${x2} ${y2}l-9 -5v10z" transform="rotate(${a} ${x2} ${y2})" fill="${col}"/>`;
    const vEnd = [x + tx * vLen, y + ty * vLen];
    const fx = (cx - x) / R, fy = (cy - y) / R;
    const fEnd = [x + fx * fLen, y + fy * fLen];

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${p.cut ? '줄이 끊어진 뒤: 접선 방향으로 등속 직선 운동' : '위에서 본 등속 원운동'}</text>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#94A3B8" stroke-dasharray="4 4"/>
      <circle cx="${cx}" cy="${cy}" r="5" fill="#64748B"/>
      ${!p.cut ? `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#64748B" stroke-width="1.6"/>` : `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R * 0.4}" stroke="#64748B" stroke-width="1.6"/>`}
      <line x1="${x}" y1="${y}" x2="${vEnd[0]}" y2="${vEnd[1]}" stroke="#0284C7" stroke-width="3"/>
      ${head(vEnd[0], vEnd[1], (Math.atan2(ty, tx) * 180) / Math.PI, '#0284C7')}
      ${!p.cut ? `<line x1="${x}" y1="${y}" x2="${fEnd[0]}" y2="${fEnd[1]}" stroke="#BE185D" stroke-width="3"/>${head(fEnd[0], fEnd[1], (Math.atan2(fy, fx) * 180) / Math.PI, '#BE185D')}` : ''}
      <circle cx="${x}" cy="${y}" r="${8 + p.m * 2}" fill="#3730A3"/>
      <text x="${cx + 8}" y="${cy + 18}" font-size="10" fill="currentColor" fill-opacity="0.7">r = ${p.r.toFixed(1)} m</text>
      <rect x="440" y="60" width="180" height="170" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="454" y="84" font-size="11" fill="#0284C7" font-weight="700">━ 속도 (접선 방향)</text>
      <text x="454" y="104" font-size="11" fill="#BE185D" font-weight="700">━ 구심력 (중심 방향)</text>
      <text x="454" y="134" font-size="11" fill="currentColor">a = v²/r = ${p.v}² ÷ ${p.r.toFixed(1)}</text>
      <text x="454" y="154" font-size="13" font-weight="800" font-family="JetBrains Mono" fill="#3730A3">${c.a.toFixed(2)} m/s²</text>
      <text x="454" y="182" font-size="11" fill="currentColor">F = m a</text>
      <text x="454" y="202" font-size="13" font-weight="800" font-family="JetBrains Mono" fill="#BE185D">${c.F.toFixed(2)} N</text>
    `);
    return {
      cond: `r = ${p.r.toFixed(1)} m · v = ${p.v} m/s · m = ${p.m} kg`,
      svg,
      metrics: [
        { label: '구심 가속도', value: `${c.a.toFixed(2)} m/s²`, color: 'indigo' },
        { label: '구심력', value: p.cut ? '0 N (끊어짐)' : `${c.F.toFixed(2)} N`, color: 'rose' },
        { label: '주기 T', value: `${c.T.toFixed(2)} s`, color: 'teal' },
        { label: '각속도 ω', value: `${c.w.toFixed(2)} rad/s`, color: 'dark' },
      ],
    };
  },
};
