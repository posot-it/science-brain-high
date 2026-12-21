import { choice, slider, note, stageSvg, polyline } from '../../lab-kit/ui.js';

// 전자기 Ⅲ-2. 상자 속 입자 (1차원 무한 퍼텐셜 우물 속 전자)
const E1 = (L) => 0.376 / (L * L); // eV, L: nm (h²/8mL²)

export default {
  id: 'em-3-4',
  defaults: { L: 0.5, n: 2, show: 'psi' },
  animated: true,
  meta: {
    tags: ['정상파', '양자화된 에너지', '확률 밀도'],
    subtitle: '좁은 상자에 갇힌 전자의 파동 함수와 띄엄띄엄한 에너지 준위',
    presets: [
      { label: '바닥상태 (n = 1)', values: { n: 1, L: 0.5, show: 'psi' } },
      { label: '확률 밀도 보기 (n = 3)', values: { n: 3, L: 0.5, show: 'prob' } },
      { label: '상자 너비 2배 → 에너지 1/4', values: { n: 2, L: 1, show: 'psi' } },
    ],
    summary: [
      '상자에 갇힌 입자의 물질파는 양 벽에서 진폭이 0인 정상파만 가능하므로 파장이 λ = 2L / n (n = 1, 2, 3 …)으로 정해집니다.',
      '그래서 에너지도 띄엄띄엄한 값만 가집니다: Eₙ = n²h² / (8mL²). 에너지는 n²에 비례하고 상자 너비의 제곱에 반비례하며, 가장 낮은 에너지도 0이 아닙니다.',
      '파동 함수의 제곱 |ψ|²은 그 위치에서 입자를 발견할 확률 밀도이며, 마디(n − 1개)에서는 입자가 발견되지 않습니다.',
    ],
    quizzes: [
      {
        q: 'n = 3인 상태의 에너지는 바닥상태(n = 1) 에너지의 몇 배?',
        options: ['3배', '6배', '9배'],
        answer: 2,
        exp: 'Eₙ ∝ n²이므로 3² = 9배입니다.',
      },
      {
        q: '상자의 너비를 2배로 늘리면 바닥상태 에너지는?',
        options: ['2배', '1/2배', '1/4배'],
        answer: 2,
        exp: 'Eₙ ∝ 1/L²이므로 너비가 2배면 에너지는 1/4배입니다.',
      },
      {
        q: 'n = 2 상태에서 상자 한가운데서 전자를 발견할 확률 밀도는?',
        options: ['가장 크다', '0이다', '양 끝과 같다'],
        answer: 1,
        exp: 'n = 2 파동 함수는 가운데에 마디가 하나 있어서 그곳의 확률 밀도가 0입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M20 6V62H100V6" stroke="#334155" stroke-width="2"/><path d="M20 56H100M20 40H100M20 14H100" stroke="#94A3B8"/><path d="M20 40C34 26 46 26 60 40S86 54 100 40" stroke="#BE185D" stroke-width="1.8"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'n', '양자수 n', [1, 2, 3, 4, 5].map((n) => ({ value: n, label: `n = ${n}` })), p.n, 3)}
      ${slider(this.id, 'L', '상자 너비 L', { min: 0.2, max: 1.2, step: 0.1, value: p.L, unit: 'nm', fmt: (v) => v.toFixed(1) })}
      ${choice(this.id, 'show', '그래프', [{ value: 'psi', label: '파동 함수 ψ' }, { value: 'prob', label: '확률 밀도 |ψ|²' }], p.show, 2)}
      ${note('상자 안에 갇힌 전자 1개입니다. 오른쪽 사다리는 n = 1~5 에너지 준위입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const e1 = E1(p.L);
    const En = (n) => n * n * e1;
    const wx0 = 60, wx1 = 360, base = 300, top = 40;
    const eMax = En(5) * 1.05;
    const Y = (e) => base - (e / eMax) * (base - top);
    const amp = 42;
    const yn = Y(En(p.n));
    const osc = Math.cos(t * 2 * p.n * p.n * 0.6); // 시간에 따라 진동 (실수부)
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const s = i / 120;
      const psi = Math.sin(p.n * Math.PI * s);
      const v = p.show === 'psi' ? psi * osc : psi * psi;
      pts.push([wx0 + s * (wx1 - wx0), yn - v * amp]);
    }
    const levels = [1, 2, 3, 4, 5].map((n) => `
      <line x1="${wx0}" y1="${Y(En(n))}" x2="${wx1}" y2="${Y(En(n))}" stroke="${n === p.n ? '#3730A3' : '#CBD5E1'}" stroke-width="${n === p.n ? 1.6 : 1}" stroke-dasharray="${n === p.n ? '' : '4 3'}"/>
      <text x="${wx1 + 22}" y="${Y(En(n)) + 4}" font-size="10" font-family="JetBrains Mono" fill="${n === p.n ? '#3730A3' : 'currentColor'}" fill-opacity="${n === p.n ? 1 : 0.6}">n=${n} · ${En(n).toFixed(2)} eV</text>`).join('');
    const nodes = Array.from({ length: p.n - 1 }, (_, i) => `<circle cx="${wx0 + ((i + 1) / p.n) * (wx1 - wx0)}" cy="${yn}" r="3.5" fill="#BE185D"/>`).join('');

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">상자 너비 ${p.L.toFixed(1)} nm · n = ${p.n} (${p.show === 'psi' ? '파동 함수' : '확률 밀도'})</text>
      <rect x="${wx0 - 14}" y="${top - 6}" width="14" height="${base - top + 6}" fill="#64748B"/>
      <rect x="${wx1}" y="${top - 6}" width="14" height="${base - top + 6}" fill="#64748B"/>
      <line x1="${wx0}" y1="${base}" x2="${wx1}" y2="${base}" stroke="#64748B" stroke-width="2"/>
      ${levels}
      ${p.show === 'prob' ? `<path d="M${wx0} ${yn}${pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('')}L${wx1} ${yn}Z" fill="#BE185D" fill-opacity="0.18"/>` : ''}
      ${polyline(pts, '#BE185D', 2.4)}
      ${nodes}
      <line x1="${wx0}" y1="${base + 14}" x2="${wx1}" y2="${base + 14}" stroke="currentColor" stroke-opacity="0.4"/>
      <text x="${(wx0 + wx1) / 2}" y="${base + 28}" text-anchor="middle" font-size="10" fill="currentColor">L = ${p.L.toFixed(1)} nm · 파장 λ = 2L/n = ${((2 * p.L) / p.n).toFixed(2)} nm</text>
    `);
    return {
      cond: `L = ${p.L.toFixed(1)} nm · n = ${p.n}`,
      svg,
      metrics: [
        { label: `에너지 E${'₁₂₃₄₅'[p.n - 1]}`, value: `${En(p.n).toFixed(2)} eV`, color: 'indigo' },
        { label: '바닥상태 E₁', value: `${e1.toFixed(2)} eV`, color: 'teal' },
        { label: '물질파 파장', value: `${((2 * p.L) / p.n).toFixed(2)} nm`, color: 'rose' },
        { label: '마디 수 (벽 제외)', value: `${p.n - 1}개`, color: 'dark' },
      ],
    };
  },
};
