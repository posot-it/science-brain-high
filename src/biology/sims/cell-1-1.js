import { choice, slider, toggle, note, stageSvg, axes, polyline, seeded } from '../../lab-kit/ui.js';

// 세포 Ⅰ-1. 세포막을 통한 물질 이동 (단순 확산 · 촉진 확산 · 능동 수송 · 삼투)
const MODES = {
  simple: { name: '단순 확산', ex: 'O₂, CO₂', color: '#0284C7' },
  facil: { name: '촉진 확산', ex: '포도당 (운반체)', color: '#D97706' },
  active: { name: '능동 수송', ex: 'Na⁺ (Na⁺-K⁺ 펌프)', color: '#BE185D' },
  osmosis: { name: '삼투', ex: '물 (적혈구)', color: '#4338CA' },
};
const T_END = 10;

// 시간에 따른 안·밖 농도 (밖은 부피가 커서 거의 일정하다고 봅니다)
function concAt(p, t) {
  const out = p.out, in0 = p.inn;
  if (p.mode === 'simple') return out + (in0 - out) * Math.exp(-0.35 * t);
  if (p.mode === 'facil') {
    // 운반체 수가 한정 → 농도 차가 커도 속도에 상한 (포화)
    let c = in0;
    for (let s = 0; s < t; s += 0.05) { const d = out - c; c += (0.9 * d / (2 + Math.abs(d))) * 0.05; }
    return c;
  }
  if (p.mode === 'active') {
    if (!p.atp) return in0;
    return Math.max(0.2, in0 - 0.6 * t); // 안 → 밖으로 퍼냄 (농도 기울기 거슬러)
  }
  return in0;
}

function osmosisState(p) {
  // 적혈구 안 0.9 % 기준. 밖이 묽으면 물이 들어감
  const diff = p.out - 0.9;
  if (Math.abs(diff) < 0.05) return { word: '등장액', scale: 1, dir: 0 };
  if (diff < 0) return { word: '저장액', scale: Math.min(1.45, 1 + -diff * 0.6), dir: 1, burst: diff < -0.6 };
  return { word: '고장액', scale: Math.max(0.65, 1 - diff * 0.18), dir: -1 };
}

