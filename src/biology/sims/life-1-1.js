import { choice, slider, toggle, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 생명 Ⅱ-1. 흥분의 전도와 막전위 변화
const T_MAX = 10; // ms
const POINTS = [0, 2, 4]; // 자극 지점에서의 거리 (mm)
const DRUGS = { none: '약물 없음', ttx: 'Na⁺ 통로 차단 (TTX)', tea: 'K⁺ 통로 차단 (TEA)' };

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// 자극 뒤 s ms가 지난 한 지점의 막전위(mV)와 통로 상태
function membrane(s, stim, drug) {
  const fire = stim >= 15 && drug !== 'ttx';
  if (s < 0) return { v: -70, na: 0, k: 0 };
  if (!fire) {
    const bump = Math.min(stim, 30) * Math.exp(-(((s - 0.6) / 0.5) ** 2));
    return { v: -70 + bump, na: 0, k: 0 };
  }
  const kEnd = drug === 'tea' ? 6.5 : 3;
  const na = smooth(0.5, 0.8, s) * (1 - smooth(1.2, 1.5, s));
  const k = smooth(1.0, 1.5, s) * (1 - smooth(kEnd - 0.8, kEnd, s));
  let v;
  if (s < 0.6) v = -70 + 15 * smooth(0, 0.6, s);
  else if (s < 1.2) v = -55 + 85 * smooth(0.6, 1.2, s);
  else if (drug === 'tea') v = 30 - 100 * smooth(1.2, 6.5, s);
  else if (s < 2.6) v = 30 - 110 * smooth(1.2, 2.6, s);
  else v = -80 + 10 * smooth(2.6, 4.6, s);
  return { v, na, k };
}
function phase(s, v, stim, drug) {
  if (s < 0 || (stim < 15 || drug === 'ttx')) return v > -69 ? '역치 이하 변화' : '분극';
  if (s < 1.2) return '탈분극';
  if (v < -71) return '과분극';
  if (s < (drug === 'tea' ? 6.5 : 2.6)) return '재분극';
  return '분극';
}

export default {
  id: 'life-1-1',
  defaults: { stim: 20, myelin: false, drug: 'none' },
  animated: true,
  meta: {
    tags: ['휴지 전위', '활동 전위', '역치', '도약 전도'],
    subtitle: '자극 뒤 시간에 따른 막전위 변화와 Na⁺·K⁺ 통로의 열림, 세 지점에서 흥분이 차례로 전도되는 모습',
    presets: [
      { label: '역치 이상 자극', values: { stim: 20, myelin: false, drug: 'none' } },
      { label: '역치 이하 자극', values: { stim: 10, myelin: false, drug: 'none' } },
      { label: '말이집 신경', values: { stim: 20, myelin: true, drug: 'none' } },
      { label: 'K⁺ 통로 차단', values: { stim: 20, myelin: false, drug: 'tea' } },
    ],
    summary: [
      '자극을 받지 않은 뉴런은 Na⁺-K⁺ 펌프 등으로 안쪽이 바깥보다 음(−)전하를 띠는 분극 상태(휴지 전위 약 −70 mV)입니다.',
      '역치 이상의 자극을 받으면 Na⁺ 통로가 열려 Na⁺가 세포 안으로 확산해 들어오며 탈분극이 일어나 막전위가 +30 mV 정도까지 오릅니다. 이어 Na⁺ 통로가 닫히고 K⁺ 통로가 열려 K⁺가 밖으로 나가며 재분극이 일어납니다.',
      '활동 전위는 옆 부위를 차례로 탈분극시키며 축삭을 따라 전도됩니다. 말이집 신경은 랑비에 결절에서만 활동 전위가 일어나는 도약 전도를 하므로 훨씬 빠릅니다.',
    ],
    quizzes: [
      {
        q: '탈분극이 일어날 때 주로 일어나는 이온 이동은?',
        options: ['K⁺ 유출', 'Na⁺ 유입', 'Na⁺ 유출'],
        answer: 1,
        exp: 'Na⁺ 통로가 열려 농도가 높은 세포 밖에서 안으로 Na⁺가 확산해 들어옵니다.',
      },
      {
        q: '역치보다 약한 자극을 주면?',
        options: ['작은 활동 전위가 생긴다', '활동 전위가 생기지 않는다', '활동 전위가 더 오래 간다'],
        answer: 1,
        exp: '역치 이하에서는 활동 전위가 생기지 않고, 역치 이상이면 자극 세기와 관계없이 같은 크기의 활동 전위가 생깁니다(실무율).',
      },
      {
        q: 'K⁺ 통로를 막는 약물을 처리하면 가장 크게 달라지는 구간은?',
        options: ['탈분극', '재분극', '휴지 전위 이전'],
        answer: 1,
        exp: '재분극은 K⁺가 밖으로 나가며 일어나므로 K⁺ 통로가 막히면 막전위가 늦게 내려옵니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M8 6V62H114" stroke="#64748B"/><path d="M8 50H30L38 44L46 10L56 56L66 52H112" stroke="#047857" stroke-width="2"/><path d="M8 44H112" stroke="#D97706" stroke-dasharray="3 3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'stim', '자극 세기 (막전위를 올리는 양)', { min: 0, max: 30, step: 1, value: p.stim, unit: 'mV' })}
      ${toggle(this.id, 'myelin', '말이집 신경 (도약 전도)', p.myelin)}
      ${choice(this.id, 'drug', '약물 처리', Object.entries(DRUGS).map(([value, label]) => ({ value, label })), p.drug, 3)}
      ${note('역치는 −55 mV입니다(자극 15 mV 이상). 지점 A에 자극을 주고 A·B·C(2 mm 간격)에서 막전위를 잽니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const speed = p.myelin ? 10 : 1; // mm/ms
    const now = ((t % 7) / 6) * T_MAX;
    const tm = Math.min(T_MAX, now);
    const gx = 56, gy = 46, gw = 330, gh = 190;
    const X = (s) => gx + (s / T_MAX) * gw;
    const Y = (v) => gy + gh - ((v + 90) / 130) * gh;
    const cols = ['#047857', '#0284C7', '#DB2777'];
    const curves = POINTS.map((d, i) => {
      const pts = [];
      for (let s = 0; s <= tm + 1e-9; s += 0.05) pts.push([X(s), Y(membrane(s - d / speed, p.stim, p.drug).v)]);
      return polyline(pts, cols[i], i === 0 ? 2.6 : 1.8);
    }).join('');
    const a = membrane(tm, p.stim, p.drug);
    const ph = phase(tm, a.v, p.stim, p.drug);
    // 막 그림 (지점 A)
    const mx = 430, my = 70;
    const ions = (open, x, col, lab, dirIn) => `
      <rect x="${x - 14}" y="${my + 40}" width="10" height="36" rx="3" fill="${col}" fill-opacity="0.85"/>
      <rect x="${x + 4}" y="${my + 40}" width="10" height="36" rx="3" fill="${col}" fill-opacity="0.85"/>
      ${open > 0.3 ? `<circle cx="${x}" cy="${dirIn ? my + 36 + open * 50 : my + 80 - open * 50}" r="5" fill="${col}"/>
        <path d="M${x} ${dirIn ? my + 28 : my + 88}V${dirIn ? my + 92 : my + 24}" stroke="${col}" stroke-dasharray="3 3"/>` : `<rect x="${x - 4}" y="${my + 40}" width="8" height="36" fill="${col}" fill-opacity="0.35"/>`}
      <text x="${x}" y="${my + 112}" text-anchor="middle" font-size="10" font-weight="700" fill="${col}">${lab} ${open > 0.3 ? '열림' : '닫힘'}</text>`;
    const outside = a.v > 0 ? '−' : '+', inside = a.v > 0 ? '+' : '−';
    // 축삭 띠
    const ax = 430, ay = 252, aw = 180;
    const strip = Array.from({ length: 36 }, (_, i) => {
      const d = (i / 35) * 5;
      const v = membrane(tm - d / speed, p.stim, p.drug).v;
      const hot = (v + 70) / 100;
      return `<rect x="${ax + i * (aw / 36)}" y="${ay}" width="${aw / 36 + 0.5}" height="16" fill="${hot > 0.1 ? '#DB2777' : '#94A3B8'}" fill-opacity="${0.25 + Math.max(0, Math.min(1, hot)) * 0.7}"/>`;
    }).join('');
    const nodes = p.myelin ? Array.from({ length: 6 }, (_, i) => `<rect x="${ax + i * 36 + 4}" y="${ay - 4}" width="28" height="24" rx="8" fill="#FDE68A" fill-opacity="0.55"/>`).join('') : '';
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${tm.toFixed(1)} ms · 지점 A: <tspan fill="#BE185D">${ph}</tspan></text>
      ${axes(gx, gy, gw, gh, '자극 뒤 시간 (ms)', '막전위 (mV)')}
      ${[30, 0, -55, -70].map((v) => `<text x="${gx - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.7">${v}</text>`).join('')}
      <line x1="${gx}" y1="${Y(-55)}" x2="${gx + gw}" y2="${Y(-55)}" stroke="#D97706" stroke-dasharray="4 3"/>
      <text x="${gx + gw}" y="${Y(-55) - 4}" text-anchor="end" font-size="9" fill="#D97706">역치</text>
      <line x1="${gx}" y1="${Y(-70)}" x2="${gx + gw}" y2="${Y(-70)}" stroke="currentColor" stroke-opacity="0.2"/>
      ${[0, 5, 10].map((s) => `<text x="${X(s)}" y="${gy + gh + 14}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">${s}</text>`).join('')}
      ${curves}
      ${POINTS.map((d, i) => `<rect x="${gx + 8 + i * 70}" y="${gy + gh + 34}" width="10" height="10" rx="2" fill="${cols[i]}"/><text x="${gx + 22 + i * 70}" y="${gy + gh + 43}" font-size="10" fill="currentColor">${'ABC'[i]} (${d} mm)</text>`).join('')}
      <text x="${mx - 10}" y="${my - 14}" font-size="11" font-weight="700" fill="currentColor">지점 A의 세포막</text>
      <text x="${mx - 10}" y="${my + 4}" font-size="10" fill="currentColor" fill-opacity="0.7">세포 밖 (${outside})</text>
      <rect x="${mx - 10}" y="${my + 40}" width="190" height="36" fill="#FDE68A" fill-opacity="0.5"/>
      ${ions(a.na, mx + 40, '#0284C7', 'Na⁺', true)}
      ${ions(a.k, mx + 130, '#7C3AED', 'K⁺', false)}
      <text x="${mx - 10}" y="${my + 132}" font-size="10" fill="currentColor" fill-opacity="0.7">세포 안 (${inside})</text>
      <text x="${ax}" y="${ay - 12}" font-size="10" fill="currentColor" fill-opacity="0.75">축삭을 따라 흥분 전도 (분홍 = 탈분극) →</text>
      ${nodes}${strip}
      <text x="${ax}" y="${ay + 30}" font-size="9" fill="currentColor" fill-opacity="0.6">A</text>
      <text x="${ax + aw}" y="${ay + 30}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.6">5 mm</text>
    `);
    return {
      cond: `자극 ${p.stim} mV · ${p.myelin ? '말이집' : '민말이집'} · ${DRUGS[p.drug]}`,
      svg,
      metrics: [
        { label: '지점 A 막전위', value: `${a.v.toFixed(0)} mV`, color: 'rose' },
        { label: '상태', value: ph, color: 'teal' },
        { label: '전도 속도', value: `${speed} m/s`, color: 'indigo' },
        { label: 'C에 도달하는 시간', value: p.stim >= 15 && p.drug !== 'ttx' ? `${(4 / speed).toFixed(1)} ms 뒤` : '전도 안 됨', color: 'amber' },
      ],
    };
  },
};
