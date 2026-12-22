import { choice, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 유전 Ⅰ-2. 젖당 오페론의 유전자 발현 조절 (대장균)
const MUTS = {
  none: '정상',
  noI: '조절 유전자 결손 (억제 단백질 없음)',
  oc: '작동 부위 돌연변이 (억제 단백질이 못 붙음)',
  superI: '억제 단백질이 젖당과 못 붙음',
};

function state(p) {
  const repressorMade = p.mut !== 'noI';
  const inducerBinds = p.lac && p.mut !== 'superI';
  const bound = repressorMade && !inducerBinds && p.mut !== 'oc';
  const cap = !p.glu; // 포도당이 없으면 cAMP가 늘어 CAP가 프로모터를 돕는다
  const level = bound ? 2 : cap ? 100 : 18;
  return { repressorMade, inducerBinds, bound, cap, level };
}

export default {
  id: 'gene-1-2',
  defaults: { lac: false, glu: false, mut: 'none' },
  animated: true,
  meta: {
    tags: ['오페론', '억제 단백질', '작동 부위', '원핵생물'],
    subtitle: '젖당과 포도당이 있고 없음, 조절 부위 돌연변이에 따라 젖당 분해 효소 유전자가 켜지고 꺼지는 모습',
    presets: [
      { label: '젖당 없음', values: { lac: false, glu: false, mut: 'none' } },
      { label: '젖당만 있음', values: { lac: true, glu: false, mut: 'none' } },
      { label: '젖당 + 포도당', values: { lac: true, glu: true, mut: 'none' } },
      { label: '작동 부위 돌연변이', values: { lac: false, glu: false, mut: 'oc' } },
    ],
    summary: [
      '대장균의 젖당 오페론은 프로모터, 작동 부위, 젖당 분해에 필요한 구조 유전자(lacZ·lacY·lacA)로 이루어지며 한 번에 함께 전사됩니다. 조절 유전자(lacI)는 따로 억제 단백질을 만듭니다.',
      '젖당이 없으면 억제 단백질이 작동 부위에 붙어 RNA 중합 효소가 지나가지 못해 전사가 일어나지 않습니다. 젖당이 있으면 젖당 유도체가 억제 단백질에 붙어 모양이 바뀌고, 억제 단백질이 떨어져 전사가 일어납니다.',
      '포도당이 함께 있으면 대장균은 포도당을 먼저 쓰기 때문에 젖당 오페론의 전사가 약하게만 일어납니다. 조절 유전자나 작동 부위에 돌연변이가 생기면 젖당과 상관없이 늘 켜지거나 늘 꺼집니다.',
    ],
    quizzes: [
      {
        q: '젖당이 없을 때 젖당 오페론 구조 유전자가 전사되지 않는 까닭은?',
        options: ['RNA 중합 효소가 없어서', '억제 단백질이 작동 부위에 붙어서', '프로모터가 없어져서'],
        answer: 1,
        exp: '억제 단백질이 작동 부위에 결합하면 RNA 중합 효소가 프로모터에서 구조 유전자 쪽으로 나아가지 못합니다.',
      },
      {
        q: '조절 유전자(lacI)가 결손된 대장균에서 젖당이 없을 때 일어나는 일은?',
        options: ['구조 유전자가 전사된다', '구조 유전자가 전사되지 않는다', '억제 단백질이 더 많이 생긴다'],
        answer: 0,
        exp: '억제 단백질이 만들어지지 않으므로 작동 부위가 늘 비어 있어 젖당이 없어도 전사가 일어납니다.',
      },
      {
        q: '젖당 오페론에서 함께 전사되는 것은?',
        options: ['조절 유전자와 lacZ', 'lacZ·lacY·lacA', '프로모터와 작동 부위'],
        answer: 1,
        exp: '구조 유전자 세 개가 하나의 mRNA로 함께 전사됩니다. 프로모터와 작동 부위는 전사되지 않는 조절 부위입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M4 40H116" stroke="#64748B" stroke-width="3"/><rect x="8" y="32" width="16" height="16" rx="3" fill="#94A3B8"/><rect x="30" y="32" width="12" height="16" rx="3" fill="#D97706"/><rect x="44" y="32" width="10" height="16" rx="3" fill="#DB2777"/><rect x="58" y="32" width="56" height="16" rx="3" fill="#047857"/><path d="M42 18c4-8 14-8 16 0v10H42z" fill="#0284C7"/></svg>`,
  },

  controls(p) {
    return `
      ${toggle(this.id, 'lac', '배지에 젖당', p.lac)}
      ${toggle(this.id, 'glu', '배지에 포도당', p.glu)}
      ${choice(this.id, 'mut', '돌연변이', Object.entries(MUTS).map(([value, label]) => ({ value, label })), p.mut, 2)}
      ${note('억제 단백질은 <b>조절 유전자</b>가 늘 조금씩 만듭니다. 젖당이 있으면 젖당 유도체가 억제 단백질에 붙어 작동 부위에서 떨어집니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const s = state(p);
    const y = 170;
    const regions = [
      { x: 30, w: 90, label: '조절 유전자', sub: 'lacI', color: '#64748B' },
      { x: 140, w: 60, label: '프로모터', sub: '', color: '#D97706' },
      { x: 202, w: 58, label: '작동 부위', sub: '', color: '#DB2777' },
      { x: 262, w: 112, label: 'lacZ', sub: '구조 유전자', color: '#047857' },
      { x: 376, w: 96, label: 'lacY', sub: '', color: '#059669' },
      { x: 474, w: 92, label: 'lacA', sub: '', color: '#10B981' },
    ];
    const dnaSvg = regions.map((r) => `
      <rect x="${r.x}" y="${y - 12}" width="${r.w}" height="24" rx="5" fill="${r.color}" fill-opacity="0.85"/>
      <text x="${r.x + r.w / 2}" y="${y + 4}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${r.label}</text>
      ${r.sub ? `<text x="${r.x + r.w / 2}" y="${y + 30}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.6">${r.sub}</text>` : ''}`).join('');
    // 억제 단백질
    const repX = s.bound ? 231 : 85, repY = s.bound ? y - 40 : 80;
    const repressor = s.repressorMade ? `
      <g transform="translate(${repX} ${repY + (s.bound ? 0 : Math.sin(t * 2) * 4)})">
        <path d="M-26 22 L-26 -4 Q-26 -20 -10 -20 L10 -20 Q26 -20 26 -4 L26 22 L10 22 L10 10 L-10 10 L-10 22 Z" fill="#0284C7" fill-opacity="0.9" ${s.bound ? '' : 'transform="rotate(-12)"'}/>
        <text x="0" y="-2" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">억제</text>
        ${s.inducerBinds ? '<polygon points="-6,-30 6,-30 10,-22 0,-16 -10,-22" fill="#F59E0B" stroke="#B45309"/>' : ''}
      </g>
      ${s.bound ? '' : `<text x="${repX}" y="${repY + 48}" text-anchor="middle" font-size="10" fill="#0284C7">${s.inducerBinds ? '젖당 유도체가 붙어 떨어짐' : p.mut === 'oc' ? '작동 부위에 못 붙음' : ''}</text>`}`
      : '<text x="75" y="96" text-anchor="middle" font-size="11" fill="#BE185D">억제 단백질 없음 ✕</text>';
    const lacI_mRNA = s.repressorMade && s.bound ? '<path d="M75 146 Q120 100 200 128" stroke="#0284C7" stroke-dasharray="3 3" fill="none"/>' : '';
    // CAP
    const cap = s.cap ? `<g transform="translate(170 ${y + 14})"><ellipse cx="0" cy="18" rx="20" ry="11" fill="#7C3AED" fill-opacity="0.85"/><text x="0" y="22" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">CAP</text><circle cx="18" cy="8" r="5" fill="#A78BFA"/></g>
      <text x="196" y="${y + 38}" font-size="9" fill="#7C3AED">cAMP 많음</text>` : '';
    // RNA 중합 효소와 mRNA
    const running = !s.bound;
    const speed = s.level / 100;
    const cycle = running ? ((t * (0.25 + speed * 0.6)) % 1) : 0;
    const polX = running ? 170 + cycle * 396 : 170;
    const pol = `<ellipse cx="${polX}" cy="${y - 2}" rx="24" ry="20" fill="#475569" fill-opacity="0.22" stroke="#334155" stroke-width="1.6"/>
      <text x="${polX}" y="${y - 26}" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">RNA 중합 효소</text>`;
    const mrna = running && polX > 262
      ? `<path d="M262 ${y + 58} ${Array.from({ length: Math.floor((polX - 262) / 12) }, (_, i) => `q6 ${i % 2 ? 6 : -6} 12 0`).join(' ')}" stroke="#DC2626" stroke-width="2" fill="none"/>
         <text x="262" y="${y + 80}" font-size="10" fill="#DC2626">mRNA (lacZ·Y·A 함께)</text>` : '';
    // 효소 수
    const enzymes = Math.round(s.level / 8);
    const enzSvg = Array.from({ length: enzymes }, (_, i) => `<circle cx="${430 + (i % 7) * 26}" cy="${282 + Math.floor(i / 7) * 22}" r="8" fill="#047857" fill-opacity="0.75"/>`).join('');
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">젖당 오페론 · <tspan fill="${s.bound ? '#BE185D' : '#047857'}">${s.bound ? '전사 꺼짐' : s.level > 50 ? '전사 활발' : '전사 약함'}</tspan></text>
      <text x="20" y="46" font-size="11" fill="currentColor" fill-opacity="0.7">젖당 ${p.lac ? '있음' : '없음'} · 포도당 ${p.glu ? '있음' : '없음'} · ${MUTS[p.mut]}</text>
      <line x1="14" y1="${y}" x2="626" y2="${y}" stroke="currentColor" stroke-opacity="0.45" stroke-width="4"/>
      ${dnaSvg}${lacI_mRNA}${cap}${pol}${repressor}${mrna}
      <text x="430" y="266" font-size="10" fill="currentColor" fill-opacity="0.7">젖당 분해 효소(β-갈락토시데이스)</text>
      ${enzSvg || '<text x="430" y="288" font-size="10" fill="currentColor" fill-opacity="0.5">거의 없음</text>'}
      ${p.lac ? Array.from({ length: 6 }, (_, i) => `<polygon transform="translate(${300 + i * 46} ${70 + (i % 2) * 22})" points="-6,-6 6,-6 10,2 0,8 -10,2" fill="#F59E0B" fill-opacity="0.8"/>`).join('') : ''}
      ${p.glu ? Array.from({ length: 5 }, (_, i) => `<polygon transform="translate(${330 + i * 54} ${104})" points="0,-8 8,-3 6,7 -6,7 -8,-3" fill="#94A3B8" fill-opacity="0.8"/>`).join('') : ''}
    `);
    return {
      cond: `젖당 ${p.lac ? 'O' : 'X'} · 포도당 ${p.glu ? 'O' : 'X'} · ${MUTS[p.mut]}`,
      svg,
      metrics: [
        { label: '억제 단백질', value: !s.repressorMade ? '없음' : s.bound ? '작동 부위에 결합' : '떨어져 있음', color: s.bound ? 'rose' : 'teal', small: true },
        { label: '구조 유전자 전사', value: s.bound ? '꺼짐' : s.level > 50 ? '활발' : '약함', color: s.bound ? 'rose' : 'teal' },
        { label: '효소 상대량', value: `${s.level}`, color: 'indigo' },
        { label: 'cAMP-CAP', value: s.cap ? '프로모터에 결합' : '결합 안 함', color: 'amber', small: true },
      ],
    };
  },
};
