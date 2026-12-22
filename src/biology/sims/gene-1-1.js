import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 유전 Ⅰ-1. 전사와 번역: 주형 DNA → mRNA → 아미노산 (돌연변이 실험)
// 주형 가닥(3'→5'). 정상일 때 mRNA는 AUG GCC AAA UGG CUU GGA UAA
const TEMPLATE = 'TACCGGTTTACCGAACCTATT';
const BASES = 'UCAG';
const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const NAME = {
  F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg',
  I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': '종결',
};
const PAIR = { A: 'U', T: 'A', G: 'C', C: 'G' };
const BASE_COLOR = { A: '#059669', T: '#DC2626', U: '#DC2626', G: '#D97706', C: '#2563EB' };

function codonAA(c) {
  const i = BASES.indexOf(c[0]) * 16 + BASES.indexOf(c[1]) * 4 + BASES.indexOf(c[2]);
  return AA[i];
}
function translate(mrna) {
  const out = [];
  for (let i = 0; i + 3 <= mrna.length; i += 3) {
    const a = codonAA(mrna.slice(i, i + 3));
    out.push(a);
    if (a === '*') break;
  }
  return out;
}
function mutate(p) {
  const i = p.pos - 1;
  if (p.mut === 'sub') return TEMPLATE.slice(0, i) + p.nb + TEMPLATE.slice(i + 1);
  if (p.mut === 'ins') return TEMPLATE.slice(0, i + 1) + p.nb + TEMPLATE.slice(i + 1);
  if (p.mut === 'del') return TEMPLATE.slice(0, i) + TEMPLATE.slice(i + 1);
  return TEMPLATE;
}
function classify(p, normal, mutant) {
  if (p.mut === 'none') return '정상';
  if (p.mut !== 'sub') return '틀 이동';
  if (mutant.join('') === normal.join('')) return '침묵 돌연변이';
  const stopAt = mutant.indexOf('*');
  if (stopAt >= 0 && stopAt < normal.length - 1) return '넌센스 돌연변이';
  return '미스센스 돌연변이';
}

