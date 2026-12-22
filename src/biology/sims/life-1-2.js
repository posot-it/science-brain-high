import { slider, toggle, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 생명 Ⅱ-2. 근수축과 근육 원섬유 마디
const THICK = 1.6; // 마이오신 필라멘트 길이 = A대 (μm)
const THIN = 1.0; // Z선 한쪽에서 뻗은 액틴 필라멘트 길이 (μm)

function bands(L) {
  const H = Math.max(0, Math.min(THICK, L - 2 * THIN));
  const I = Math.max(0, L - THICK);
  const overlap = Math.max(0, (THICK - H) / 2); // 한쪽에서 액틴·마이오신이 겹친 길이
  return { A: THICK, H, I, overlap };
}
// 길이-장력 관계 (겹침이 많을수록 힘이 크지만, 너무 짧으면 액틴끼리 겹쳐 힘이 줄어듦)
function tension(L) {
  if (L >= 3.6) return 0;
  if (L >= 2.2) return (3.6 - L) / 1.4;
  if (L >= 2.0) return 1;
  return Math.max(0, 1 - (2.0 - L) * 1.2);
}

export default {
  id: 'life-1-2',
  defaults: { L: 2.4, atp: true },
  meta: {
    tags: ['근육 원섬유 마디', 'A대·I대·H대', '활주설'],
    subtitle: '근육 원섬유 마디 길이를 바꾸며 A대·I대·H대의 길이와 액틴·마이오신 필라멘트가 겹친 길이 변화를 확인',
    presets: [
      { label: '이완 (3.0 μm)', values: { L: 3.0, atp: true } },
      { label: '중간 (2.4 μm)', values: { L: 2.4, atp: true } },
      { label: '수축 (2.0 μm)', values: { L: 2.0, atp: true } },
    ],
    summary: [
      '근육 원섬유는 근육 원섬유 마디가 반복된 구조입니다. 마이오신 필라멘트가 있는 곳이 A대(어둡게 보임), 액틴 필라멘트만 있는 곳이 I대(밝게 보임), A대 가운데 마이오신만 있는 곳이 H대입니다.',
      '근수축 때는 액틴 필라멘트가 마이오신 필라멘트 사이로 미끄러져 들어갑니다(활주설). 필라멘트 길이는 그대로이므로 A대 길이는 변하지 않고, I대와 H대는 짧아집니다.',
      '근수축에는 ATP와 Ca²⁺이 필요합니다. 마디가 x만큼 짧아지면 I대와 H대는 x만큼, 겹친 부분은 한쪽에서 x/2만큼 늘어납니다.',
    ],
    quizzes: [
      {
        q: '근수축이 일어날 때 길이가 변하지 않는 것은?',
        options: ['I대', 'H대', 'A대'],
        answer: 2,
        exp: 'A대는 마이오신 필라멘트 길이와 같고, 필라멘트 자체 길이는 변하지 않습니다.',
      },
      {
        q: '근육 원섬유 마디가 0.4 μm 짧아지면 H대는?',
        options: ['0.2 μm 짧아진다', '0.4 μm 짧아진다', '변하지 않는다'],
        answer: 1,
        exp: '양쪽 액틴이 0.2 μm씩 안으로 들어오므로 H대는 마디가 짧아진 만큼(0.4 μm) 짧아집니다.',
      },
      {
        q: '근수축 과정에서 Ca²⁺의 역할은?',
        options: ['마이오신 머리가 액틴에 붙을 수 있게 한다', '필라멘트를 짧게 만든다', 'ATP를 만든다'],
        answer: 0,
        exp: 'Ca²⁺이 근육 세포질로 나오면 액틴의 결합 부위가 드러나 마이오신 머리가 붙어 당길 수 있게 됩니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M12 10V60M108 10V60" stroke="#475569" stroke-width="3"/><g stroke="#0284C7" stroke-width="2"><path d="M12 22H54M12 48H54M108 22H66M108 48H66"/></g><rect x="36" y="30" width="48" height="10" rx="3" fill="#DB2777"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'L', '근육 원섬유 마디 길이', { min: 1.8, max: 3.4, step: 0.1, value: p.L, unit: 'μm', fmt: (v) => v.toFixed(1) })}
      ${toggle(this.id, 'atp', 'ATP·Ca²⁺ 있음 (마이오신 머리가 액틴에 붙음)', p.atp)}
      ${note(`마이오신 필라멘트 ${THICK} μm, 한쪽 액틴 필라멘트 ${THIN} μm로 정했습니다.`, 'slate')}
    `;
  },

  render(p) {
    const L = p.L;
    const b = bands(L);
    const sc = 160; // px / μm
    const cx = 200, top = 70, h = 140;
    const zl = cx - (L / 2) * sc, zr = cx + (L / 2) * sc;
    const myoL = cx - (THICK / 2) * sc, myoR = cx + (THICK / 2) * sc;
    const rows = [0, 1, 2, 3];
    const actin = rows.map((r) => {
      const y = top + 22 + r * 32;
      return `<line x1="${zl}" y1="${y}" x2="${zl + THIN * sc}" y2="${y}" stroke="#0284C7" stroke-width="4"/>
        <line x1="${zr}" y1="${y}" x2="${zr - THIN * sc}" y2="${y}" stroke="#0284C7" stroke-width="4"/>`;
    }).join('');
    const myosin = [0, 1, 2].map((r) => {
      const y = top + 38 + r * 32;
      const heads = p.atp ? Array.from({ length: 10 }, (_, i) => {
        const x = myoL + 8 + i * ((THICK * sc - 16) / 9);
        const mid = Math.abs(x - cx) < 10;
        if (mid) return '';
        const dir = x < cx ? -1 : 1;
        return `<path d="M${x} ${y - 5}l${dir * 6} -8M${x} ${y + 5}l${dir * 6} 8" stroke="#BE185D" stroke-width="2"/>`;
      }).join('') : '';
      return `<rect x="${myoL}" y="${y - 5}" width="${THICK * sc}" height="10" rx="4" fill="#DB2777" fill-opacity="0.85"/>${heads}`;
    }).join('');
    const brk = (x1, x2, y, label, col) => x2 - x1 < 2 ? `<text x="${(x1 + x2) / 2}" y="${y + 4}" text-anchor="middle" font-size="10" fill="${col}">${label} 0</text>` : `
      <path d="M${x1} ${y - 5}V${y}H${x2}V${y - 5}" stroke="${col}" fill="none" stroke-width="1.4"/>
      <text x="${(x1 + x2) / 2}" y="${y + 14}" text-anchor="middle" font-size="10" font-weight="700" fill="${col}">${label}</text>`;
    const gx = 440, gy = 70, gw = 170, gh = 150;
    const GX = (l) => gx + ((l - 1.8) / 1.8) * gw;
    const GY = (v) => gy + gh - v * gh;
    const pts = [];
    for (let l = 1.8; l <= 3.6 + 1e-9; l += 0.02) pts.push([GX(l), GY(tension(l))]);
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">근육 원섬유 마디 ${L.toFixed(1)} μm · ${L <= 2.2 ? '수축' : L >= 3.0 ? '이완' : '중간'}</text>
      <rect x="${myoL}" y="${top}" width="${THICK * sc}" height="${h}" fill="#DB2777" fill-opacity="0.07"/>
      <line x1="${zl}" y1="${top}" x2="${zl}" y2="${top + h}" stroke="#475569" stroke-width="4"/>
      <line x1="${zr}" y1="${top}" x2="${zr}" y2="${top + h}" stroke="#475569" stroke-width="4"/>
      <text x="${zl}" y="${top - 8}" text-anchor="middle" font-size="10" fill="currentColor">Z선</text>
      <text x="${zr}" y="${top - 8}" text-anchor="middle" font-size="10" fill="currentColor">Z선</text>
      ${actin}${myosin}
      ${brk(myoL, myoR, top + h + 16, `A대 ${b.A.toFixed(1)}`, '#BE185D')}
      ${brk(cx - (b.H / 2) * sc, cx + (b.H / 2) * sc, top + h + 46, `H대 ${b.H.toFixed(1)}`, '#D97706')}
      ${brk(zl, myoL, top + h + 46, `I대 ${(b.I / 2).toFixed(1)}`, '#0284C7')}
      ${brk(myoR, zr, top + h + 46, `I대 ${(b.I / 2).toFixed(1)}`, '#0284C7')}
      <text x="20" y="${top + h + 96}" font-size="10" fill="currentColor" fill-opacity="0.7">I대 = Z선 양쪽 액틴만 있는 부분을 합친 길이 (${b.I.toFixed(1)} μm)</text>
      ${axes(gx, gy, gw, gh, '마디 길이 (μm)', '최대 장력')}
      ${[2, 2.6, 3.2].map((l) => `<text x="${GX(l)}" y="${gy + gh + 13}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">${l}</text>`).join('')}
      ${polyline(pts, '#047857', 2.2)}
      <circle cx="${GX(L)}" cy="${GY(tension(L))}" r="5" fill="#BE185D"/>
      <text x="${gx}" y="${gy + gh + 50}" font-size="9" fill="currentColor" fill-opacity="0.65">겹친 부분이 많을수록 당길 수 있는 머리가 많음</text>
    `);
    return {
      cond: `마디 ${L.toFixed(1)} μm · ATP·Ca²⁺ ${p.atp ? '있음' : '없음'}`,
      svg,
      metrics: [
        { label: 'A대', value: `${b.A.toFixed(1)} μm`, color: 'rose' },
        { label: 'I대 (합)', value: `${b.I.toFixed(1)} μm`, color: 'indigo' },
        { label: 'H대', value: `${b.H.toFixed(1)} μm`, color: 'amber' },
        { label: '겹친 길이 (한쪽)', value: `${b.overlap.toFixed(1)} μm`, color: 'teal' },
      ],
    };
  },
};
