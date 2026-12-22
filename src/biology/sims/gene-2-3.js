import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 유전 Ⅱ-1. 멘델 유전과 교배 실험 (퍼넷 사각형 · 검정 교배)
const MONO = ['AA', 'Aa', 'aa'];
const DI = ['AABB', 'AaBb', 'Aabb', 'aaBb', 'aabb'];

function gametes(g) {
  if (g.length === 2) return [g[0], g[1]];
  const out = [];
  for (const a of [g[0], g[1]]) for (const b of [g[2], g[3]]) out.push(a + b);
  return out;
}
function combine(x, y) {
  const sortPair = (a, b) => (a === a.toUpperCase() ? a + b : b + a);
  if (x.length === 1) return sortPair(x, y);
  return sortPair(x[0], y[0]) + sortPair(x[1], y[1]);
}
const has = (g, A) => g.includes(A);
function phenotype(g, dom) {
  if (g.length === 2) {
    if (dom === 'incomplete') return g === 'AA' ? '붉은 꽃' : g === 'Aa' ? '분홍 꽃' : '흰 꽃';
    return has(g, 'A') ? '둥근 완두' : '주름진 완두';
  }
  return `${has(g, 'A') ? '둥글고' : '주름지고'} ${has(g, 'B') ? '노랑' : '초록'}`;
}
const COLOR = {
  '붉은 꽃': '#DC2626', '분홍 꽃': '#F472B6', '흰 꽃': '#CBD5E1', '둥근 완두': '#047857', '주름진 완두': '#A3A3A3',
  '둥글고 노랑': '#EAB308', '둥글고 초록': '#16A34A', '주름지고 노랑': '#D97706', '주름지고 초록': '#64748B',
};
// 같은 값이면 같은 결과가 나오는 난수
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export default {
  id: 'gene-2-3',
  defaults: { kind: 'mono', p1: 'Aa', p2: 'Aa', dom: 'complete', n: 100, seed: 1 },
  meta: {
    tags: ['우열의 원리', '분리의 법칙', '독립의 법칙', '검정 교배'],
    subtitle: '부모의 유전자형을 골라 퍼넷 사각형으로 자손의 비를 구하고, 실제로 자손을 뽑아 기대비와 비교',
    presets: [
      { label: '단성 잡종 Aa × Aa', values: { kind: 'mono', p1: 'Aa', p2: 'Aa', dom: 'complete' } },
      { label: '중간 유전 (분꽃)', values: { kind: 'mono', p1: 'Aa', p2: 'Aa', dom: 'incomplete' } },
      { label: '양성 잡종 9:3:3:1', values: { kind: 'di', p1: 'AaBb', p2: 'AaBb' } },
      { label: '검정 교배 AaBb × aabb', values: { kind: 'di', p1: 'AaBb', p2: 'aabb' } },
    ],
    summary: [
      '대립유전자 쌍은 생식세포를 만들 때 서로 분리되어 각각 다른 생식세포로 들어갑니다(분리의 법칙). 그래서 Aa × Aa의 자손은 AA : Aa : aa = 1 : 2 : 1, 표현형은 우성 : 열성 = 3 : 1입니다.',
      '서로 다른 상동 염색체에 있는 두 쌍의 대립유전자는 독립적으로 생식세포에 들어갑니다(독립의 법칙). AaBb × AaBb의 자손 표현형은 9 : 3 : 3 : 1입니다.',
      '우성 표현형 개체를 열성 동형 접합자(aa, aabb)와 교배하는 검정 교배를 하면 자손의 표현형 비가 곧 그 개체가 만드는 생식세포의 비가 되어 유전자형을 알 수 있습니다.',
    ],
    quizzes: [
      {
        q: 'Aa × aa 교배에서 열성 표현형 자손의 비율은?',
        options: ['1/4', '1/2', '3/4'],
        answer: 1,
        exp: 'Aa는 A와 a를 1:1로, aa는 a만 만듭니다. 자손은 Aa : aa = 1 : 1이므로 1/2입니다.',
      },
      {
        q: 'AaBb × AaBb에서 aabb 자손이 나올 확률은?',
        options: ['1/4', '1/8', '1/16'],
        answer: 2,
        exp: '두 유전자가 독립이므로 aa(1/4) × bb(1/4) = 1/16입니다.',
      },
      {
        q: '분꽃 Aa(분홍) × Aa(분홍)의 자손 표현형 비는?',
        options: ['3 : 1', '1 : 2 : 1', '1 : 1'],
        answer: 1,
        exp: '중간 유전에서는 유전자형마다 표현형이 달라 붉은색 : 분홍색 : 흰색 = 1 : 2 : 1입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><g stroke="#64748B"><rect x="34" y="8" width="56" height="56"/><path d="M62 8V64M34 36H90"/></g><rect x="35" y="9" width="26" height="26" fill="#047857" fill-opacity=".7"/><rect x="63" y="9" width="26" height="26" fill="#047857" fill-opacity=".5"/><rect x="35" y="37" width="26" height="26" fill="#047857" fill-opacity=".5"/><rect x="63" y="37" width="26" height="26" fill="#A3A3A3" fill-opacity=".6"/><text x="16" y="26" font-size="10" fill="#475569">A</text><text x="16" y="54" font-size="10" fill="#475569">a</text></svg>`,
  },

  controls(p) {
    const list = p.kind === 'mono' ? MONO : DI;
    const opts = list.map((g) => ({ value: g, label: g }));
    return `
      ${choice(this.id, 'kind', '교배 종류', [{ value: 'mono', label: '한 쌍 (A/a)' }, { value: 'di', label: '두 쌍 (A/a, B/b)' }], p.kind, 2)}
      ${choice(this.id, 'p1', '어버이 1', opts, list.includes(p.p1) ? p.p1 : list[1], 3)}
      ${choice(this.id, 'p2', '어버이 2', opts, list.includes(p.p2) ? p.p2 : list[1], 3)}
      ${p.kind === 'mono' ? choice(this.id, 'dom', '우열 관계', [{ value: 'complete', label: '완전 우성 (완두)' }, { value: 'incomplete', label: '중간 유전 (분꽃)' }], p.dom, 2) : ''}
      ${slider(this.id, 'n', '실제로 얻은 자손 수', { min: 16, max: 800, step: 16, value: p.n, unit: '개체' })}
      ${slider(this.id, 'seed', '다시 교배하기 (번호)', { min: 1, max: 30, step: 1, value: p.seed, unit: '회' })}
      ${note('자손 수가 적으면 실제 비가 기대비에서 많이 벗어납니다. 자손 수를 늘려 보세요.', 'slate')}
    `;
  },

  render(p) {
    const kind = p.kind;
    const list = kind === 'mono' ? MONO : DI;
    const p1 = list.includes(p.p1) ? p.p1 : list[1];
    const p2 = list.includes(p.p2) ? p.p2 : list[1];
    const g1 = gametes(p1), g2 = gametes(p2);
    const cells = g1.map((a) => g2.map((b) => combine(a, b)));
    const flat = cells.flat();
    const counts = {};
    flat.forEach((g) => { const ph = phenotype(g, p.dom); counts[ph] = (counts[ph] || 0) + 1; });
    const order = Object.keys(COLOR).filter((k) => counts[k]);
    // 실제 자손 뽑기
    const r = rng(p.seed * 7919 + p.n);
    const obs = {};
    for (let i = 0; i < p.n; i++) {
      const g = combine(g1[Math.floor(r() * g1.length)], g2[Math.floor(r() * g2.length)]);
      const ph = phenotype(g, p.dom); obs[ph] = (obs[ph] || 0) + 1;
    }
    const k = g1.length;
    const size = k === 2 ? 100 : 58, px = 70, py = 70;
    const square = cells.map((row, i) => row.map((g, j) => {
      const ph = phenotype(g, p.dom);
      return `<rect x="${px + j * size}" y="${py + i * size}" width="${size - 2}" height="${size - 2}" rx="6" fill="${COLOR[ph]}" fill-opacity="0.55"/>
        <text x="${px + j * size + size / 2 - 1}" y="${py + i * size + size / 2 + 4}" text-anchor="middle" font-size="${k === 2 ? 16 : 12}" font-weight="800" font-family="JetBrains Mono" fill="currentColor">${g}</text>`;
    }).join('')).join('');
    const heads = g2.map((g, j) => `<text x="${px + j * size + size / 2}" y="${py - 10}" text-anchor="middle" font-size="12" font-weight="700" font-family="JetBrains Mono" fill="#0284C7">${g}</text>`).join('')
      + g1.map((g, i) => `<text x="${px - 10}" y="${py + i * size + size / 2 + 4}" text-anchor="end" font-size="12" font-weight="700" font-family="JetBrains Mono" fill="#DB2777">${g}</text>`).join('');
    const total = flat.length;
    const bx = 330, bw = 180;
    const bars = order.map((ph, i) => {
      const e = counts[ph] / total, o = (obs[ph] || 0) / p.n;
      const y = 84 + i * 56;
      return `
        <text x="${bx}" y="${y}" font-size="11" font-weight="700" fill="currentColor">${ph}</text>
        <rect x="${bx}" y="${y + 6}" width="${bw * e}" height="12" rx="3" fill="${COLOR[ph]}" fill-opacity="0.45"/>
        <rect x="${bx}" y="${y + 20}" width="${bw * o}" height="12" rx="3" fill="${COLOR[ph]}"/>
        <text x="${bx + bw + 8}" y="${y + 16}" font-size="10" font-family="JetBrains Mono" fill="currentColor" fill-opacity="0.7">기대 ${counts[ph]}/${total}</text>
        <text x="${bx + bw + 8}" y="${y + 30}" font-size="10" font-family="JetBrains Mono" fill="currentColor">실제 ${obs[ph] || 0}</text>`;
    }).join('');
    const g = (a, b) => (b ? g(b, a % b) : a);
    const div = order.reduce((acc, ph) => g(acc, counts[ph]), 0) || 1;
    const ratio = order.map((ph) => counts[ph] / div).join(' : ');
    const chi = order.reduce((s, ph) => { const E = (counts[ph] / total) * p.n; return s + ((obs[ph] || 0) - E) ** 2 / E; }, 0);
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${p1} × ${p2} · 표현형 비 ${ratio}</text>
      <text x="${px}" y="48" font-size="10" fill="currentColor" fill-opacity="0.65">퍼넷 사각형 (가로·세로 = 생식세포)</text>
      ${heads}${square}
      <text x="${bx}" y="60" font-size="11" fill="currentColor" fill-opacity="0.75">연한 막대 = 기대 비율 · 진한 막대 = 실제 ${p.n}개체</text>
      ${bars}
    `);
    return {
      cond: `${p1} × ${p2}${kind === 'mono' && p.dom === 'incomplete' ? ' (중간 유전)' : ''} · 자손 ${p.n}개체`,
      svg,
      metrics: [
        { label: '표현형 기대비', value: ratio, color: 'teal', small: order.length > 2 },
        { label: '생식세포 종류', value: `${new Set(g1).size} × ${new Set(g2).size}`, color: 'indigo' },
        { label: '유전자형 종류', value: `${new Set(flat).size}가지`, color: 'amber' },
        { label: '기대와 차이 (χ²)', value: chi.toFixed(2), color: chi > 7.8 ? 'rose' : 'dark' },
      ],
    };
  },
};