export default {
  id: 'cell-1-1',
  defaults: { mode: 'simple', out: 8, inn: 2, atp: true },
  animated: true,
  meta: {
    tags: ['확산', '삼투', '능동 수송'],
    subtitle: '세포막을 사이에 둔 농도 차이와 수송 방식에 따른 물질 이동 방향과 속도',
    presets: [
      { label: '산소의 단순 확산', values: { mode: 'simple', out: 8, inn: 2 } },
      { label: 'Na⁺ 퍼내기 (ATP 필요)', values: { mode: 'active', out: 8, inn: 6, atp: true } },
      { label: '적혈구를 증류수에 넣기', values: { mode: 'osmosis', out: 0, inn: 0.9 } },
    ],
    summary: [
      '확산은 물질이 농도가 높은 곳에서 낮은 곳으로 이동하는 현상으로 에너지가 필요 없습니다. O₂·CO₂처럼 작고 극성이 없는 분자는 인지질 층을 바로 지나는 단순 확산, 포도당·이온은 막단백질(통로·운반체)을 거치는 촉진 확산으로 이동합니다.',
      '촉진 확산은 운반체 수가 한정되어 있어 농도 차가 커져도 이동 속도가 어느 이상 빨라지지 않습니다(포화).',
      '능동 수송은 ATP 에너지를 써서 농도가 낮은 곳에서 높은 곳으로 물질을 옮깁니다(Na⁺-K⁺ 펌프). 삼투는 반투과성 막을 사이에 두고 물이 용질 농도가 낮은 쪽에서 높은 쪽으로 이동하는 현상입니다.',
    ],
    quizzes: [
      {
        q: '에너지(ATP)를 써서 농도 기울기를 거슬러 물질을 옮기는 방식은?',
        options: ['단순 확산', '촉진 확산', '능동 수송'],
        answer: 2,
        exp: '능동 수송은 운반체 단백질이 ATP 에너지를 써서 저농도 → 고농도로 물질을 옮깁니다.',
      },
      {
        q: '적혈구를 증류수(저장액)에 넣으면 어떻게 될까요?',
        options: ['물이 빠져나가 쭈그러든다', '물이 들어와 부풀다가 터질 수 있다', '변화가 없다'],
        answer: 1,
        exp: '세포 밖 용질 농도가 더 낮으므로 물이 세포 안으로 들어와 부풀고, 심하면 용혈이 일어납니다.',
      },
      {
        q: '촉진 확산의 이동 속도가 어느 이상 빨라지지 않는 까닭은?',
        options: ['ATP가 부족해서', '운반체 단백질의 수가 한정되어 있어서', '물질이 막을 통과할 수 없어서'],
        answer: 1,
        exp: '모든 운반체가 일하고 있으면(포화) 농도 차가 더 커져도 속도가 늘지 않습니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="56" y="4" width="8" height="62" fill="#FDE68A"/><circle cx="20" cy="18" r="3" fill="#0284C7"/><circle cx="32" cy="40" r="3" fill="#0284C7"/><circle cx="18" cy="56" r="3" fill="#0284C7"/><circle cx="40" cy="24" r="3" fill="#0284C7"/><circle cx="86" cy="36" r="3" fill="#0284C7"/><path d="M42 50h30" stroke="#047857" stroke-width="2"/><path d="M72 50l-5-3v6z" fill="#047857"/></svg>`,
  },

  controls(p) {
    const osm = p.mode === 'osmosis';
    return `
      ${choice(this.id, 'mode', '수송 방식', Object.entries(MODES).map(([value, m]) => ({ value, label: m.name })), p.mode, 4)}
      ${osm
        ? slider(this.id, 'out', '세포 밖 소금물 농도', { min: 0, max: 3, step: 0.1, value: p.out, unit: '%', fmt: (v) => v.toFixed(1) })
        : `${slider(this.id, 'out', '세포 밖 농도', { min: 0, max: 10, step: 1, value: p.out, unit: 'mM' })}
           ${slider(this.id, 'inn', '세포 안 처음 농도', { min: 0, max: 10, step: 1, value: p.inn, unit: 'mM' })}`}
      ${p.mode === 'active' ? toggle(this.id, 'atp', 'ATP 공급', p.atp) : ''}
      ${note(osm ? '적혈구 안의 농도는 0.9 % 소금물과 같습니다.' : `${MODES[p.mode].name}: ${MODES[p.mode].ex}`, 'slate')}
    `;
  },

  render(p, t = 0) {
    const m = MODES[p.mode];
    const tt = t % (T_END + 2);
    const ts = Math.min(T_END, tt);
    if (p.mode === 'osmosis') {
      const o = osmosisState(p);
      const grow = Math.min(1, ts / 4);
      const sc = 1 + (o.scale - 1) * grow;
      const burst = o.burst && ts > 4.5;
      const waters = Array.from({ length: 16 }, (_, i) => {
        const ang = (i / 16) * 2 * Math.PI;
        const f = (seeded(i) + t * 0.6) % 1;
        const r0 = o.dir > 0 ? 150 - f * 60 : 90 + f * 60;
        if (o.dir === 0) return `<circle cx="${200 + Math.cos(ang) * (110 + 20 * Math.sin(t + i))}" cy="${170 + Math.sin(ang) * (90 + 20 * Math.sin(t + i))}" r="3" fill="#4338CA" fill-opacity="0.6"/>`;
        return `<circle cx="${200 + Math.cos(ang) * r0}" cy="${170 + Math.sin(ang) * r0 * 0.8}" r="3" fill="#4338CA" fill-opacity="0.7"/>`;
      }).join('');
      const svg = stageSvg(`
        <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${o.word} (${p.out.toFixed(1)} %) 속의 적혈구 · 물이 ${o.dir > 0 ? '세포 안으로' : o.dir < 0 ? '세포 밖으로' : '들어오고 나가는 양이 같음'}</text>
        <rect x="20" y="40" width="360" height="270" rx="14" fill="#E0F2FE" fill-opacity="${0.3 + Math.min(0.6, p.out / 5)}"/>
        ${burst
          ? `<path d="M140 150l20-20 10 30 25-25 5 35 30-10-15 30 25 15-35 5" stroke="#DC2626" stroke-width="3" fill="none"/><text x="200" y="250" text-anchor="middle" font-size="14" font-weight="800" fill="#DC2626">용혈 (세포가 터짐)</text>`
          : `<ellipse cx="200" cy="170" rx="${80 * sc}" ry="${(o.scale < 1 ? 40 : 50) * sc}" fill="#FCA5A5" stroke="#DC2626" stroke-width="2.4"/>
             ${o.scale >= 1 ? `<ellipse cx="200" cy="170" rx="${34 * sc}" ry="${16 * sc}" fill="#F87171" fill-opacity="${Math.max(0, 1.2 - sc)}"/>` : ''}`}
        ${waters}
        <rect x="410" y="60" width="210" height="170" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
        <text x="424" y="86" font-size="11" fill="currentColor">세포 안 0.9 % vs 밖 ${p.out.toFixed(1)} %</text>
        <text x="424" y="112" font-size="13" font-weight="800" fill="#4338CA">${o.word}</text>
        <text x="424" y="138" font-size="11" fill="currentColor">물은 용질 농도가</text>
        <text x="424" y="156" font-size="11" fill="currentColor">낮은 쪽 → 높은 쪽으로</text>
        <text x="424" y="190" font-size="11" fill="currentColor">세포 부피: 처음의 <tspan font-weight="800">${burst ? '터짐' : `${(sc * sc).toFixed(2)}배`}</tspan></text>
      `);
      return {
        cond: `삼투 · 밖 ${p.out.toFixed(1)} % (${o.word})`,
        svg,
        metrics: [
          { label: '용액 종류', value: o.word, color: 'indigo' },
          { label: '물의 이동', value: o.dir > 0 ? '밖 → 안' : o.dir < 0 ? '안 → 밖' : '평형', color: 'teal' },
          { label: '세포 모양', value: o.burst ? '부풀다 터짐' : o.dir > 0 ? '부풂' : o.dir < 0 ? '쭈그러듦' : '그대로', color: 'rose' },
          { label: 'ATP 필요', value: '필요 없음', color: 'dark' },
        ],
      };
    }

    const cin = concAt(p, ts);
    const memX = 230;
    const dotsSide = (n, x0, x1, seedBase) => Array.from({ length: Math.round(n * 2.2) }, (_, i) => {
      const x = x0 + seeded(seedBase + i) * (x1 - x0) + Math.sin(t * 1.3 + i) * 6;
      const y = 50 + seeded(seedBase + i + 40) * 250 + Math.cos(t * 1.1 + i) * 6;
      return `<circle cx="${x}" cy="${y}" r="4" fill="${m.color}" fill-opacity="0.8"/>`;
    }).join('');
    // 막을 지나는 입자 (방향 표시)
    const flowSign = p.mode === 'active' ? (p.atp && cin > 0.25 ? -1 : 0) : Math.sign(p.out - cin) * (Math.abs(p.out - cin) > 0.15 ? 1 : 0);
    const movers = flowSign === 0 ? '' : Array.from({ length: 4 }, (_, i) => {
      const f = (t * 0.7 + i / 4) % 1;
      const x = flowSign > 0 ? memX - 40 + f * 80 : memX + 40 - f * 80;
      const y = 80 + i * 60;
      return `<circle cx="${x}" cy="${y}" r="5" fill="${m.color}" stroke="#fff" stroke-width="1.5"/>`;
    }).join('');
    const proteins = p.mode === 'simple' ? '' : [80, 140, 200, 260].map((y) => p.mode === 'active'
      ? `<rect x="${memX - 14}" y="${y - 16}" width="28" height="32" rx="8" fill="#BE185D" fill-opacity="0.75"/>${p.atp ? `<text x="${memX + 18}" y="${y + 4}" font-size="9" font-weight="800" fill="#BE185D">ATP</text>` : ''}`
      : `<rect x="${memX - 12}" y="${y - 14}" width="24" height="28" rx="6" fill="#D97706" fill-opacity="0.7"/>`).join('');

    // 농도 그래프
    const gx = 420, gy = 70, gw = 190, gh = 170;
    const X = (s) => gx + (s / T_END) * gw;
    const Y = (c) => gy + gh - (c / 10) * gh;
    const curve = [];
    for (let s = 0; s <= T_END; s += 0.25) curve.push([X(s), Y(concAt(p, s))]);

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${m.name} · ${m.ex}</text>
      <text x="${memX - 110}" y="316" text-anchor="middle" font-size="11" fill="currentColor">세포 밖 ${p.out} mM</text>
      <text x="${memX + 90}" y="316" text-anchor="middle" font-size="11" fill="currentColor">세포 안 ${cin.toFixed(1)} mM</text>
      ${dotsSide(p.out, 30, memX - 24, 1)}
      ${dotsSide(cin, memX + 24, 380, 200)}
      <rect x="${memX - 10}" y="40" width="20" height="260" fill="#FDE68A"/>
      <line x1="${memX - 10}" y1="40" x2="${memX - 10}" y2="300" stroke="#D97706"/><line x1="${memX + 10}" y1="40" x2="${memX + 10}" y2="300" stroke="#D97706"/>
      ${proteins}
      ${movers}
      <text x="${gx}" y="${gy - 24}" font-size="12" font-weight="800" fill="currentColor">세포 안 농도 변화</text>
      ${axes(gx, gy, gw, gh, '시간', '농도 (mM)')}
      <line x1="${gx}" y1="${Y(p.out)}" x2="${gx + gw}" y2="${Y(p.out)}" stroke="#94A3B8" stroke-dasharray="4 3"/>
      <text x="${gx + gw}" y="${Y(p.out) - 4}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">세포 밖</text>
      ${polyline(curve, m.color, 2.4)}
      <circle cx="${X(ts)}" cy="${Y(cin)}" r="5" fill="${m.color}"/>
    `);
    const against = p.mode === 'active';
    return {
      cond: `${m.name} · 밖 ${p.out} mM · 안 ${p.inn} mM에서 시작`,
      svg,
      metrics: [
        { label: '지금 세포 안 농도', value: `${cin.toFixed(1)} mM`, color: 'indigo' },
        { label: '순 이동 방향', value: flowSign > 0 ? '밖 → 안' : flowSign < 0 ? '안 → 밖' : '평형 (순 이동 없음)', color: 'teal', small: true },
        { label: '농도 기울기', value: against ? '거슬러 이동' : '따라 이동', color: 'rose' },
        { label: 'ATP 필요', value: against ? '필요함' : '필요 없음', color: 'dark' },
      ],
    };
  },
};
