import { choice, slider, toggle, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 생명 Ⅱ-4. 1차·2차 면역 반응과 백신
const DAYS = 90;
// 처음 만난 항원: 잠복기가 길고 항체가 적게, 다시 만난 항원: 빠르고 많이
function response(day, start, memory, scale = 1) {
  const s = day - start;
  if (s < 0) return 0;
  const lag = memory ? 2 : 7, peak = memory ? 100 : 12, rise = memory ? 3 : 5, fall = memory ? 25 : 12;
  if (s < lag) return 0;
  const x = s - lag;
  return scale * peak * (x < rise ? Math.sin((x / rise) * Math.PI / 2) : Math.exp(-(x - rise) / fall));
}

export default {
  id: 'life-1-4',
  defaults: { first: 'pathogen', second: 30, same: true },
  meta: {
    tags: ['1차 면역 반응', '2차 면역 반응', '기억 세포', '백신'],
    subtitle: '같은 항원이 두 번 들어올 때 혈중 항체 농도 그래프를 비교하고, 기억 세포가 만드는 빠르고 강한 2차 반응을 확인',
    presets: [
      { label: '같은 항원 두 번', values: { first: 'pathogen', second: 30, same: true } },
      { label: '다른 항원', values: { first: 'pathogen', second: 30, same: false } },
      { label: '백신 맞고 감염', values: { first: 'vaccine', second: 45, same: true } },
    ],
    summary: [
      '항원이 처음 들어오면 보조 T 림프구의 도움을 받은 B 림프구가 형질 세포와 기억 세포로 분화하고, 형질 세포가 항체를 만듭니다. 이 1차 면역 반응은 항체가 생기기까지 시간이 오래 걸리고 양도 적습니다.',
      '같은 항원이 다시 들어오면 기억 세포가 빠르게 형질 세포로 분화해 많은 항체를 짧은 시간에 만듭니다(2차 면역 반응).',
      '백신은 병원성을 없애거나 약하게 한 항원을 넣어 1차 면역 반응을 일으켜 기억 세포를 미리 만들어 두는 것입니다. 다른 항원에는 기억 세포가 없어 다시 1차 반응이 일어납니다.',
    ],
    quizzes: [
      {
        q: '2차 면역 반응이 1차보다 빠르고 강한 까닭은?',
        options: ['항체가 몸에 계속 남아 있어서', '기억 세포가 빠르게 형질 세포로 분화해서', '항원이 약해져서'],
        answer: 1,
        exp: '1차 반응 때 만들어진 기억 세포가 같은 항원을 만나면 곧바로 형질 세포로 분화해 많은 항체를 만듭니다.',
      },
      {
        q: '항체를 만들어 분비하는 세포는?',
        options: ['기억 세포', '형질 세포', '보조 T 림프구'],
        answer: 1,
        exp: 'B 림프구에서 분화한 형질 세포가 항체를 만듭니다.',
      },
      {
        q: 'A 항원에 대한 백신을 맞은 뒤 B 항원이 들어오면?',
        options: ['B에 대해 2차 반응이 일어난다', 'B에 대해 1차 반응이 일어난다', '반응이 일어나지 않는다'],
        answer: 1,
        exp: '기억 세포는 항원마다 특이적이므로 B 항원은 처음 만나는 항원이어서 1차 반응이 일어납니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M8 6V62H114" stroke="#64748B"/><path d="M8 62H20C26 62 28 54 34 54S44 62 54 62H62C66 62 68 10 74 10S90 50 112 56" stroke="#047857" stroke-width="2"/><path d="M14 62V66M60 62V66" stroke="#DB2777" stroke-width="2"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'first', '0일째 처음 들어온 것', [{ value: 'pathogen', label: '병원체 (감염)' }, { value: 'vaccine', label: '백신' }], p.first, 2)}
      ${slider(this.id, 'second', '두 번째로 항원이 들어오는 날', { min: 15, max: 70, step: 5, value: p.second, unit: '일째' })}
      ${toggle(this.id, 'same', '두 번째도 같은 항원', p.same)}
      ${note('병원체는 처음 감염 때 증상이 나타나지만, 백신은 증상 없이 기억 세포만 만듭니다.', 'slate')}
    `;
  },

  render(p) {
    const firstScale = p.first === 'vaccine' ? 0.7 : 1;
    const gx = 56, gy = 46, gw = 400, gh = 220;
    const X = (d) => gx + (d / DAYS) * gw;
    const Y = (v) => gy + gh - (v / 125) * gh;
    const A = [], B = [];
    for (let d = 0; d <= DAYS; d += 0.5) {
      A.push([X(d), Y(response(d, 0, false, firstScale) + (p.same ? response(d, p.second, true) : 0))]);
      if (!p.same) B.push([X(d), Y(response(d, p.second, false))]);
    }
    const peak2 = p.same ? 100 : 12;
    const lag2 = p.same ? 2 : 7;
    const memory = p.same ? '있음' : '없음 (새 항원)';
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">혈중 항체 농도 · 두 번째 반응: <tspan fill="${p.same ? '#047857' : '#BE185D'}">${p.same ? '2차 면역 반응' : '다시 1차 면역 반응'}</tspan></text>
      ${axes(gx, gy, gw, gh, '날짜 (일)', '항체 농도 (상댓값)')}
      ${[0, 30, 60, 90].map((d) => `<text x="${X(d)}" y="${gy + gh + 14}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity="0.7">${d}</text>`).join('')}
      <path d="M${X(0)} ${gy + gh + 20}l-5 9h10z" fill="#DB2777"/>
      <text x="${X(0) + 8}" y="${gy + 18}" font-size="10" fill="#DB2777">${p.first === 'vaccine' ? '백신 A' : '항원 A'}</text>
      <line x1="${X(0)}" y1="${gy + 6}" x2="${X(0)}" y2="${gy + gh}" stroke="#DB2777" stroke-dasharray="3 3"/>
      <line x1="${X(p.second)}" y1="${gy + 6}" x2="${X(p.second)}" y2="${gy + gh}" stroke="${p.same ? '#DB2777' : '#7C3AED'}" stroke-dasharray="3 3"/>
      <text x="${X(p.second) + 6}" y="${gy + 18}" font-size="10" fill="${p.same ? '#DB2777' : '#7C3AED'}">항원 ${p.same ? 'A' : 'B'} (${p.second}일째)</text>
      ${polyline(A, '#047857', 2.6)}
      ${B.length ? polyline(B, '#7C3AED', 2.4) : ''}
      <text x="${gx + gw}" y="${gy + gh - 8}" text-anchor="end" font-size="10" fill="#047857">— A에 대한 항체</text>
      ${B.length ? `<text x="${gx + gw}" y="${gy + gh - 22}" text-anchor="end" font-size="10" fill="#7C3AED">— B에 대한 항체</text>` : ''}
      <g transform="translate(480 56)">
        <rect width="140" height="230" rx="14" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
        <text x="70" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">두 번째 반응</text>
        <text x="14" y="52" font-size="10" fill="currentColor" fill-opacity="0.7">기억 세포</text>
        <text x="14" y="70" font-size="12" font-weight="800" fill="${p.same ? '#047857' : '#BE185D'}">${memory}</text>
        <text x="14" y="100" font-size="10" fill="currentColor" fill-opacity="0.7">항체가 생기기까지</text>
        <text x="14" y="118" font-size="12" font-weight="800" fill="currentColor">약 ${lag2}일</text>
        <text x="14" y="148" font-size="10" fill="currentColor" fill-opacity="0.7">최대 항체 농도</text>
        <text x="14" y="166" font-size="12" font-weight="800" fill="currentColor">${peak2} (1차의 ${(peak2 / 12).toFixed(0)}배)</text>
        <text x="14" y="200" font-size="9" fill="currentColor" fill-opacity="0.6">B 림프구 → 형질 세포 → 항체</text>
      </g>
    `);
    return {
      cond: `${p.first === 'vaccine' ? '백신' : '감염'} → ${p.second}일째 ${p.same ? '같은' : '다른'} 항원`,
      svg,
      metrics: [
        { label: '1차 반응 최대 항체', value: `${(12 * firstScale).toFixed(0)}`, color: 'teal' },
        { label: '두 번째 최대 항체', value: `${peak2}`, color: p.same ? 'teal' : 'rose' },
        { label: '두 번째 잠복기', value: `${lag2}일`, color: 'indigo' },
        { label: '처음 감염 때 증상', value: p.first === 'vaccine' ? '없음' : '있음', color: 'amber' },
      ],
    };
  },
};
