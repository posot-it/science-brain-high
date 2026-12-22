import { choice, slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 생명 Ⅲ-2. 가계도 분석과 사람의 유전
const MODES = {
  ad: { name: '상염색체 우성', x: false, dom: true },
  ar: { name: '상염색체 열성', x: false, dom: false },
  xd: { name: 'X 염색체 우성', x: true, dom: true },
  xr: { name: 'X 염색체 열성', x: true, dom: false },
};
const ORDER = ['ar', 'xr', 'ad', 'xd'];
// 구성원: 번호, 성별, 부모, 그림 위치
const PEOPLE = [
  { id: 1, sex: 'M', x: 220, y: 70 },
  { id: 2, sex: 'F', x: 340, y: 70 },
  { id: 3, sex: 'M', x: 130, y: 166, pa: 1, ma: 2 },
  { id: 4, sex: 'F', x: 210, y: 166, pa: 1, ma: 2 },
  { id: 5, sex: 'M', x: 300, y: 166 },
  { id: 6, sex: 'F', x: 400, y: 166, pa: 1, ma: 2 },
  { id: 7, sex: 'M', x: 220, y: 262, pa: 5, ma: 4 },
  { id: 8, sex: 'F', x: 290, y: 262, pa: 5, ma: 4 },
];

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// 유전자형: 대립유전자 배열 ('T' = 형질 대립유전자, 'N' = 정상), X 연관 남자는 ['?', 'Y']
function affected(g, m) {
  const t = g.filter((a) => a === 'T').length;
  if (m.dom) return t >= 1;
  if (m.x && g.includes('Y')) return t === 1;
  return t === 2;
}
function build(mode, seed) {
  const m = MODES[mode];
  for (let tries = 0; tries < 200; tries++) {
    const r = rng(seed * 977 + tries * 13 + mode.length);
    const al = () => (r() < 0.3 ? 'T' : 'N');
    const g = {};
    for (const p of PEOPLE) {
      if (!p.pa) g[p.id] = m.x && p.sex === 'M' ? [al(), 'Y'] : [al(), al()];
      else {
        const fa = g[p.pa], mo = g[p.ma];
        const fromMo = mo[Math.floor(r() * 2)];
        let fromFa;
        if (m.x) fromFa = p.sex === 'M' ? 'Y' : fa[0];
        else fromFa = fa[Math.floor(r() * 2)];
        g[p.id] = [fromMo, fromFa];
      }
    }
    const aff = PEOPLE.filter((p) => affected(g[p.id], m)).length;
    if (aff >= 2 && aff <= 5) return g;
  }
  return null;
}
function label(g, m) {
  const s = (a) => (m.dom ? (a === 'T' ? 'A' : 'a') : (a === 'T' ? 'a' : 'A'));
  if (m.x) return g.includes('Y') ? `X${s(g[0]) === 'A' ? 'ᴬ' : 'ᵃ'}Y` : `X${s(g[0]) === 'A' ? 'ᴬ' : 'ᵃ'}X${s(g[1]) === 'A' ? 'ᴬ' : 'ᵃ'}`;
  return [s(g[0]), s(g[1])].sort().join('');
}
function clues(g, m) {
  const out = new Set();
  const fams = [[1, 2, [3, 4, 6]], [5, 4, [7, 8]]];
  for (const [fa, mo, kids] of fams) {
    const A = (id) => affected(g[id], m);
    const sex = (id) => PEOPLE.find((p) => p.id === id).sex;
    for (const k of kids) {
      if (!A(fa) && !A(mo) && A(k)) out.add('정상 부모 → 형질 자녀: 열성 형질');
      if (A(fa) && A(mo) && !A(k)) out.add('형질 부모 → 정상 자녀: 우성 형질');
      if (A(mo) && !A(k) && sex(k) === 'M') out.add('형질 어머니 → 정상 아들: X 열성 아님');
      if (A(fa) && !A(k) && sex(k) === 'F') out.add('형질 아버지 → 정상 딸: X 우성 아님');
      if (!A(fa) && A(k) && sex(k) === 'F') out.add('정상 아버지 → 형질 딸: X 열성 아님');
      if (!A(mo) && A(k) && sex(k) === 'M') out.add('정상 어머니 → 형질 아들: X 우성 아님');
    }
  }
  return [...out];
}
// 4와 5 사이에서 다음 아이가 형질일 확률
function nextChild(g, m) {
  const mo = g[4], fa = g[5];
  let aff = 0, n = 0;
  for (const a of mo) {
    if (m.x) for (const b of [fa[0], 'Y']) { n++; if (affected([a, b], m)) aff++; }
    else for (const b of fa) { n++; if (affected([a, b], m)) aff++; }
  }
  return aff / n;
}

export default {
  id: 'life-2-6',
  defaults: { mode: 'mystery', seed: 3, showG: false },
  meta: {
    tags: ['가계도', '우성·열성', '반성 유전', '확률'],
    subtitle: '가계도의 표현형을 보고 우성·열성, 상염색체·X 염색체 유전 여부를 판단하고 다음 자녀의 확률을 계산',
    presets: [
      { label: '유전 방식 맞히기', values: { mode: 'mystery', seed: 3, showG: false } },
      { label: '상염색체 열성', values: { mode: 'ar', seed: 3, showG: false } },
      { label: 'X 염색체 열성 (적록 색맹)', values: { mode: 'xr', seed: 2, showG: false } },
          ],
    summary: [
      '정상인 부모에게서 형질을 가진 자녀가 태어나면 그 형질은 열성이고, 형질을 가진 부모에게서 정상 자녀가 태어나면 우성입니다.',
      'X 염색체 열성 형질은 어머니가 형질이면 아들은 반드시 형질이고, 딸이 형질이면 아버지도 반드시 형질입니다. 이 규칙에 어긋나는 사례가 있으면 상염색체 유전입니다.',
      'X 염색체 우성 형질은 아버지가 형질이면 딸은 반드시 형질입니다. 남자는 X 염색체가 하나라서 X 염색체 열성 형질이 여자보다 많이 나타납니다.',
    ],
    quizzes: [
      {
        q: '정상인 부모 사이에서 형질을 가진 딸이 태어났다. 이 형질은?',
        options: ['상염색체 우성', '상염색체 열성', 'X 염색체 열성'],
        answer: 1,
        exp: '정상 부모 → 형질 자녀이므로 열성이고, X 열성이라면 딸이 형질일 때 아버지도 형질이어야 하므로 상염색체 열성입니다.',
      },
      {
        q: '적록 색맹(X 염색체 열성)인 어머니와 정상 아버지 사이의 아들이 색맹일 확률은?',
        options: ['0', '1/2', '1'],
        answer: 2,
        exp: '아들은 어머니에게서 X 염색체를 받는데, 어머니의 X 염색체는 모두 색맹 대립유전자이므로 아들은 모두 색맹입니다.',
      },
      {
        q: 'Aa × Aa (상염색체 열성 형질)에서 정상 자녀가 보인자(Aa)일 확률은?',
        options: ['1/2', '2/3', '3/4'],
        answer: 1,
        exp: '정상인 자녀는 AA : Aa = 1 : 2 중 하나이므로 Aa일 확률은 2/3입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><g stroke="#475569" stroke-width="1.4"><path d="M40 14H74M57 14V32M30 32H86M30 32V40M86 32V40M58 32V40"/></g><rect x="30" y="6" width="14" height="14" fill="#fff" stroke="#475569"/><circle cx="80" cy="13" r="7" fill="#fff" stroke="#475569"/><rect x="23" y="40" width="14" height="14" fill="#047857"/><circle cx="58" cy="47" r="7" fill="#fff" stroke="#475569"/><circle cx="86" cy="47" r="7" fill="#047857"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'mode', '유전 방식', [{ value: 'mystery', label: '모름 (맞혀 보기)' }, ...Object.entries(MODES).map(([value, m]) => ({ value, label: m.name }))], p.mode, 2)}
      ${slider(this.id, 'seed', '다른 가족 보기 (번호)', { min: 1, max: 30, step: 1, value: p.seed, unit: '번' })}
      ${toggle(this.id, 'showG', '유전자형 보기', p.showG)}
      ${note('색칠된 사람이 형질을 나타냅니다. \'모름\'으로 두고 단서만 보고 유전 방식을 맞혀 본 뒤, 유전자형을 켜서 확인해 보세요.', 'slate')}
    `;
  },

  render(p) {
    const mode = p.mode === 'mystery' ? ORDER[(p.seed * 7) % 4] : p.mode;
    const m = MODES[mode];
    const g = build(mode, p.seed);
    const pos = Object.fromEntries(PEOPLE.map((q) => [q.id, q]));
    const lines = `
      <path d="M${pos[1].x + 15} 70H${pos[2].x - 15}M280 70V118M${pos[3].x} 118H${pos[6].x}M${pos[3].x} 118V151M${pos[4].x} 118V151M${pos[6].x} 118V151" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" fill="none"/>
      <path d="M${pos[4].x + 15} 166H${pos[5].x - 15}M255 166V214M${pos[7].x} 214H${pos[8].x}M${pos[7].x} 214V247M${pos[8].x} 214V247" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" fill="none"/>`;
    const people = PEOPLE.map((q) => {
      const a = affected(g[q.id], m);
      const fill = a ? '#047857' : '#FFFFFF';
      const shape = q.sex === 'M'
        ? `<rect x="${q.x - 15}" y="${q.y - 15}" width="30" height="30" fill="${fill}" stroke="#334155" stroke-width="1.6"/>`
        : `<circle cx="${q.x}" cy="${q.y}" r="15" fill="${fill}" stroke="#334155" stroke-width="1.6"/>`;
      return `${shape}<text x="${q.x}" y="${q.y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="${a ? '#fff' : '#334155'}">${q.id}</text>
        ${p.showG ? `<text x="${q.x}" y="${q.y + 32}" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="#BE185D">${label(g[q.id], m)}</text>` : ''}`;
    }).join('');
    const cl = clues(g, m);
    const prob = nextChild(g, m);
    const frac = (x) => ({ 0: '0', 0.25: '1/4', 0.5: '1/2', 0.75: '3/4', 1: '1' }[x] ?? x.toFixed(2));
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">가계도 ${p.seed}번 ${p.showG || p.mode !== 'mystery' ? `· ${m.name}` : '· 유전 방식은?'}</text>
      <text x="24" y="74" font-size="11" font-weight="700" fill="currentColor" fill-opacity="0.6">Ⅰ</text>
      <text x="24" y="170" font-size="11" font-weight="700" fill="currentColor" fill-opacity="0.6">Ⅱ</text>
      <text x="24" y="266" font-size="11" font-weight="700" fill="currentColor" fill-opacity="0.6">Ⅲ</text>
      ${lines}${people}
      <g transform="translate(450 50)">
        <rect width="176" height="250" rx="14" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
        <text x="12" y="22" font-size="11" font-weight="800" fill="currentColor">가계도에서 찾은 단서</text>
        ${cl.length ? cl.map((c, k) => {
          const [a, b] = c.split(': ');
          return `<text x="12" y="${46 + k * 34}" font-size="9.5" fill="currentColor" fill-opacity="0.75">${a}</text><text x="12" y="${60 + k * 34}" font-size="10.5" font-weight="800" fill="#BE185D">⇒ ${b}</text>`;
        }).join('') : '<text x="12" y="48" font-size="10" fill="currentColor" fill-opacity="0.6">결정적인 단서 없음</text>'}
        <line x1="12" y1="196" x2="164" y2="196" stroke="currentColor" stroke-opacity="0.2"/>
        <text x="12" y="216" font-size="10" fill="currentColor" fill-opacity="0.75">4와 5의 다음 아이가</text>
        <text x="12" y="236" font-size="12" font-weight="800" fill="#047857">형질일 확률 ${p.showG ? frac(prob) : '?'}</text>
      </g>
      <rect x="40" y="306" width="14" height="14" fill="#047857"/><text x="60" y="317" font-size="10" fill="currentColor">형질 남자</text>
      <circle cx="137" cy="313" r="7" fill="#047857"/><text x="150" y="317" font-size="10" fill="currentColor">형질 여자</text>
      <rect x="220" y="306" width="14" height="14" fill="#fff" stroke="#334155"/><text x="240" y="317" font-size="10" fill="currentColor">정상</text>
    `);
    const affN = PEOPLE.filter((q) => affected(g[q.id], m)).length;
    return {
      cond: `가계도 ${p.seed}번${p.showG || p.mode !== 'mystery' ? ` · ${m.name}` : ''}`,
      svg,
      metrics: [
        { label: '형질인 사람', value: `${affN}명 / 8명`, color: 'teal' },
        { label: '찾은 단서', value: `${cl.length}개`, color: 'indigo' },
        { label: '유전 방식', value: p.showG || p.mode !== 'mystery' ? m.name : '유전자형을 켜면 공개', color: 'rose', small: true },
        { label: '다음 아이 형질 확률', value: p.showG ? frac(prob) : '?', color: 'amber' },
      ],
    };
  },
};
