import { slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 세포 Ⅱ-4. 광합성 속도의 제한 요인 (빛의 세기 · CO₂ 농도 · 온도)
const RESP = 8; // 호흡 속도 (일정)

const tempF = (T) => Math.max(0, Math.exp(-Math.pow((T - 30) / 11, 2)));
function gross(L, co2, T) {
  const byLight = 1.4 * L; // 빛이 부족할 때
  const byCO2 = 900 * co2; // CO₂가 부족할 때 (co2: %)
  const byTemp = 120 * tempF(T); // 효소가 감당할 수 있는 최대
  return Math.min(byLight, byCO2, byTemp);
}
function limiting(L, co2, T) {
  const a = 1.4 * L, b = 900 * co2, c = 120 * tempF(T);
  const m = Math.min(a, b, c);
  return m === a ? '빛의 세기' : m === b ? 'CO₂ 농도' : '온도';
}

export default {
  id: 'cell-2-6',
  defaults: { L: 40, co2: 0.04, T: 25 },
  meta: {
    tags: ['제한 요인', '광포화점', '광보상점'],
    subtitle: '빛의 세기·CO₂ 농도·온도 중 가장 부족한 요인이 광합성 속도를 정하는 모습',
    presets: [
      { label: '빛이 약할 때', values: { L: 20, co2: 0.04, T: 25 } },
      { label: '빛은 충분, CO₂ 부족', values: { L: 90, co2: 0.04, T: 25 } },
      { label: 'CO₂ 늘린 온실', values: { L: 90, co2: 0.1, T: 30 } },
    ],
    summary: [
      '광합성 속도는 빛의 세기, CO₂ 농도, 온도 등의 영향을 받으며, 여러 요인 중 가장 부족한 요인(제한 요인)이 속도를 결정합니다.',
      '빛이 약할 때는 빛의 세기가 제한 요인이라 빛을 세게 하면 속도가 빨라지지만, 광포화점을 넘으면 CO₂ 농도나 온도가 제한 요인이 되어 더 빨라지지 않습니다.',
      '식물은 늘 호흡을 하므로 순광합성량 = 총광합성량 − 호흡량입니다. 총광합성량과 호흡량이 같아지는 빛의 세기를 광보상점이라고 합니다.',
    ],
    quizzes: [
      {
        q: '빛의 세기를 높여도 광합성 속도가 더 빨라지지 않을 때, 속도를 높이는 방법은?',
        options: ['빛을 더 세게 한다', 'CO₂ 농도를 높인다', '어둡게 한다'],
        answer: 1,
        exp: '광포화점 이상에서는 빛이 아닌 CO₂ 농도(또는 온도)가 제한 요인이므로 CO₂를 늘려야 합니다.',
      },
      {
        q: '광보상점에서 일어나는 일은?',
        options: ['광합성이 멈춘다', '총광합성량 = 호흡량', '호흡이 멈춘다'],
        answer: 1,
        exp: '광보상점에서는 광합성으로 만든 양과 호흡으로 쓴 양이 같아 겉보기에 O₂ 출입이 없습니다.',
      },
      {
        q: '온도를 아주 높게(45 ℃ 이상) 하면 광합성 속도가 떨어지는 까닭은?',
        options: ['빛이 약해져서', '광합성 효소가 변성되어서', 'CO₂가 늘어나서'],
        answer: 1,
        exp: '캘빈 회로의 반응은 효소가 맡기 때문에 최적 온도를 넘으면 효소가 변성되어 속도가 떨어집니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M14 6V62H112" stroke="#64748B"/><path d="M14 62L50 30H110" stroke="#047857" stroke-width="2"/><path d="M14 62L66 18H110" stroke="#0284C7" stroke-width="1.6" stroke-dasharray="3 3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'L', '빛의 세기', { min: 0, max: 100, step: 5, value: p.L, unit: '%' })}
      ${slider(this.id, 'co2', 'CO₂ 농도', { min: 0.01, max: 0.12, step: 0.01, value: p.co2, unit: '%', fmt: (v) => v.toFixed(2) })}
      ${slider(this.id, 'T', '온도', { min: 5, max: 45, step: 1, value: p.T, unit: '℃' })}
      ${note('대기 중 CO₂는 약 0.04 %입니다. 호흡 속도는 일정하다고 봅니다.', 'slate')}
    `;
  },

  render(p) {
    const g = gross(p.L, p.co2, p.T);
    const net = g - RESP;
    const lim = limiting(p.L, p.co2, p.T);
    const gx = 60, gy = 50, gw = 330, gh = 230;
    const yMin = -RESP - 4, yMax = 130;
    const X = (L) => gx + (L / 100) * gw;
    const Y = (v) => gy + gh - ((v - yMin) / (yMax - yMin)) * gh;
    const curve = (co2, T) => { const pts = []; for (let L = 0; L <= 100; L += 1) pts.push([X(L), Y(gross(L, co2, T) - RESP)]); return pts; };
    const sat = Math.min(100, Math.min(900 * p.co2, 120 * tempF(p.T)) / 1.4);
    const comp = RESP / 1.4;
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">빛의 세기에 따른 순광합성 속도 · 지금 제한 요인: <tspan fill="#BE185D">${lim}</tspan></text>
      ${axes(gx, gy, gw, gh, '빛의 세기 (%)', 'O₂ 방출 속도')}
      <line x1="${gx}" y1="${Y(0)}" x2="${gx + gw}" y2="${Y(0)}" stroke="currentColor" stroke-opacity="0.35"/>
      ${[0, 50, 100].map((L) => `<text x="${X(L)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${L}</text>`).join('')}
      ${polyline(curve(Math.min(0.12, p.co2 * 2), p.T), '#0284C7', 1.6, '5 4')}
      <text x="${gx + gw}" y="${Y(gross(100, Math.min(0.12, p.co2 * 2), p.T) - RESP) - 6}" text-anchor="end" font-size="10" fill="#0284C7">CO₂ 2배일 때</text>
      ${polyline(curve(p.co2, p.T), '#047857', 2.6)}
      <line x1="${X(sat)}" y1="${gy}" x2="${X(sat)}" y2="${gy + gh}" stroke="#D97706" stroke-dasharray="3 3"/>
      <text x="${X(sat) + 4}" y="${gy + 12}" font-size="10" fill="#D97706">광포화점</text>
      <circle cx="${X(comp)}" cy="${Y(0)}" r="4" fill="#4338CA"/>
      <text x="${X(comp) + 6}" y="${Y(0) + 16}" font-size="10" fill="#4338CA">광보상점</text>
      <circle cx="${X(p.L)}" cy="${Y(net)}" r="6" fill="#BE185D"/>
      <rect x="420" y="60" width="200" height="200" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="434" y="86" font-size="11" fill="currentColor" fill-opacity="0.75">각 요인이 허락하는 최대 속도</text>
      ${[['빛', 1.4 * p.L], ['CO₂', 900 * p.co2], ['온도', 120 * tempF(p.T)]].map(([lb, v], i) => `
        <text x="434" y="${116 + i * 40}" font-size="11" fill="currentColor">${lb}</text>
        <rect x="474" y="${104 + i * 40}" width="${Math.min(130, v)}" height="14" rx="4" fill="${lb === (lim === '빛의 세기' ? '빛' : lim === 'CO₂ 농도' ? 'CO₂' : '온도') ? '#BE185D' : '#94A3B8'}" fill-opacity="0.8"/>
        <text x="${478 + Math.min(130, v)}" y="${115 + i * 40}" font-size="10" font-family="JetBrains Mono" fill="currentColor">${v.toFixed(0)}</text>`).join('')}
      <text x="434" y="236" font-size="10" fill="currentColor">가장 짧은 막대가 속도를 정함</text>
    `);
    return {
      cond: `빛 ${p.L}% · CO₂ ${p.co2.toFixed(2)}% · ${p.T} ℃`,
      svg,
      metrics: [
        { label: '총광합성 속도', value: g.toFixed(0), color: 'teal' },
        { label: '순광합성 속도', value: net.toFixed(0), color: net < 0 ? 'rose' : 'indigo' },
        { label: '제한 요인', value: lim, color: 'rose' },
        { label: '광포화점', value: `${sat.toFixed(0)} %`, color: 'amber' },
      ],
    };
  },
};
