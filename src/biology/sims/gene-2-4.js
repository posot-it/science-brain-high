import { slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 유전 Ⅱ-2. 하디-바인베르크 평형과 유전적 부동
const GENS = 60, RUNS = 6, T_LOOP = 12;
const RUN_COLORS = ['#047857', '#0284C7', '#DB2777', '#D97706', '#7C3AED', '#475569'];

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// 한 세대: 2N개의 대립유전자를 부모 집단에서 무작위로 뽑는다
function simulate(p0, N, seed) {
  const key = `${p0}|${N}|${seed}`;
  if (simulate.cache.key === key) return simulate.cache.runs;
  const runs = [];
  for (let k = 0; k < RUNS; k++) {
    const r = rng(seed * 1009 + k * 31 + N);
    const line = [p0];
    let p = p0;
    for (let g = 1; g <= GENS; g++) {
      if (p > 0 && p < 1) {
        let c = 0;
        for (let i = 0; i < 2 * N; i++) if (r() < p) c++;
        p = c / (2 * N);
      }
      line.push(p);
    }
    runs.push(line);
  }
  simulate.cache = { key, runs };
  return runs;
}
simulate.cache = {};

export default {
  id: 'gene-2-4',
  defaults: { p0: 0.5, N: 50, seed: 1 },
  animated: true,
  meta: {
    tags: ['유전자풀', '대립유전자 빈도', '유전적 부동', '병목 효과'],
    subtitle: '대립유전자 빈도로 유전자형 빈도를 구하고, 집단 크기에 따라 빈도가 우연히 요동치는 유전적 부동을 관찰',
    presets: [
      { label: '큰 집단 (거의 평형)', values: { p0: 0.5, N: 1000, seed: 1 } },
      { label: '작은 집단 (부동 큼)', values: { p0: 0.5, N: 10, seed: 1 } },
      { label: '희귀 대립유전자', values: { p0: 0.1, N: 50, seed: 2 } },
    ],
    summary: [
      '집단이 충분히 크고, 돌연변이·자연 선택·이주가 없으며, 무작위로 교배하면 세대가 지나도 대립유전자 빈도가 변하지 않습니다(하디-바인베르크 평형).',
      '평형 집단에서 A의 빈도가 p, a의 빈도가 q(p + q = 1)이면 유전자형 빈도는 AA = p², Aa = 2pq, aa = q²입니다.',
      '집단이 작으면 다음 세대에 어떤 대립유전자가 전해질지가 우연에 크게 좌우되어 빈도가 요동치다가 한쪽이 사라지기도 합니다. 이것이 유전적 부동이며, 병목 효과와 창시자 효과가 그 예입니다.',
    ],
    quizzes: [
      {
        q: '평형 집단에서 열성 표현형(aa)의 빈도가 0.16이면 a의 빈도는?',
        options: ['0.16', '0.4', '0.84'],
        answer: 1,
        exp: 'q² = 0.16이므로 q = 0.4입니다. 그러면 p = 0.6, Aa = 2pq = 0.48입니다.',
      },
      {
        q: '유전적 부동의 영향이 가장 크게 나타나는 집단은?',
        options: ['개체 수가 아주 많은 집단', '개체 수가 적은 집단', '이주가 활발한 집단'],
        answer: 1,
        exp: '개체 수가 적을수록 우연히 뽑히는 대립유전자의 차이가 빈도에 크게 반영됩니다.',
      },
      {
        q: '하디-바인베르크 평형이 유지되기 위한 조건이 아닌 것은?',
        options: ['무작위 교배', '자연 선택이 없음', '집단 크기가 작음'],
        answer: 2,
        exp: '집단이 작으면 유전적 부동이 일어나 빈도가 변합니다. 평형은 집단이 충분히 클 때 성립합니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M10 6V62H114" stroke="#64748B"/><path d="M10 34L30 30L50 40L70 22L90 14L110 6" stroke="#047857" stroke-width="2"/><path d="M10 34L30 42L50 50L70 58L90 62L110 62" stroke="#DB2777" stroke-width="2"/><path d="M10 34H110" stroke="#94A3B8" stroke-dasharray="3 3"/></svg>`,
  },

  controls(p) {
    return `
      ${slider(this.id, 'p0', '처음 A의 빈도 p', { min: 0.05, max: 0.95, step: 0.05, value: p.p0, fmt: (v) => v.toFixed(2) })}
      ${slider(this.id, 'N', '집단 크기 N', { min: 10, max: 1000, step: 10, value: p.N, unit: '개체' })}
      ${slider(this.id, 'seed', '다시 해 보기 (번호)', { min: 1, max: 30, step: 1, value: p.seed, unit: '회' })}
      ${note(`집단 ${RUNS}개를 따로 ${GENS}세대 동안 키웁니다. 점선은 평형일 때(빈도 그대로)의 예상입니다.`, 'slate')}
    `;
  },

  render(p, t = 0) {
    const runs = simulate(p.p0, p.N, p.seed);
    const shown = Math.min(GENS, Math.floor(((t % (T_LOOP + 2)) / T_LOOP) * GENS));
    const gx = 56, gy = 50, gw = 340, gh = 230;
    const X = (g) => gx + (g / GENS) * gw;
    const Y = (v) => gy + gh - v * gh;
    const lines = runs.map((line, k) => polyline(line.slice(0, shown + 1).map((v, g) => [X(g), Y(v)]), RUN_COLORS[k], 1.8)).join('');
    const now = runs.map((l) => l[shown]);
    const fixed = now.filter((v) => v === 1).length, lost = now.filter((v) => v === 0).length;
    const mean = now.reduce((a, b) => a + b, 0) / RUNS;
    const q = 1 - p.p0;
    const geno = [['AA', p.p0 * p.p0, '#047857'], ['Aa', 2 * p.p0 * q, '#0284C7'], ['aa', q * q, '#DB2777']];
    const bars = geno.map(([lb, v, c], i) => `
      <rect x="${450 + i * 56}" y="${270 - v * 180}" width="40" height="${v * 180}" rx="4" fill="${c}" fill-opacity="0.8"/>
      <text x="${470 + i * 56}" y="${264 - v * 180}" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="currentColor">${v.toFixed(2)}</text>
      <text x="${470 + i * 56}" y="288" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${lb}</text>`).join('');
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">집단 ${p.N}개체 · ${shown}세대째 · A가 고정 ${fixed}개, 사라짐 ${lost}개</text>
      ${axes(gx, gy, gw, gh, '세대', 'A의 빈도 p')}
      ${[0, 0.5, 1].map((v) => `<text x="${gx - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">${v}</text>`).join('')}
      ${[0, 30, 60].map((g) => `<text x="${X(g)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${g}</text>`).join('')}
      <line x1="${gx}" y1="${Y(p.p0)}" x2="${gx + gw}" y2="${Y(p.p0)}" stroke="#94A3B8" stroke-dasharray="5 4"/>
      ${lines}
      <text x="440" y="66" font-size="11" font-weight="700" fill="currentColor">처음 세대 유전자형 빈도</text>
      <text x="440" y="82" font-size="10" fill="currentColor" fill-opacity="0.7">p² : 2pq : q² (무작위 교배)</text>
      <line x1="440" y1="270" x2="620" y2="270" stroke="currentColor" stroke-opacity="0.4"/>
      ${bars}
      <text x="440" y="316" font-size="10" fill="currentColor" fill-opacity="0.7">p + q = ${p.p0.toFixed(2)} + ${q.toFixed(2)} = 1</text>
    `);
    return {
      cond: `처음 p = ${p.p0.toFixed(2)} · 집단 ${p.N}개체 · ${shown}세대`,
      svg,
      metrics: [
        { label: '이형 접합자 2pq', value: (2 * p.p0 * q).toFixed(2), color: 'indigo' },
        { label: '평균 p (6개 집단)', value: mean.toFixed(2), color: 'teal' },
        { label: 'A 고정 / 사라짐', value: `${fixed} / ${lost}`, color: 'rose' },
        { label: '집단 간 p 범위', value: `${Math.min(...now).toFixed(2)}~${Math.max(...now).toFixed(2)}`, color: 'amber', small: true },
      ],
    };
  },
};
