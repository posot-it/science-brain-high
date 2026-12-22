import { choice, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 세포 Ⅱ-3. 광합성 명반응과 캘빈 회로 (빛 · CO₂를 끊을 때 RuBP와 3PG 변화)
const T_END = 14, T_EVENT = 4;
const EVENTS = {
  none: '그대로 두기',
  lightOff: '4초에 빛 끄기',
  co2Off: '4초에 CO₂ 끊기',
};

const cache = new Map();
function simulate(event) {
  if (cache.has(event)) return cache.get(event);
  const a = 0.5, b = 0.5; // 고정 속도, 환원 속도 상수
  let rubp = 1, pga = 2; // 평형: 2·a·RuBP·CO₂ = b·3PG·빛
  const out = [];
  for (let s = 0; s <= T_END + 1e-9; s += 0.05) {
    const light = event === 'lightOff' && s >= T_EVENT ? 0 : 1;
    const co2 = event === 'co2Off' && s >= T_EVENT ? 0 : 1;
    const fix = a * rubp * co2; // RuBP + CO₂ → 3PG 2분자
    const red = b * pga * light; // 3PG → G3P (ATP, NADPH 필요)
    out.push({ s, rubp, pga, light, co2, o2: light, sugar: red });
    rubp += (red / 2 - fix) * 0.05;
    pga += (2 * fix - red) * 0.05;
  }
  cache.set(event, out);
  return out;
}

export default {
  id: 'cell-2-5',
  defaults: { event: 'lightOff' },
  animated: true,
  meta: {
    tags: ['명반응', '캘빈 회로', 'RuBP와 3PG'],
    subtitle: '빛이나 CO₂를 끊었을 때 캘빈 회로의 RuBP와 3PG 양이 바뀌는 방향',
    presets: [
      { label: '빛을 끈다', values: { event: 'lightOff' } },
      { label: 'CO₂를 끊는다', values: { event: 'co2Off' } },
      { label: '그대로 (평형 유지)', values: { event: 'none' } },
    ],
    summary: [
      '명반응은 틸라코이드 막에서 빛 에너지로 물을 분해해 O₂를 내놓고, 캘빈 회로에 쓸 ATP와 NADPH를 만듭니다.',
      '캘빈 회로는 스트로마에서 일어나며 RuBP가 CO₂를 고정해 3PG가 되고, 3PG는 ATP·NADPH를 써서 G3P로 환원된 뒤 일부는 포도당이 되고 나머지는 RuBP로 재생됩니다.',
      '빛을 끊으면 ATP·NADPH가 부족해 3PG → G3P가 막히므로 3PG는 늘고 RuBP는 줄어듭니다. CO₂를 끊으면 RuBP가 고정되지 못해 RuBP는 늘고 3PG는 줄어듭니다.',
    ],
    quizzes: [
      {
        q: '광합성 중인 식물에 빛을 끄면 잠시 뒤 스트로마에서 늘어나는 물질은?',
        options: ['RuBP', '3PG', 'O₂'],
        answer: 1,
        exp: 'ATP와 NADPH가 부족해 3PG가 G3P로 환원되지 못하고 쌓입니다. RuBP는 재생되지 못해 줄어듭니다.',
      },
      {
        q: 'CO₂ 공급을 끊으면 RuBP의 양은?',
        options: ['늘어난다', '줄어든다', '변하지 않는다'],
        answer: 0,
        exp: 'RuBP가 CO₂와 결합(고정)되지 못하는 동안에도 3PG에서 RuBP가 재생되므로 RuBP가 쌓입니다.',
      },
      {
        q: '광합성에서 발생하는 O₂는 어디에서 오나요?',
        options: ['CO₂', '물(H₂O)', '포도당'],
        answer: 1,
        exp: '명반응에서 물이 분해(광분해)되며 O₂가 나옵니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M10 50C30 50 30 20 60 20S100 40 110 40" stroke="#BE185D" stroke-width="1.8"/><path d="M10 30C30 30 30 56 60 56S100 46 110 46" stroke="#047857" stroke-width="1.8"/><path d="M40 8V64" stroke="#94A3B8" stroke-dasharray="3 3"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'event', '실험 조건', Object.entries(EVENTS).map(([value, label]) => ({ value, label })), p.event, 3)}
      ${note('그래프는 14초 동안을 되풀이해 보여 줍니다. 세로 점선이 조건을 바꾼 순간입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const data = simulate(p.event);
    const tt = t % (T_END + 1.5);
    const idx = Math.min(data.length - 1, Math.round(Math.min(T_END, tt) / 0.05));
    const cur = data[idx];
    // 그래프
    const gx = 360, gy = 60, gw = 250, gh = 170;
    const X = (s) => gx + (s / T_END) * gw;
    const Y = (v) => gy + gh - (v / 4) * gh;
    const shown = data.slice(0, idx + 1);
    // 엽록체 그림
    const lightOn = cur.light > 0, co2On = cur.co2 > 0;
    const size = (v) => 10 + Math.min(4, v) * 7;
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${EVENTS[p.event]} · ${Math.min(T_END, tt).toFixed(1)} s</text>
      <ellipse cx="170" cy="185" rx="150" ry="120" fill="#DCFCE7" stroke="#15803D" stroke-width="2"/>
      ${[0, 1, 2].map((k) => `<g transform="translate(${70 + k * 34} 120)">${[0, 1, 2, 3].map((j) => `<rect x="0" y="${j * 12}" width="28" height="9" rx="4" fill="#16A34A" fill-opacity="${lightOn ? 0.9 : 0.4}"/>`).join('')}</g>`).join('')}
      <text x="70" y="186" font-size="10" fill="#14532D">틸라코이드 (명반응)</text>
      <text x="70" y="202" font-size="10" fill="currentColor">${lightOn ? 'H₂O → O₂ + ATP + NADPH' : '빛 없음 → ATP·NADPH 부족'}</text>
      ${lightOn ? '<path d="M40 40l40 60M70 36l30 56" stroke="#FACC15" stroke-width="3"/>' : '<text x="40" y="60" font-size="12" font-weight="800" fill="#64748B">빛 꺼짐</text>'}
      <circle cx="230" cy="230" r="52" fill="none" stroke="#047857" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="230" y="234" text-anchor="middle" font-size="10" fill="#065F46">캘빈 회로</text>
      <circle cx="230" cy="178" r="${size(cur.rubp)}" fill="#047857" fill-opacity="0.8"/><text x="230" y="182" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">RuBP</text>
      <circle cx="282" cy="250" r="${size(cur.pga / 2)}" fill="#BE185D" fill-opacity="0.8"/><text x="282" y="254" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">3PG</text>
      <text x="150" y="290" font-size="10" fill="currentColor">${co2On ? 'CO₂ 들어옴' : 'CO₂ 끊김'}</text>

      <text x="${gx}" y="${gy - 24}" font-size="12" font-weight="800" fill="currentColor">스트로마 속 물질의 양</text>
      ${axes(gx, gy, gw, gh, '시간 (s)', '상대량')}
      ${p.event !== 'none' ? `<line x1="${X(T_EVENT)}" y1="${gy}" x2="${X(T_EVENT)}" y2="${gy + gh}" stroke="#94A3B8" stroke-dasharray="4 3"/>` : ''}
      ${polyline(shown.map((d) => [X(d.s), Y(d.rubp)]), '#047857', 2.4)}
      ${polyline(shown.map((d) => [X(d.s), Y(d.pga)]), '#BE185D', 2.4)}
      <text x="${gx + 6}" y="${gy + gh + 30}" font-size="11" font-weight="700" fill="#047857">━ RuBP</text>
      <text x="${gx + 80}" y="${gy + gh + 30}" font-size="11" font-weight="700" fill="#BE185D">━ 3PG</text>
    `);
    return {
      cond: EVENTS[p.event],
      svg,
      metrics: [
        { label: 'RuBP (상대량)', value: cur.rubp.toFixed(2), color: 'teal' },
        { label: '3PG (상대량)', value: cur.pga.toFixed(2), color: 'rose' },
        { label: 'O₂ 발생', value: lightOn ? '있음' : '멈춤', color: 'indigo' },
        { label: '포도당(G3P) 생성', value: cur.sugar > 0.05 ? '진행 중' : '거의 멈춤', color: 'dark' },
      ],
    };
  },
};
