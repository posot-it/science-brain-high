import { choice, slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물·에 Ⅲ-8. 활성화 에너지(Ea)와 촉매
// 분자 운동 에너지 분포: f(E) ∝ √E · exp(−E/RT)  (E: kJ/mol, 그림을 위해 낮은 Ea 사용)
const R = 0.008314; // kJ/mol·K
const CAT = { none: 0, pos: -6, neg: 4 };

function dist(E, T) {
  const kT = R * T;
  return (2 / Math.sqrt(Math.PI)) * Math.sqrt(E) / kT ** 1.5 * Math.exp(-E / kT);
}
function fractionAbove(Ea, T) {
  let s = 0;
  const dE = 0.02;
  for (let E = Ea; E < 80; E += dE) s += dist(E, T) * dE;
  return s;
}

export default {
  id: 'mat-3-8',
  defaults: { temp: 300, ea: 18, cat: 'none' },
  meta: {
    tags: ['맥스웰-볼츠만 분포', 'Ea 문턱 넘는 분자 비율', '정촉매 · 부촉매'],
    subtitle: '활성화 에너지 문턱을 넘는 분자의 비율로 반응 속도가 정해지는 원리',
    presets: [
      { label: '기본 (300 K)', values: { temp: 300, ea: 18, cat: 'none' } },
      { label: '온도 올리기 (400 K)', values: { temp: 400, ea: 18, cat: 'none' } },
      { label: '정촉매 넣기', values: { temp: 300, ea: 18, cat: 'pos' } },
    ],
    summary: [
      '반응이 일어나려면 충돌하는 분자가 활성화 에너지(Ea) 이상의 에너지를 가져야 합니다. 분자 운동 에너지 분포 곡선에서 Ea보다 오른쪽 넓이가 반응할 수 있는 분자의 비율입니다.',
      '온도를 높이면 분포 곡선이 오른쪽으로 퍼져 Ea 이상인 분자의 비율이 크게 늘어나 반응 속도가 빨라집니다. 이때 Ea 자체는 변하지 않습니다.',
      '정촉매는 활성화 에너지가 더 낮은 새 반응 경로를 제공해 반응 속도를 빠르게 하고, 부촉매는 반대로 느리게 합니다. 촉매는 ΔH와 평형의 위치를 바꾸지 않습니다.',
    ],
    quizzes: [
      {
        q: '정촉매를 넣었을 때 변하는 것은?',
        options: ['반응 엔탈피 ΔH', '활성화 에너지 Ea', '분자 운동 에너지 분포 곡선'],
        answer: 1,
        exp: '촉매는 Ea가 낮은 경로를 제공합니다. 분포 곡선은 온도로 정해지므로 그대로이고, ΔH도 변하지 않습니다.',
      },
      {
        q: '온도를 높이면 반응 속도가 빨라지는 주된 이유는?',
        options: ['활성화 에너지가 낮아져서', 'Ea 이상의 에너지를 가진 분자 비율이 늘어나서', '반응 엔탈피가 커져서'],
        answer: 1,
        exp: '온도가 높으면 분포가 오른쪽으로 퍼져 문턱을 넘는 분자 비율(그래프의 색칠한 넓이)이 늘어납니다.',
      },
      {
        q: '정반응의 활성화 에너지를 낮춘 정촉매는 역반응 속도에 어떤 영향을 줄까?',
        options: ['역반응도 빨라진다', '역반응은 느려진다', '역반응에는 영향이 없다'],
        answer: 0,
        exp: '촉매는 정반응과 역반응의 Ea를 똑같이 낮추므로 두 반응 모두 빨라지고, 평형에 더 빨리 도달합니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M12 62H110M12 62V8" stroke="#64748B"/><path d="M14 60C24 10 40 14 60 40S90 60 108 61" stroke="#4338CA" stroke-width="1.8"/><path d="M72 8v54" stroke="#BE185D" stroke-dasharray="3 2"/><path d="M72 49C82 56 95 60 108 61V62H72z" fill="#BE185D" fill-opacity="0.3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'temp', '1. 온도', { min: 250, max: 500, step: 10, value: p.temp, unit: 'K' })}
      ${slider(this.id, 'ea', '2. 촉매 없을 때 활성화 에너지', { min: 10, max: 25, step: 1, value: p.ea, unit: 'kJ/mol' })}
      ${choice(this.id, 'cat', '3. 촉매', [{ value: 'none', label: '없음' }, { value: 'pos', label: '정촉매 (Ea ↓)' }, { value: 'neg', label: '부촉매 (Ea ↑)' }], p.cat, 3)}
      ${note('실제 반응의 Ea는 대개 50 kJ/mol 이상이지만, 문턱 오른쪽 넓이가 눈에 보이도록 작은 값을 씁니다.', 'amber')}
    `;
  },

  render(p) {
    const eaEff = p.ea + CAT[p.cat];
    const frac = fractionAbove(eaEff, p.temp);
    const fracBase = fractionAbove(p.ea, 300);
    const rel = frac / fracBase;
    const gx = 50, gy = 40, gw = 340, gh = 230, eMax = 30;
    const X = (E) => gx + (E / eMax) * gw;
    const yMax = dist(R * 250 / 2, 250) * 1.1;
    const Y = (f) => gy + gh - (f / yMax) * gh;
    const curve = (T) => {
      const pts = [];
      for (let E = 0.01; E <= eMax; E += 0.25) pts.push([X(E), Y(dist(E, T))]);
      return pts;
    };
    const cur = curve(p.temp);
    const shade = [[X(eaEff), gy + gh]];
    for (let E = eaEff; E <= eMax; E += 0.25) shade.push([X(E), Y(dist(E, p.temp))]);
    shade.push([X(eMax), gy + gh]);

    // 반응 경로 도표 (오른쪽)
    const px = 420, py = 60, pw = 200, ph = 200;
    const base = py + ph - 40, prodY = base + 20, peak = base - p.ea * 5, peakCat = base - eaEff * 5;
    const path = (top, color, dash = '') => `<path d="M${px} ${base} C${px + 50} ${base}, ${px + 70} ${top}, ${px + 100} ${top} S${px + 150} ${prodY}, ${px + pw} ${prodY}" fill="none" stroke="${color}" stroke-width="2.4" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
    const svg = stageSvg(`
      ${axes(gx, gy, gw, gh, '운동 에너지 →', '분자 수')}
      <polygon points="${shade.map(([a, b]) => `${a},${b}`).join(' ')}" fill="#BE185D" fill-opacity="0.3"/>
      ${p.temp !== 300 ? polyline(curve(300), '#94A3B8', 1.8, '5,4') : ''}
      ${polyline(cur, '#4338CA', 2.6)}
      <line x1="${X(eaEff)}" y1="${gy}" x2="${X(eaEff)}" y2="${gy + gh}" stroke="#BE185D" stroke-width="2"/>
      <text x="${X(eaEff) + 4}" y="${gy + 14}" font-size="11" font-weight="700" fill="#BE185D">Ea${p.cat !== 'none' ? ' (촉매)' : ''} = ${eaEff} kJ</text>
      ${p.cat !== 'none' ? `<line x1="${X(p.ea)}" y1="${gy + 20}" x2="${X(p.ea)}" y2="${gy + gh}" stroke="#94A3B8" stroke-dasharray="4,3"/>` : ''}
      <text x="${gx + 8}" y="${gy + gh + 30}" font-size="11" fill="#4338CA">━ ${p.temp} K</text>
      ${p.temp !== 300 ? `<text x="${gx + 90}" y="${gy + gh + 30}" font-size="11" fill="#94A3B8">┅ 300 K</text>` : ''}
      <rect x="${px - 10}" y="${py - 20}" width="${pw + 20}" height="${ph + 30}" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="${px}" y="${py - 4}" font-size="11" font-weight="700" fill="currentColor">반응 경로와 에너지</text>
      ${path(peak, '#94A3B8', p.cat !== 'none' ? '5,4' : '')}
      ${p.cat !== 'none' ? path(peakCat, p.cat === 'pos' ? '#0F766E' : '#B45309') : ''}
      <text x="${px}" y="${base + 16}" font-size="10" fill="currentColor">반응물</text>
      <text x="${px + pw}" y="${prodY + 16}" text-anchor="end" font-size="10" fill="currentColor">생성물</text>
    `);
    return {
      cond: `${p.temp} K · Ea ${eaEff} kJ/mol`,
      svg,
      metrics: [
        { label: 'Ea 이상인 분자 비율', value: `${(frac * 100).toFixed(2)} %`, color: 'rose' },
        { label: '상대 반응 속도 (300 K, 촉매 없음 = 1)', value: `${rel.toFixed(2)} 배`, color: 'indigo' },
        { label: '실제 활성화 에너지', value: `${eaEff} kJ/mol`, color: 'teal' },
        { label: 'ΔH 변화', value: '없음 (촉매·온도와 무관)', small: true },
      ],
    };
  },
};
