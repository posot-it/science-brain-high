import { choice, slider, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 세포 Ⅰ-2. 효소의 작용과 반응 속도
const ENZYMES = {
  amylase: { name: '아밀레이스', optPH: 7, optT: 37 },
  pepsin: { name: '펩신', optPH: 2, optT: 37 },
  trypsin: { name: '트립신', optPH: 8, optT: 37 },
};
const VMAX = 100, KM = 2, KI = 1, I = 2; // 저해제 농도 고정

const tFactor = (T, opt) => {
  // 온도가 오르면 빨라지다가 최적 온도를 넘으면 단백질이 변성되어 급격히 느려짐
  const rise = Math.exp(0.069 * (T - opt));
  const denat = 1 / (1 + Math.exp((T - (opt + 8)) / 2.5));
  const norm = 1 / (1 + Math.exp(-8 / 2.5));
  return Math.max(0, (rise * denat) / norm);
};
const phFactor = (pH, opt) => Math.exp(-Math.pow((pH - opt) / 1.6, 2));

function rate(p, S, inh = p.inh) {
  const e = ENZYMES[p.enz];
  let vmax = VMAX * p.E * tFactor(p.T, e.optT) * phFactor(p.pH, e.optPH);
  let km = KM;
  if (inh === 'comp') km = KM * (1 + I / KI);
  if (inh === 'noncomp') vmax = vmax / (1 + I / KI);
  return (vmax * S) / (km + S);
}

export default {
  id: 'cell-1-2',
  defaults: { enz: 'amylase', S: 4, T: 37, pH: 7, inh: 'none', E: 1 },
  meta: {
    tags: ['기질 농도', '최적 온도·pH', '경쟁적 저해'],
    subtitle: '기질 농도·온도·pH·저해제에 따라 달라지는 효소 반응 속도 그래프',
    presets: [
      { label: '기질 농도를 높여도 포화', values: { S: 10, T: 37, inh: 'none' } },
      { label: '경쟁적 저해 + 기질 많이', values: { S: 10, inh: 'comp' } },
      { label: '펩신은 산성에서', values: { enz: 'pepsin', pH: 2, S: 6 } },
    ],
    summary: [
      '효소는 활성화 에너지를 낮춰 반응을 빠르게 하는 생체 촉매이며, 활성 부위에 맞는 기질과만 결합합니다(기질 특이성).',
      '기질 농도가 높아지면 반응 속도가 빨라지다가 모든 효소가 기질과 결합하면(포화) 더 빨라지지 않습니다. 효소는 단백질이라 최적 온도·pH를 벗어나면 활성이 떨어지고, 높은 온도에서는 변성됩니다.',
      '경쟁적 저해제는 활성 부위를 두고 기질과 경쟁하므로 기질 농도를 높이면 저해 효과가 줄고, 비경쟁적 저해제는 다른 부위에 붙어 활성 부위 모양을 바꾸므로 기질을 늘려도 최대 속도가 회복되지 않습니다.',
    ],
    quizzes: [
      {
        q: '기질 농도가 충분히 높을 때 반응 속도를 더 빠르게 하려면?',
        options: ['기질을 더 넣는다', '효소를 더 넣는다', '온도를 80 ℃로 높인다'],
        answer: 1,
        exp: '효소가 포화된 상태에서는 효소의 양을 늘려야 최대 속도가 커집니다. 80 ℃에서는 효소가 변성됩니다.',
      },
      {
        q: '기질 농도를 매우 높이면 저해 효과가 거의 사라지는 저해제는?',
        options: ['경쟁적 저해제', '비경쟁적 저해제', '둘 다'],
        answer: 0,
        exp: '경쟁적 저해제는 기질과 활성 부위를 두고 경쟁하므로, 기질이 많아지면 기질이 이깁니다.',
      },
      {
        q: '위에서 작용하는 펩신의 최적 pH는?',
        options: ['약 2 (산성)', '약 7 (중성)', '약 8 (약염기성)'],
        answer: 0,
        exp: '펩신은 위산(강산성) 환경에서 가장 잘 작용하며 최적 pH는 약 2입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M14 8V62H112" stroke="#64748B"/><path d="M14 62C30 30 50 18 110 14" stroke="#047857" stroke-width="2"/><path d="M14 62C40 44 70 30 110 22" stroke="#BE185D" stroke-width="1.6" stroke-dasharray="3 3"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'enz', '효소', Object.entries(ENZYMES).map(([value, e]) => ({ value, label: `${e.name} (pH ${e.optPH})` })), p.enz, 3)}
      ${slider(this.id, 'S', '기질 농도', { min: 0, max: 10, step: 0.5, value: p.S, unit: 'mM', fmt: (v) => v.toFixed(1) })}
      ${slider(this.id, 'T', '온도', { min: 0, max: 70, step: 1, value: p.T, unit: '℃' })}
      ${slider(this.id, 'pH', 'pH', { min: 1, max: 13, step: 0.5, value: p.pH, fmt: (v) => v.toFixed(1) })}
      ${choice(this.id, 'inh', '저해제', [{ value: 'none', label: '없음' }, { value: 'comp', label: '경쟁적' }, { value: 'noncomp', label: '비경쟁적' }], p.inh, 3)}
      ${choice(this.id, 'E', '효소 양', [{ value: 1, label: '기본' }, { value: 2, label: '2배' }], p.E, 2)}
    `;
  },

  render(p) {
    const e = ENZYMES[p.enz];
    const v = rate(p, p.S);
    const vNo = rate(p, p.S, 'none');
    // 큰 그래프: 속도 - 기질 농도
    const gx = 60, gy = 50, gw = 300, gh = 220;
    const yMax = 210;
    const X = (s) => gx + (s / 10) * gw;
    const Y = (r) => gy + gh - Math.min(1, r / yMax) * gh;
    const cur = [], ref = [];
    for (let s = 0; s <= 10; s += 0.2) { cur.push([X(s), Y(rate(p, s))]); ref.push([X(s), Y(rate(p, s, 'none'))]); }
    // 작은 그래프: 온도, pH
    const small = (x, y, w, h, fn, lo, hi, now, label, ticks) => {
      const pts = [];
      for (let k = 0; k <= 60; k++) { const val = lo + ((hi - lo) * k) / 60; pts.push([x + (k / 60) * w, y + h - fn(val) * h]); }
      const nx = x + ((now - lo) / (hi - lo)) * w;
      return `<text x="${x}" y="${y - 8}" font-size="11" font-weight="800" fill="currentColor">${label}</text>
        ${axes(x, y, w, h, '', '')}
        ${polyline(pts, '#047857', 2)}
        <line x1="${nx}" y1="${y}" x2="${nx}" y2="${y + h}" stroke="#BE185D" stroke-dasharray="3 2"/>
        ${ticks.map((tk) => `<text x="${x + ((tk - lo) / (hi - lo)) * w}" y="${y + h + 12}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">${tk}</text>`).join('')}`;
    };
    const tMax = Math.max(...Array.from({ length: 71 }, (_, T) => tFactor(T, e.optT)));
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${e.name} · ${p.T} ℃ · pH ${p.pH}${p.inh !== 'none' ? ` · ${p.inh === 'comp' ? '경쟁적' : '비경쟁적'} 저해제` : ''}</text>
      ${axes(gx, gy, gw, gh, '기질 농도 (mM)', '반응 속도')}
      ${[0, 5, 10].map((s) => `<text x="${X(s)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${s}</text>`).join('')}
      ${p.inh !== 'none' ? polyline(ref, '#94A3B8', 1.6, '5 4') : ''}
      ${polyline(cur, '#047857', 2.6)}
      <circle cx="${X(p.S)}" cy="${Y(v)}" r="6" fill="#BE185D"/>
      ${p.inh !== 'none' ? `<text x="${gx + gw - 4}" y="${Y(rate(p, 10, 'none')) - 6}" text-anchor="end" font-size="10" fill="#64748B">저해제 없을 때</text>` : ''}
      ${small(420, 60, 190, 70, (T) => tFactor(T, e.optT) / tMax, 0, 70, p.T, '온도에 따른 속도', [0, 35, 70])}
      ${small(420, 190, 190, 70, (ph) => phFactor(ph, e.optPH), 1, 13, p.pH, 'pH에 따른 속도', [1, 7, 13])}
    `);
    return {
      cond: `${e.name} · 기질 ${p.S} mM`,
      svg,
      metrics: [
        { label: '반응 속도 (상대값)', value: v.toFixed(1), color: 'teal' },
        { label: '저해제 없을 때와 비교', value: vNo > 0 ? `${((v / vNo) * 100).toFixed(0)} %` : '-', color: 'rose' },
        { label: '온도 효과', value: p.T > e.optT + 12 ? '변성 (활성 잃음)' : `${((tFactor(p.T, e.optT) / tMax) * 100).toFixed(0)} %`, color: 'amber', small: p.T > e.optT + 12 },
        { label: 'pH 효과', value: `${(phFactor(p.pH, e.optPH) * 100).toFixed(0)} %`, color: 'indigo' },
      ],
    };
  },
};