export default {
  id: 'gene-1-1',
  defaults: { mut: 'none', pos: 6, nb: 'A' },
  meta: {
    tags: ['전사', '번역', '코돈', '점 돌연변이'],
    subtitle: '주형 DNA 염기 하나를 바꾸거나 넣거나 빼서 mRNA 코돈과 아미노산 서열이 어떻게 달라지는지 확인',
    presets: [
      { label: '정상 유전자', values: { mut: 'none', pos: 6, nb: 'A' } },
      { label: '침묵 돌연변이', values: { mut: 'sub', pos: 6, nb: 'A' } },
      { label: '넌센스 (UGG→UGA)', values: { mut: 'sub', pos: 12, nb: 'T' } },
      { label: '염기 하나 삽입', values: { mut: 'ins', pos: 4, nb: 'A' } },
    ],
    summary: [
      '전사는 DNA의 주형 가닥에 상보적인 mRNA를 5′→3′ 방향으로 만드는 과정입니다. DNA의 T 대신 mRNA에는 U가 들어갑니다.',
      '번역은 mRNA의 염기 3개(코돈)마다 아미노산 하나를 지정해 폴리펩타이드를 만드는 과정입니다. 개시 코돈 AUG(메싸이오닌)에서 시작해 종결 코돈(UAA, UAG, UGA)에서 끝납니다.',
      '염기 하나가 바뀌면(치환) 아미노산이 그대로이거나(침묵), 다른 것으로 바뀌거나(미스센스), 종결 코돈이 생깁니다(넌센스). 염기가 삽입·결실되면 그 뒤 코돈이 모두 밀리는 틀 이동이 일어납니다.',
    ],
    quizzes: [
      {
        q: '주형 가닥이 3′-TAC-5′일 때 전사된 mRNA 코돈은?',
        options: ['5′-ATG-3′', '5′-AUG-3′', '5′-UAC-3′'],
        answer: 1,
        exp: 'T-A, A-U, C-G로 상보적으로 짝지어 5′-AUG-3′가 됩니다. 개시 코돈입니다.',
      },
      {
        q: '아미노산 서열 전체가 크게 달라질 가능성이 가장 높은 돌연변이는?',
        options: ['염기 하나 치환', '염기 하나 결실', '염기 3개 결실'],
        answer: 1,
        exp: '염기 하나가 빠지면 그 뒤의 읽는 틀이 모두 밀려(틀 이동) 아미노산이 줄줄이 바뀝니다. 3개가 빠지면 아미노산 하나만 빠집니다.',
      },
      {
        q: '코돈의 세 번째 염기가 바뀌어도 아미노산이 같은 경우가 많은 까닭은?',
        options: ['코돈이 2개 염기라서', '한 아미노산을 지정하는 코돈이 여러 개라서', '세 번째 염기는 읽지 않아서'],
        answer: 1,
        exp: '코돈은 64종, 아미노산은 20종이라 한 아미노산을 여러 코돈이 지정합니다(코돈의 중복성). 그래서 침묵 돌연변이가 생깁니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><g font-size="9" font-family="monospace" font-weight="700"><text x="8" y="20" fill="#059669">TAC</text><text x="44" y="20" fill="#2563EB">CGG</text><text x="80" y="20" fill="#DC2626">TTT</text><text x="8" y="40" fill="#DC2626">AUG</text><text x="44" y="40" fill="#D97706">GCC</text><text x="80" y="40" fill="#059669">AAA</text></g><g fill="#047857"><circle cx="18" cy="56" r="6"/><circle cx="54" cy="56" r="6" fill="#0284C7"/><circle cx="90" cy="56" r="6" fill="#D97706"/></g><path d="M24 56H48M60 56H84" stroke="#64748B"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'mut', '돌연변이 종류', [
        { value: 'none', label: '없음' }, { value: 'sub', label: '치환' },
        { value: 'ins', label: '삽입' }, { value: 'del', label: '결실' },
      ], p.mut, 4)}
      ${slider(this.id, 'pos', '바꿀 위치 (주형 DNA 3′ 쪽부터)', { min: 1, max: TEMPLATE.length, step: 1, value: p.pos, unit: '번째' })}
      ${p.mut === 'sub' || p.mut === 'ins' ? choice(this.id, 'nb', p.mut === 'sub' ? '바꿔 넣을 염기' : '끼워 넣을 염기', ['A', 'T', 'G', 'C'].map((b) => ({ value: b, label: b })), p.nb, 4) : ''}
      ${note(`지금 ${p.pos}번째 염기: <b>${TEMPLATE[p.pos - 1]}</b>. 노란 칸이 바뀐 자리, 분홍 칸이 달라진 아미노산입니다.`, 'slate')}
    `;
  },

  render(p) {
    const dna = mutate(p);
    const mrna = [...dna].map((b) => PAIR[b]).join('');
    const normal = translate([...TEMPLATE].map((b) => PAIR[b]).join(''));
    const prot = translate(mrna);
    const kind = classify(p, normal, prot);
    const W = 25, x0 = 28;
    const mi = p.pos - 1;
    const hi = (i) => p.mut !== 'none' && (p.mut === 'del' ? i === mi : p.mut === 'ins' ? i === mi + 1 : i === mi);
    const baseRow = (seq, y, label, dir) => `
      <text x="${x0}" y="${y - 16}" font-size="11" font-weight="700" fill="currentColor" fill-opacity="0.75">${label}</text>
      <text x="${x0 - 4}" y="${y + 6}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.6">${dir[0]}</text>
      ${[...seq].map((b, i) => `
        <rect x="${x0 + i * W + (Math.floor(i / 3)) * 4}" y="${y - 12}" width="${W - 3}" height="24" rx="5" fill="${hi(i) ? '#FDE68A' : BASE_COLOR[b]}" fill-opacity="${hi(i) ? 1 : 0.14}" stroke="${BASE_COLOR[b]}" stroke-opacity="0.6"/>
        <text x="${x0 + i * W + (Math.floor(i / 3)) * 4 + (W - 3) / 2}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="800" font-family="JetBrains Mono" fill="${BASE_COLOR[b]}">${b}</text>`).join('')}
      <text x="${x0 + seq.length * W + Math.floor((seq.length - 1) / 3) * 4 + 4}" y="${y + 6}" font-size="10" fill="currentColor" fill-opacity="0.6">${dir[1]}</text>`;
    const delMark = p.mut === 'del'
      ? `<text x="${x0 + mi * W + Math.floor(mi / 3) * 4}" y="70" font-size="10" font-weight="700" fill="#BE185D">▼ ${TEMPLATE[mi]} 빠짐</text>` : '';
    const aaRow = prot.map((a, i) => {
      const cx = x0 + i * (3 * W + 4) + (3 * W - 3) / 2;
      const changed = p.mut !== 'none' && normal[i] !== a;
      const stop = a === '*';
      return `
        ${i > 0 ? `<line x1="${cx - 3 * W + 30}" y1="236" x2="${cx - 30}" y2="236" stroke="currentColor" stroke-opacity="0.4" stroke-width="2"/>` : ''}
        <rect x="${cx - 30}" y="220" width="60" height="32" rx="16" fill="${stop ? '#334155' : changed ? '#DB2777' : '#047857'}" fill-opacity="${stop ? 0.85 : 0.88}"/>
        <text x="${cx}" y="241" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${NAME[a]}</text>`;
    }).join('');
    const codonTicks = Array.from({ length: Math.floor(mrna.length / 3) }, (_, i) => {
      const cx = x0 + i * (3 * W + 4) + (3 * W - 3) / 2;
      return `<path d="M${cx} 178 L${cx} 210" stroke="currentColor" stroke-opacity="0.25" stroke-dasharray="2 3"/>`;
    }).join('');
    const changedCount = prot.filter((a, i) => normal[i] !== a).length + Math.max(0, normal.length - prot.length);
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">전사 → 번역 · <tspan fill="${kind === '정상' || kind === '침묵 돌연변이' ? '#047857' : '#BE185D'}">${kind}</tspan></text>
      ${delMark}
      ${baseRow(dna, 96, '주형 DNA 가닥', ["3′", "5′"])}
      <text x="600" y="136" text-anchor="end" font-size="11" fill="currentColor" fill-opacity="0.6">↓ 전사 (상보적 염기쌍)</text>
      ${baseRow(mrna, 164, 'mRNA (코돈 3개씩)', ["5′", "3′"])}
      ${codonTicks}
      <text x="600" y="206" text-anchor="end" font-size="11" fill="currentColor" fill-opacity="0.6">↓ 번역 (리보솜·tRNA)</text>
      ${aaRow}
      <text x="20" y="290" font-size="11" fill="currentColor" fill-opacity="0.75">정상: ${normal.map((a) => NAME[a]).join(' – ')}</text>
      <text x="20" y="310" font-size="11" fill="currentColor" fill-opacity="0.75">지금: ${prot.map((a) => NAME[a]).join(' – ')}${prot[prot.length - 1] !== '*' ? ' … (종결 코돈 없이 끝남)' : ''}</text>
    `);
    return {
      cond: `${{ none: '돌연변이 없음', sub: `${p.pos}번 치환 → ${p.nb}`, ins: `${p.pos}번 뒤에 ${p.nb} 삽입`, del: `${p.pos}번 결실` }[p.mut]}`,
      svg,
      metrics: [
        { label: '돌연변이 결과', value: kind, color: kind === '정상' || kind === '침묵 돌연변이' ? 'teal' : 'rose', small: true },
        { label: '아미노산 수', value: `${prot.filter((a) => a !== '*').length}개`, color: 'indigo' },
        { label: '달라진 아미노산', value: `${changedCount}개`, color: 'amber' },
        { label: '코돈 수', value: `${Math.floor(mrna.length / 3)}개`, color: 'dark' },
      ],
    };
  },
};
