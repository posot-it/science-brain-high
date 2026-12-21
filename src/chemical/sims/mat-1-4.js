import { slider, toggle, note, stageSvg, axes, polyline, seeded } from '../../lab-kit/ui.js';

// 물·에 Ⅰ-4. 물의 수소 결합과 얼음의 육각 결정 구조
function density(tC) {
  if (tC < 0) return 0.917; // 얼음
  // 0~100 ℃ 물의 밀도 (4 ℃ 최대) 근사식
  if (tC <= 40) return 1.0 - 6.8e-6 * (tC - 4) ** 2;
  return 0.9922 - (tC - 40) * 0.00057; // 100 ℃에서 약 0.958
}
const phase = (tC) => (tC < 0 ? '고체 (얼음)' : tC < 100 ? '액체 (물)' : '기체 (수증기)');

export default {
  id: 'mat-1-4',
  defaults: { temp: -10, showHb: true },
  meta: {
    tags: ['육각 고리 빈 공간', '4 ℃ 최대 밀도', '큰 비열'],
    subtitle: '수소 결합이 만든 얼음의 육각 구조와 물의 밀도 변화 비교',
    presets: [
      { label: '얼음 (−10 ℃)', values: { temp: -10 } },
      { label: '4 ℃ 물 (밀도 최대)', values: { temp: 4 } },
      { label: '80 ℃ 물', values: { temp: 80 } },
    ],
    summary: [
      '물 분자는 굽은형 극성 분자이고 O–H 결합의 H가 이웃 분자의 O에 끌리는 수소 결합을 합니다. 분자 하나가 최대 4개의 수소 결합을 만들 수 있습니다.',
      '얼음에서는 모든 분자가 수소 결합으로 정해진 방향을 이루며 육각형 고리 구조를 만들어 빈 공간이 많습니다. 그래서 얼음(0.917 g/mL)은 물보다 밀도가 작아 물에 뜹니다.',
      '얼음이 녹으면 일부 수소 결합이 끊어져 빈 공간으로 분자가 들어가 밀도가 커지며 4 ℃에서 가장 큽니다. 수소 결합을 끊는 데 에너지가 필요해 물은 비열과 끓는점이 큽니다.',
    ],
    quizzes: [
      {
        q: '얼음이 물에 뜨는 가장 직접적인 이유는?',
        options: ['얼음 분자가 물 분자보다 가벼워서', '수소 결합으로 육각형 구조를 이루어 빈 공간이 많아서', '얼음 속에 공기가 들어 있어서'],
        answer: 1,
        exp: '얼음의 육각형 결정 구조는 빈 공간이 많아 같은 질량일 때 부피가 커지고 밀도가 작아집니다.',
      },
      {
        q: '물의 밀도가 가장 큰 온도는?',
        options: ['0 ℃', '4 ℃', '100 ℃'],
        answer: 1,
        exp: '0 ℃에서 4 ℃까지는 수소 결합이 끊어지며 빈 공간이 채워지는 효과가, 4 ℃ 이후에는 분자 운동이 활발해지는 효과가 더 커집니다.',
      },
      {
        q: '물의 비열이 큰 것과 관련 있는 것은?',
        options: ['분자 사이 수소 결합', '분자 속 공유 결합의 수', '물의 분자량이 작은 것'],
        answer: 0,
        exp: '물을 데울 때 많은 에너지가 수소 결합을 끊는 데 쓰여 온도가 잘 오르지 않습니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M60 10l18 10v20L60 50 42 40V20z" stroke="#0EA5E9" stroke-width="1.6"/><circle cx="60" cy="10" r="3.5" fill="#BE185D"/><circle cx="78" cy="20" r="3.5" fill="#BE185D"/><circle cx="78" cy="40" r="3.5" fill="#BE185D"/><circle cx="60" cy="50" r="3.5" fill="#BE185D"/><circle cx="42" cy="40" r="3.5" fill="#BE185D"/><circle cx="42" cy="20" r="3.5" fill="#BE185D"/></svg>`,
  },
  animated: true,

  controls(p) {
    return `
      ${slider(this.id, 'temp', '1. 온도', { min: -20, max: 100, step: 1, value: p.temp, unit: '℃' })}
      ${toggle(this.id, 'showHb', '수소 결합 점선 표시', p.showHb)}
      ${note(p.temp < 0 ? '얼음: 모든 물 분자가 이웃 4개와 수소 결합 → 육각형 고리, 빈 공간이 큼'
        : p.temp <= 4 ? '녹은 직후: 수소 결합 일부가 끊어지며 빈 공간이 채워져 밀도가 커지는 중'
        : '4 ℃ 이후: 분자 운동이 활발해져 분자 사이 거리가 늘고 밀도가 조금씩 작아짐', p.temp < 0 ? 'teal' : 'amber')}
    `;
  },

  render(p, t = 0) {
    const solid = p.temp < 0;
    const jitter = solid ? 1.5 : 2 + p.temp * 0.12;
    let lattice = '';
    let hbonds = '';
    // 육각 격자 꼭짓점 (얼음) 또는 흩어진 분자 (물)
    const pts = [];
    if (solid) {
      const s = 34;
      for (let row = 0; row < 6; row += 1) {
        for (let col = 0; col < 6; col += 1) {
          const x0 = 50 + col * s * 1.732 + (row % 2) * s * 0.866;
          const y0 = 60 + row * s * 1.5;
          pts.push([x0, y0], [x0 + s * 0.866, y0 + s * 0.5]);
        }
      }
    } else {
      const n = 92;
      for (let i = 0; i < n; i += 1) pts.push([40 + seeded(i) * 300, 50 + seeded(i + 99) * 250]);
    }
    const shown = pts.filter(([x, y]) => x > 30 && x < 350 && y > 40 && y < 310);
    shown.forEach(([x, y], i) => {
      const dx = Math.sin(t * 3 + i) * jitter, dy = Math.cos(t * 2.6 + i * 1.7) * jitter;
      const X = x + dx, Y = y + dy;
      lattice += `<circle cx="${X}" cy="${Y}" r="6.5" fill="#BE185D" fill-opacity="0.85"/><circle cx="${X + 6}" cy="${Y - 5}" r="3" fill="#E2E8F0" stroke="#94A3B8" stroke-width="0.6"/><circle cx="${X - 6}" cy="${Y - 5}" r="3" fill="#E2E8F0" stroke="#94A3B8" stroke-width="0.6"/>`;
      if (p.showHb) {
        shown.forEach(([x2, y2], j) => {
          if (j <= i) return;
          const d = Math.hypot(x2 - x, y2 - y);
          const limit = solid ? 36 : 30;
          if (d < limit && (solid || seeded(i * 7 + j) < 0.85 - p.temp * 0.004)) {
            hbonds += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="#0EA5E9" stroke-width="1.2" stroke-dasharray="2,2"/>`;
          }
        });
      }
    });

    // 밀도 그래프
    const gx = 410, gy = 50, gw = 210, gh = 200;
    const X = (tC) => gx + ((tC + 20) / 120) * gw;
    const Y = (d) => gy + gh - ((d - 0.9) / 0.11) * gh;
    const curve = [];
    for (let tC = 0; tC <= 100; tC += 2) curve.push([X(tC), Y(density(tC))]);
    const d = density(p.temp);
    const svg = stageSvg(`
      <rect x="30" y="40" width="320" height="270" rx="10" fill="${solid ? '#E0F2FE' : '#BAE6FD'}" fill-opacity="0.35" stroke="#94A3B8"/>
      ${hbonds}${lattice}
      <text x="40" y="30" font-size="13" font-weight="800" fill="currentColor">${phase(p.temp)} · ${p.temp} ℃</text>
      ${axes(gx, gy, gw, gh, '온도 (℃)', '밀도 (g/mL)')}
      <line x1="${X(-20)}" y1="${Y(0.917)}" x2="${X(0)}" y2="${Y(0.917)}" stroke="#0EA5E9" stroke-width="2.4"/>
      <line x1="${X(0)}" y1="${Y(0.917)}" x2="${X(0)}" y2="${Y(density(0))}" stroke="#94A3B8" stroke-dasharray="3,3"/>
      ${polyline(curve, '#4338CA', 2.4)}
      <circle cx="${X(Math.min(100, p.temp))}" cy="${Y(d)}" r="5.5" fill="#BE185D"/>
      <text x="${X(4)}" y="${Y(1.0) - 8}" text-anchor="middle" font-size="10" fill="#4338CA">4 ℃ 최대</text>
      <text x="${X(-10)}" y="${Y(0.917) + 16}" text-anchor="middle" font-size="10" fill="#0EA5E9">얼음 0.917</text>
      <text x="${gx}" y="${gy + gh + 30}" font-size="10" fill="currentColor" fill-opacity="0.7">−20</text>
      <text x="${gx + gw}" y="${gy + gh + 30}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">100</text>
    `);
    return {
      cond: `${p.temp} ℃ · ${phase(p.temp)}`,
      svg,
      metrics: [
        { label: '상태', value: phase(p.temp), color: 'teal', small: true },
        { label: '밀도', value: `${d.toFixed(4)} g/mL`, color: 'indigo' },
        { label: '분자당 평균 수소 결합 수', value: solid ? '4개 (모두 고정)' : `약 ${(3.6 - p.temp * 0.012).toFixed(1)}개 (끊어졌다 생김)`, color: 'rose', small: true },
        { label: '비열 (J/g·℃)', value: solid ? '2.09 (얼음)' : '4.18 (물)' },
      ],
    };
  },
};
