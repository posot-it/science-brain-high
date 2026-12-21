import { slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 전자기 Ⅰ-1. 전기장과 등전위선 (두 점전하)
const K = 9e9;
const PX = 10; // 1 cm = 10 px
const OX = 230, OY = 170;

function charges(p) {
  return [
    { q: p.q1, x: OX - (p.d / 2) * PX, y: OY },
    { q: p.q2, x: OX + (p.d / 2) * PX, y: OY },
  ].filter((c) => c.q !== 0);
}
// 화면 좌표(px)에서 전기장 (N/C)과 전위 (V)
function fieldAt(cs, x, y) {
  let Ex = 0, Ey = 0, V = 0;
  for (const c of cs) {
    const dx = (x - c.x) / PX / 100, dy = (y - c.y) / PX / 100; // m
    const r2 = dx * dx + dy * dy + 1e-8, r = Math.sqrt(r2);
    const E = (K * c.q * 1e-9) / r2; // q: nC
    Ex += (E * dx) / r; Ey += (E * dy) / r;
    V += (K * c.q * 1e-9) / r;
  }
  return { Ex, Ey, V };
}

function heat(V) {
  const s = V / (Math.abs(V) + 600);
  return s >= 0 ? `rgba(190,24,93,${(s * 0.45).toFixed(2)})` : `rgba(2,132,199,${(-s * 0.45).toFixed(2)})`;
}

export default {
  id: 'em-1-1',
  defaults: { q1: 2, q2: -2, d: 16, px: 0, py: 6, lines: true },
  meta: {
    tags: ['전기력선', '등전위선', '전위와 전기장'],
    subtitle: '두 점전하가 만드는 전기장(전기력선)과 전위(색·등전위선)를 한 화면에서 보기',
    presets: [
      { label: '+ 와 − (전기 쌍극자)', values: { q1: 2, q2: -2 } },
      { label: '+ 와 + (가운데 E = 0)', values: { q1: 2, q2: 2, px: 0, py: 0 } },
      { label: '+3 와 −1', values: { q1: 3, q2: -1 } },
    ],
    summary: [
      '전기장은 단위 양전하가 받는 전기력이고, 전기력선은 (+)전하에서 나와 (−)전하로 들어가며 촘촘할수록 전기장이 셉니다. 전기력선은 서로 교차하지 않습니다.',
      '전위는 단위 양전하가 가진 전기적 위치 에너지로, 점전하의 전위는 V = kq / r 입니다. 전위가 같은 점을 이은 선이 등전위선입니다.',
      '전기력선은 등전위선과 항상 수직이고 전위가 높은 곳에서 낮은 곳을 향합니다. 등전위선을 따라 전하를 옮길 때 전기력이 하는 일은 0입니다.',
    ],
    quizzes: [
      {
        q: '전기력선에 대한 설명으로 옳은 것은?',
        options: ['(−)전하에서 나와 (+)전하로 들어간다', '서로 교차할 수 있다', '등전위선과 수직이다'],
        answer: 2,
        exp: '전기력선은 (+)에서 (−)로 향하고 교차하지 않으며 등전위선과 항상 수직입니다.',
      },
      {
        q: '크기가 같은 두 양(+)전하의 한가운데 점에서 전기장은?',
        options: ['0이다', '오른쪽을 향한다', '두 전하 쪽을 향한다'],
        answer: 0,
        exp: '두 전하가 만드는 전기장의 크기가 같고 방향이 반대라서 합이 0입니다. 하지만 전위는 0이 아닙니다.',
      },
      {
        q: '같은 등전위선 위의 두 점 사이로 전하를 옮길 때 전기력이 한 일은?',
        options: ['0이다', '전하량에 비례한다', '거리에 비례한다'],
        answer: 0,
        exp: '전위차가 0이므로 W = qΔV = 0입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="36" cy="36" r="7" fill="#BE185D"/><circle cx="84" cy="36" r="7" fill="#0284C7"/><path d="M43 36H77M40 30C52 14 68 14 80 30M40 42C52 58 68 58 80 42" stroke="#3730A3" stroke-width="1.4"/><circle cx="36" cy="36" r="16" stroke="#BE185D" stroke-dasharray="2 3"/><circle cx="84" cy="36" r="16" stroke="#0284C7" stroke-dasharray="2 3"/></svg>`,
  },

  controls(p) {
    const f = (v) => (v > 0 ? `+${v}` : `${v}`);
    return `
      ${slider(this.id, 'q1', '왼쪽 전하 q₁', { min: -3, max: 3, step: 1, value: p.q1, unit: 'nC', fmt: f })}
      ${slider(this.id, 'q2', '오른쪽 전하 q₂', { min: -3, max: 3, step: 1, value: p.q2, unit: 'nC', fmt: f })}
      ${slider(this.id, 'd', '두 전하 사이 거리', { min: 8, max: 30, step: 2, value: p.d, unit: 'cm' })}
      ${slider(this.id, 'px', '측정점 P 가로 위치', { min: -20, max: 20, step: 1, value: p.px, unit: 'cm' })}
      ${slider(this.id, 'py', '측정점 P 세로 위치', { min: -14, max: 14, step: 1, value: p.py, unit: 'cm' })}
      ${toggle(this.id, 'lines', '전기력선 보기', p.lines)}
      ${note('바탕색: 빨강일수록 전위가 높고(+), 파랑일수록 낮습니다(−). 점선은 등전위선입니다.', 'slate')}
    `;
  },

  render(p) {
    const cs = charges(p);
    const W0 = 20, W1 = 440, H0 = 20, H1 = 320;
    // 전위 바탕색 (격자 칸) + 등전위선 (마칭 스퀘어로 같은 전위를 잇는 선)
    const step = 8;
    const nx = Math.round((W1 - W0) / step), ny = Math.round((H1 - H0) / step);
    const grid = [];
    for (let i = 0; i <= nx; i++) { grid.push([]); for (let j = 0; j <= ny; j++) grid[i].push(fieldAt(cs, W0 + i * step, H0 + j * step).V); }
    let cells = '';
    for (let i = 0; i < nx; i += 2) for (let j = 0; j < ny; j += 2) cells += `<rect x="${W0 + i * step}" y="${H0 + j * step}" width="${step * 2}" height="${step * 2}" fill="${heat(grid[i + 1][j + 1])}"/>`;
    const LEVELS = [-3000, -1500, -800, -400, -200, 200, 400, 800, 1500, 3000];
    let iso = '';
    for (const lv of LEVELS) {
      let d = '';
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const c = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
        const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        const hits = [];
        for (let k = 0; k < 4; k++) {
          const a = c[k], b = c[(k + 1) % 4];
          if ((a - lv) * (b - lv) < 0) {
            const f = (lv - a) / (b - a);
            const [x0, y0] = P[k], [x1, y1] = P[(k + 1) % 4];
            hits.push([W0 + (x0 + (x1 - x0) * f) * step, H0 + (y0 + (y1 - y0) * f) * step]);
          }
        }
        if (hits.length >= 2) d += `M${hits[0][0].toFixed(1)} ${hits[0][1].toFixed(1)}L${hits[1][0].toFixed(1)} ${hits[1][1].toFixed(1)}`;
        if (hits.length === 4) d += `M${hits[2][0].toFixed(1)} ${hits[2][1].toFixed(1)}L${hits[3][0].toFixed(1)} ${hits[3][1].toFixed(1)}`;
      }
      if (d) iso += `<path d="${d}" stroke="#334155" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="3 2" fill="none"/>`;
    }
    cells += iso;
    // 전기력선: 양전하(없으면 음전하에서 거꾸로)에서 출발해 따라가기
    let lines = '';
    if (p.lines && cs.length) {
      const pos = cs.filter((c) => c.q > 0);
      const starts = pos.length ? pos : cs;
      const sign = pos.length ? 1 : -1;
      for (const c of starts) {
        const n = 6 * Math.abs(c.q);
        for (let k = 0; k < n; k++) {
          const a = (2 * Math.PI * (k + 0.5)) / n;
          let x = c.x + 10 * Math.cos(a), y = c.y + 10 * Math.sin(a);
          let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
          for (let s = 0; s < 400; s++) {
            const { Ex, Ey } = fieldAt(cs, x, y);
            const m = Math.hypot(Ex, Ey) || 1;
            x += (sign * 4 * Ex) / m; y += (sign * 4 * Ey) / m;
            if (x < W0 || x > W1 || y < H0 || y > H1) break;
            if (cs.some((o) => o !== c && Math.hypot(x - o.x, y - o.y) < 8)) { d += `L${x.toFixed(1)} ${y.toFixed(1)}`; break; }
            if (s % 2 === 0) d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
          }
          lines += `<path d="${d}" stroke="#1E1B4B" stroke-opacity="0.6" stroke-width="1.2" fill="none"/>`;
        }
      }
    }
    const P = [OX + p.px * PX, OY - p.py * PX];
    const F = fieldAt(cs, P[0], P[1]);
    const Emag = Math.hypot(F.Ex, F.Ey);
    const eLen = Emag < 1 ? 0 : Math.min(60, 10 + Math.log10(Emag) * 9);
    const ex = P[0] + (F.Ex / (Emag || 1)) * eLen, ey = P[1] + (F.Ey / (Emag || 1)) * eLen;
    const ang = (Math.atan2(F.Ey, F.Ex) * 180) / Math.PI;
    const chargeSvg = cs.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="${9 + Math.abs(c.q) * 2}" fill="${c.q > 0 ? '#BE185D' : '#0284C7'}" stroke="#fff" stroke-width="2"/><text x="${c.x}" y="${c.y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${c.q > 0 ? '+' : '−'}</text>`).join('');

    const svg = stageSvg(`
      <defs><clipPath id="em11"><rect x="${W0}" y="${H0}" width="${W1 - W0}" height="${H1 - H0}"/></clipPath></defs>
      <g clip-path="url(#em11)">${cells}${lines}</g>
      <rect x="${W0}" y="${H0}" width="${W1 - W0}" height="${H1 - H0}" fill="none" stroke="#94A3B8"/>
      ${chargeSvg}
      ${eLen ? `<line x1="${P[0]}" y1="${P[1]}" x2="${ex}" y2="${ey}" stroke="#F59E0B" stroke-width="3"/><path d="M${ex} ${ey}l-9 -5v10z" transform="rotate(${ang} ${ex} ${ey})" fill="#F59E0B"/>` : ''}
      <circle cx="${P[0]}" cy="${P[1]}" r="5" fill="#F59E0B" stroke="#fff" stroke-width="1.5"/>
      <text x="${P[0] + 8}" y="${P[1] - 8}" font-size="11" font-weight="800" fill="#0F172A">P</text>
      <rect x="460" y="40" width="160" height="150" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="472" y="64" font-size="11" fill="currentColor" fill-opacity="0.75">점 P의 전기장 E</text>
      <text x="472" y="86" font-size="15" font-weight="800" font-family="JetBrains Mono" fill="#D97706">${Emag >= 1e4 ? (Emag / 1000).toFixed(1) + ' kN/C' : Emag.toFixed(0) + ' N/C'}</text>
      <text x="472" y="118" font-size="11" fill="currentColor" fill-opacity="0.75">점 P의 전위 V</text>
      <text x="472" y="140" font-size="15" font-weight="800" font-family="JetBrains Mono" fill="${F.V >= 0 ? '#BE185D' : '#0284C7'}">${F.V.toFixed(0)} V</text>
      <text x="472" y="172" font-size="10" fill="currentColor" fill-opacity="0.7">1 nC = 10⁻⁹ C</text>
    `);
    return {
      cond: `q₁ = ${p.q1} nC · q₂ = ${p.q2} nC · d = ${p.d} cm`,
      svg,
      metrics: [
        { label: 'P의 전기장 세기', value: Emag >= 1e4 ? `${(Emag / 1000).toFixed(1)} kN/C` : `${Emag.toFixed(0)} N/C`, color: 'amber' },
        { label: 'P의 전위', value: `${F.V.toFixed(0)} V`, color: 'rose' },
        { label: '전기장 방향', value: Emag < 1 ? '없음' : `${(-ang).toFixed(0)}°`, color: 'indigo' },
        { label: '+1 nC을 P에 둘 때 힘', value: `${(Emag * 1e-9 * 1e6).toFixed(1)} μN`, color: 'teal' },
      ],
    };
  },
};
