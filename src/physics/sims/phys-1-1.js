import { slider, toggle, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물리 Ⅰ-1. 뉴턴 운동 법칙과 가속도 (수레를 일정한 힘으로 당기기)
const G = 9.8;
const T_LOOP = 4; // 그림은 4초마다 처음부터 다시

function calc(p) {
  const fric = p.friction ? p.mu * p.m * G : 0;
  const net = Math.max(0, p.F - fric);
  const a = net / p.m;
  return { fric: Math.min(fric, p.F), net, a };
}

export default {
  id: 'phys-1-1',
  defaults: { F: 10, m: 2, friction: false, mu: 0.2 },
  animated: true,
  meta: {
    tags: ['F = ma', '마찰력', '속도-시간 그래프'],
    subtitle: '수레를 일정한 힘으로 당길 때 질량·힘·마찰에 따른 가속도 변화',
    presets: [
      { label: '힘 2배 → 가속도 2배', values: { F: 20, m: 2, friction: false } },
      { label: '질량 2배 → 가속도 절반', values: { F: 10, m: 4, friction: false } },
      { label: '마찰이 힘보다 큼 (정지)', values: { F: 6, m: 4, friction: true, mu: 0.3 } },
    ],
    summary: [
      '물체에 작용하는 알짜힘이 0이면 정지한 물체는 계속 정지하고, 움직이던 물체는 등속 직선 운동을 합니다(관성 법칙).',
      '알짜힘이 있으면 가속도는 알짜힘에 비례하고 질량에 반비례합니다: a = F알짜 / m (가속도 법칙).',
      '마찰력은 운동을 방해하는 방향으로 작용하므로 알짜힘 = 당기는 힘 − 마찰력이고, 속도-시간 그래프의 기울기가 가속도입니다.',
    ],
    quizzes: [
      {
        q: '마찰이 없는 수평면에서 질량 2 kg인 수레를 10 N으로 당길 때 가속도는?',
        options: ['2 m/s²', '5 m/s²', '20 m/s²'],
        answer: 1,
        exp: 'a = F / m = 10 N ÷ 2 kg = 5 m/s²입니다.',
      },
      {
        q: '당기는 힘은 그대로 두고 수레의 질량만 2배로 늘리면 가속도는?',
        options: ['2배가 된다', '변하지 않는다', '절반이 된다'],
        answer: 2,
        exp: '가속도는 질량에 반비례하므로 질량이 2배가 되면 가속도는 1/2배가 됩니다.',
      },
      {
        q: '속도-시간 그래프에서 직선의 기울기가 나타내는 물리량은?',
        options: ['이동 거리', '가속도', '힘'],
        answer: 1,
        exp: '속도-시간 그래프의 기울기는 가속도이고, 그래프 아래 넓이는 이동 거리입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M8 54H112" stroke="#64748B" stroke-width="1.5"/><rect x="26" y="34" width="30" height="16" rx="3" fill="#3730A3" fill-opacity="0.85"/><circle cx="33" cy="52" r="3" fill="#334155"/><circle cx="49" cy="52" r="3" fill="#334155"/><path d="M58 42H92" stroke="#BE185D" stroke-width="2.4"/><path d="M92 42l-6-4v8z" fill="#BE185D"/><path d="M74 20l24-12" stroke="#0284C7" stroke-width="1.6"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'F', '당기는 힘 F', { min: 0, max: 30, step: 1, value: p.F, unit: 'N' })}
      ${slider(this.id, 'm', '수레 질량 m', { min: 1, max: 10, step: 0.5, value: p.m, unit: 'kg', fmt: (v) => v.toFixed(1) })}
      ${toggle(this.id, 'friction', '바닥 마찰 켜기', p.friction)}
      ${p.friction ? slider(this.id, 'mu', '운동 마찰 계수 μ', { min: 0.05, max: 0.6, step: 0.05, value: p.mu, fmt: (v) => v.toFixed(2) }) : ''}
      ${note('중력 가속도 g = 9.8 m/s². 그림은 출발 뒤 4초 동안을 되풀이해서 보여 줍니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const { fric, net, a } = calc(p);
    const tt = t % T_LOOP;
    const dist = 0.5 * a * tt * tt; // m
    const maxDist = 0.5 * a * T_LOOP * T_LOOP;
    const scale = maxDist > 0 ? Math.min(40, 300 / maxDist) : 40;
    const cartX = 40 + dist * scale;
    const v = a * tt;

    // 힘 화살표 길이: 1 N = 4 px (최대 120 px)
    const fLen = Math.min(120, p.F * 4);
    const frLen = Math.min(120, fric * 4);
    const cartW = 50 + p.m * 4;
    const y0 = 110;

    // 속도-시간 그래프
    const gx = 410, gy = 90, gw = 200, gh = 170;
    const vMax = 40; // 그래프 세로 끝 (m/s)
    const tEnd = a > 0 ? Math.min(T_LOOP, vMax / a) : T_LOOP;
    const X = (s) => gx + (s / T_LOOP) * gw;
    const Y = (vv) => gy + gh - Math.min(1, vv / vMax) * gh;
    const line = [[X(0), Y(0)], [X(tEnd), Y(a * tEnd)]];

    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">수평면 위의 수레 · 출발 뒤 ${tt.toFixed(1)} s</text>
      <rect x="20" y="${y0 + 30}" width="360" height="10" fill="${p.friction ? '#A8A29E' : '#CBD5E1'}" />
      ${p.friction ? Array.from({ length: 24 }, (_, i) => `<path d="M${24 + i * 15} ${y0 + 40}l6 8" stroke="#78716C" stroke-width="1"/>`).join('') : ''}
      <g transform="translate(${Math.min(cartX, 360 - cartW)} 0)">
        <rect x="0" y="${y0 - 14}" width="${cartW}" height="38" rx="6" fill="#3730A3" fill-opacity="0.9"/>
        <text x="${cartW / 2}" y="${y0 + 10}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${p.m.toFixed(1)} kg</text>
        <circle cx="12" cy="${y0 + 26}" r="7" fill="#1E293B"/><circle cx="${cartW - 12}" cy="${y0 + 26}" r="7" fill="#1E293B"/>
        ${p.F > 0 ? `<line x1="${cartW}" y1="${y0 + 4}" x2="${cartW + fLen}" y2="${y0 + 4}" stroke="#BE185D" stroke-width="4"/><path d="M${cartW + fLen + 8} ${y0 + 4}l-10 -6v12z" fill="#BE185D"/>
        <text x="${cartW + 6}" y="${y0 - 6}" font-size="11" font-weight="700" fill="#BE185D">F = ${p.F} N</text>` : ''}
        ${frLen > 0 ? `<line x1="0" y1="${y0 + 18}" x2="${-frLen}" y2="${y0 + 18}" stroke="#D97706" stroke-width="4"/><path d="M${-frLen - 8} ${y0 + 18}l10 -6v12z" fill="#D97706"/>
        <text x="${-frLen}" y="${y0 + 40}" font-size="11" font-weight="700" fill="#D97706">마찰 ${fric.toFixed(1)} N</text>` : ''}
      </g>
      <text x="20" y="220" font-size="12" fill="currentColor">알짜힘 = ${p.F} − ${fric.toFixed(1)} = <tspan font-weight="800" fill="#3730A3">${net.toFixed(1)} N</tspan></text>
      <text x="20" y="244" font-size="12" fill="currentColor">가속도 a = ${net.toFixed(1)} ÷ ${p.m.toFixed(1)} = <tspan font-weight="800" fill="#3730A3">${a.toFixed(2)} m/s²</tspan></text>
      <text x="20" y="268" font-size="12" fill="currentColor">지금 속도 v = a t = <tspan font-weight="800" fill="#0284C7">${v.toFixed(2)} m/s</tspan></text>

      <text x="${gx}" y="${gy - 30}" font-size="12" font-weight="800" fill="currentColor">속도-시간 그래프</text>
      ${axes(gx, gy, gw, gh, '시간 (s)', '속도 (m/s)')}
      ${[0, 20, 40].map((vv) => `<text x="${gx - 6}" y="${Y(vv) + 4}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">${vv}</text>`).join('')}
      ${[0, 1, 2, 3, 4].map((s) => `<text x="${X(s)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${s}</text>`).join('')}
      ${polyline(line, '#3730A3', 2.4)}
      <circle cx="${X(tt)}" cy="${Y(v)}" r="5" fill="#0284C7"/>
      <text x="${gx + gw}" y="${gy - 8}" text-anchor="end" font-size="11" fill="#3730A3">기울기 = a</text>
    `);
    return {
      cond: `F = ${p.F} N · m = ${p.m.toFixed(1)} kg${p.friction ? ` · μ = ${p.mu.toFixed(2)}` : ' · 마찰 없음'}`,
      svg,
      metrics: [
        { label: '가속도 a', value: `${a.toFixed(2)} m/s²`, color: 'indigo' },
        { label: '알짜힘', value: `${net.toFixed(1)} N`, color: 'rose' },
        { label: '마찰력', value: `${fric.toFixed(1)} N`, color: 'amber' },
        { label: '4초 뒤 속도', value: `${(a * 4).toFixed(1)} m/s`, color: 'teal' },
      ],
    };
  },
};
