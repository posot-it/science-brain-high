import { choice, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 생명 Ⅱ-3. 혈당량 조절과 호르몬 (인슐린 · 글루카곤 음성 피드백)
const T_END = 300, MEAL_AT = 30, EX_AT = 180;
const TYPES = { none: '건강한 사람', t1: '1형 당뇨 (인슐린 분비 안 됨)', t2: '2형 당뇨 (인슐린에 잘 반응 안 함)' };

function simulate(meal, exercise, type) {
  const key = `${meal}|${exercise}|${type}`;
  if (simulate.cache.key === key) return simulate.cache.data;
  const I0 = 6, Gn0 = 4;
  const sens = type === 't2' ? 0.15 : 1; // 2형: 표적 세포가 인슐린에 잘 반응하지 않음
  const sec = type === 't1' ? 0.02 : 1; // 1형: 인슐린이 거의 분비되지 않음
  let G = type === 'none' ? 90 : 140, I = I0 * sec, Gn = Gn0;
  const data = [];
  const dt = 0.5;
  for (let s = 0; s <= T_END + 1e-9; s += dt) {
    data.push({ s, G, I, Gn });
    const absorb = s >= MEAL_AT ? meal * 4.5 * ((s - MEAL_AT) / 30) * Math.exp(-(s - MEAL_AT) / 30) : 0;
    const use = s >= EX_AT && s < EX_AT + 45 ? exercise * 0.7 : 0;
    const dG = absorb - 0.012 * sens * (I - I0) * G / 10 - 0.006 * (G - 90) - use + 0.25 * (Gn - Gn0);
    const dI = sec * 0.08 * Math.max(0, G - 95) - 0.08 * (I - I0 * sec);
    const dGn = 0.06 * Math.max(0, 85 - G) - 0.06 * (Gn - Gn0);
    G = Math.max(30, G + dG * dt); I = Math.max(0, I + dI * dt); Gn = Math.max(0, Gn + dGn * dt);
  }
  simulate.cache = { key, data };
  return data;
}
simulate.cache = {};

export default {
  id: 'life-1-3',
  defaults: { meal: 2, exercise: 1, type: 'none' },
  animated: true,
  meta: {
    tags: ['인슐린', '글루카곤', '음성 피드백', '당뇨병'],
    subtitle: '식사와 운동 뒤 혈당량이 바뀔 때 이자에서 인슐린과 글루카곤이 분비되어 혈당량을 되돌리는 과정',
    presets: [
      { label: '건강한 사람', values: { meal: 2, exercise: 1, type: 'none' } },
      { label: '1형 당뇨', values: { meal: 2, exercise: 1, type: 't1' } },
      { label: '2형 당뇨', values: { meal: 2, exercise: 1, type: 't2' } },
      { label: '굶고 운동만', values: { meal: 0, exercise: 2, type: 'none' } },
    ],
    summary: [
      '혈당량이 높아지면 이자의 β세포에서 인슐린이 분비되어 간에서 포도당을 글리코젠으로 합성하고, 세포가 포도당을 흡수하게 해 혈당량을 낮춥니다.',
      '혈당량이 낮아지면 이자의 α세포에서 글루카곤이 분비되어 간에서 글리코젠을 포도당으로 분해해 혈당량을 높입니다. 이렇게 결과가 원인을 억제하는 방식을 음성 피드백이라고 합니다.',
      '1형 당뇨병은 인슐린이 분비되지 않고, 2형 당뇨병은 인슐린은 분비되지만 표적 세포가 잘 반응하지 않아 혈당량이 높게 유지됩니다.',
    ],
    quizzes: [
      {
        q: '식사 직후 혈중 농도가 높아지는 호르몬은?',
        options: ['글루카곤', '인슐린', '두 호르몬 모두 감소'],
        answer: 1,
        exp: '혈당량이 오르면 β세포에서 인슐린 분비가 늘고, 글루카곤 분비는 줄어듭니다.',
      },
      {
        q: '글루카곤이 간에서 일으키는 작용은?',
        options: ['포도당 → 글리코젠', '글리코젠 → 포도당', '포도당 → 지방'],
        answer: 1,
        exp: '글루카곤은 간의 글리코젠을 포도당으로 분해해 혈액으로 내보냅니다.',
      },
      {
        q: '인슐린을 주사해도 혈당이 잘 내려가지 않는 경우는?',
        options: ['1형 당뇨병', '2형 당뇨병', '건강한 사람'],
        answer: 1,
        exp: '2형 당뇨병은 표적 세포가 인슐린에 잘 반응하지 않는 것이 원인이라 인슐린만으로는 효과가 적습니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M8 6V62H114" stroke="#64748B"/><path d="M8 44H24C34 44 36 14 48 16S62 40 74 42H112" stroke="#DB2777" stroke-width="2"/><path d="M8 56H28C40 56 44 30 56 32S70 54 82 54H112" stroke="#0284C7" stroke-width="1.6"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'meal', `${MEAL_AT}분에 먹는 탄수화물`, [{ value: 0, label: '안 먹음' }, { value: 1, label: '조금' }, { value: 2, label: '보통' }, { value: 3, label: '많이' }], p.meal, 4)}
      ${choice(this.id, 'exercise', `${EX_AT}분부터 45분 운동`, [{ value: 0, label: '안 함' }, { value: 1, label: '가볍게' }, { value: 2, label: '세게' }], p.exercise, 3)}
      ${choice(this.id, 'type', '대상', Object.entries(TYPES).map(([value, label]) => ({ value, label })), p.type, 1)}
      ${note('정상 공복 혈당량은 약 70~100 mg/dL입니다. 호르몬 농도는 상댓값입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const data = simulate(p.meal, p.exercise, p.type);
    const tt = Math.min(T_END, ((t % 13) / 12) * T_END);
    const idx = Math.min(data.length - 1, Math.round(tt / 0.5));
    const cur = data[idx];
    const gx = 56, gy = 46, gw = 380, gh = 120, hy = 196, hh = 90;
    const X = (s) => gx + (s / T_END) * gw;
    const YG = (g) => gy + gh - ((Math.min(g, 300) - 40) / 260) * gh;
    const hMax = Math.max(20, ...data.map((d) => d.I));
    const YH = (v) => hy + hh - (v / hMax) * hh;
    const shown = data.slice(0, idx + 1);
    const peak = Math.max(...data.map((d) => d.G));
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${Math.round(tt)}분 · 혈당량 ${cur.G.toFixed(0)} mg/dL · ${TYPES[p.type]}</text>
      <rect x="${gx}" y="${YG(100)}" width="${gw}" height="${YG(70) - YG(100)}" fill="#10B981" fill-opacity="0.1"/>
      ${axes(gx, gy, gw, gh, '', '혈당량 (mg/dL)')}
      ${[100, 200, 300].map((g) => `<text x="${gx - 6}" y="${YG(g) + 4}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.7">${g}</text>`).join('')}
      ${p.meal ? `<line x1="${X(MEAL_AT)}" y1="${gy}" x2="${X(MEAL_AT)}" y2="${hy + hh}" stroke="#D97706" stroke-dasharray="3 3"/><text x="${X(MEAL_AT) + 4}" y="${gy + 10}" font-size="9" fill="#D97706">식사</text>` : ''}
      ${p.exercise ? `<rect x="${X(EX_AT)}" y="${gy}" width="${X(EX_AT + 45) - X(EX_AT)}" height="${hy + hh - gy}" fill="#0284C7" fill-opacity="0.06"/><text x="${X(EX_AT) + 4}" y="${gy + 10}" font-size="9" fill="#0284C7">운동</text>` : ''}
      ${polyline(shown.map((d) => [X(d.s), YG(d.G)]), '#DB2777', 2.6)}
      ${axes(gx, hy, gw, hh, '시간 (분)', '호르몬 (상댓값)')}
      ${[0, 100, 200, 300].map((s) => `<text x="${X(s)}" y="${hy + hh + 13}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">${s}</text>`).join('')}
      ${polyline(shown.map((d) => [X(d.s), YH(d.I)]), '#0284C7', 2.2)}
      ${polyline(shown.map((d) => [X(d.s), YH(d.Gn)]), '#D97706', 2.2, '5 3')}
      <text x="${gx + gw - 4}" y="${hy + 10}" text-anchor="end" font-size="10" fill="#0284C7">— 인슐린</text>
      <text x="${gx + gw - 4}" y="${hy + 24}" text-anchor="end" font-size="10" fill="#D97706">- - 글루카곤</text>
      <g transform="translate(470 60)">
        <rect width="150" height="230" rx="14" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
        <text x="75" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">이자 → 간</text>
        <circle cx="45" cy="60" r="${8 + Math.min(18, cur.I * 0.6)}" fill="#0284C7" fill-opacity="0.25" stroke="#0284C7"/>
        <text x="45" y="64" text-anchor="middle" font-size="10" font-weight="700" fill="#0369A1">β세포</text>
        <circle cx="108" cy="60" r="${8 + Math.min(18, cur.Gn * 1.5)}" fill="#D97706" fill-opacity="0.25" stroke="#D97706"/>
        <text x="108" y="64" text-anchor="middle" font-size="10" font-weight="700" fill="#B45309">α세포</text>
        <text x="75" y="112" text-anchor="middle" font-size="10" fill="currentColor">간에서</text>
        <text x="75" y="134" text-anchor="middle" font-size="11" font-weight="800" fill="${cur.I > 9 ? '#0284C7' : cur.Gn > 5 ? '#D97706' : 'currentColor'}">${cur.I > 9 ? '포도당 → 글리코젠' : cur.Gn > 5 ? '글리코젠 → 포도당' : '큰 변화 없음'}</text>
        <text x="75" y="172" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${cur.G > 100 ? '혈당 높음 → 인슐린 ↑' : cur.G < 75 ? '혈당 낮음 → 글루카곤 ↑' : '정상 범위'}</text>
        <text x="75" y="200" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.6">원 크기 = 분비량</text>
      </g>
    `);
    return {
      cond: `${TYPES[p.type]} · 탄수화물 ${['없음', '조금', '보통', '많이'][p.meal]} · 운동 ${['없음', '가볍게', '세게'][p.exercise]}`,
      svg,
      metrics: [
        { label: '지금 혈당량', value: `${cur.G.toFixed(0)}`, color: 'rose' },
        { label: '최고 혈당량', value: `${peak.toFixed(0)}`, color: peak > 180 ? 'rose' : 'amber' },
        { label: '인슐린', value: cur.I.toFixed(1), color: 'indigo' },
        { label: '글루카곤', value: cur.Gn.toFixed(1), color: 'amber' },
      ],
    };
  },
};
