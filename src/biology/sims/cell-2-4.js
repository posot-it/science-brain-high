import { choice, note, stageSvg, seeded } from '../../lab-kit/ui.js';

// 세포 Ⅱ-2. 전자 전달계와 화학 삼투 (미토콘드리아 내막)
const CASES = {
  normal: { name: '정상', grad: 1, atp: 100, o2: 100, heat: 'low', eFlow: 1, synth: 1 },
  noO2: { name: '산소 부족', grad: 0.05, atp: 0, o2: 0, heat: 'low', eFlow: 0, synth: 0 },
  cyanide: { name: '사이안화물 (전자 전달 차단)', grad: 0.05, atp: 0, o2: 0, heat: 'low', eFlow: 0, synth: 0 },
  oligo: { name: '올리고마이신 (ATP 합성 효소 차단)', grad: 1.4, atp: 0, o2: 15, heat: 'low', eFlow: 0.15, synth: 0 },
  dnp: { name: 'DNP (짝풀림제: H⁺ 새어 나감)', grad: 0.25, atp: 10, o2: 160, heat: 'high', eFlow: 1.6, synth: 0.1 },
};

export default {
  id: 'cell-2-4',
  defaults: { kase: 'normal' },
  animated: true,
  meta: {
    tags: ['H⁺ 농도 기울기', 'ATP 합성 효소', '짝풀림제'],
    subtitle: '전자가 전달되며 내막 사이 공간에 쌓인 H⁺가 ATP 합성 효소를 지나며 ATP를 만드는 과정',
    presets: [
      { label: '정상', values: { kase: 'normal' } },
      { label: '사이안화물 중독', values: { kase: 'cyanide' } },
      { label: 'DNP: 열만 나고 ATP는 적게', values: { kase: 'dnp' } },
    ],
    summary: [
      'NADH와 FADH₂의 전자가 내막의 전자 전달계를 따라 이동하며 방출한 에너지로 H⁺를 기질에서 막 사이 공간으로 퍼내 H⁺ 농도 기울기를 만듭니다. 최종 전자 수용체는 O₂이며 물이 생깁니다.',
      '막 사이 공간의 H⁺가 농도 기울기를 따라 ATP 합성 효소를 지나 기질로 돌아올 때 ATP가 합성됩니다(화학 삼투).',
      '산소가 없거나 사이안화물이 전자 전달을 막으면 H⁺ 기울기와 ATP 합성이 모두 멈춥니다. 짝풀림제(DNP)는 H⁺를 새어 나가게 해 전자 전달은 빨라지지만 ATP 대신 열이 많이 납니다.',
    ],
    quizzes: [
      {
        q: '전자 전달계의 최종 전자 수용체는?',
        options: ['NAD⁺', 'O₂', 'H₂O'],
        answer: 1,
        exp: '전자는 마지막에 O₂에 전달되고, O₂는 H⁺와 결합해 물이 됩니다.',
      },
      {
        q: 'ATP 합성 효소만 막는 약물(올리고마이신)을 넣으면 막 사이 공간의 H⁺ 농도는?',
        options: ['높아진다', '낮아진다', '변하지 않는다'],
        answer: 0,
        exp: 'H⁺가 ATP 합성 효소로 돌아오지 못해 막 사이 공간에 쌓입니다. 그래서 전자 전달도 곧 느려집니다.',
      },
      {
        q: '짝풀림제를 처리했을 때 늘어나는 것은?',
        options: ['ATP 합성량', 'O₂ 소비량과 열 발생', 'H⁺ 농도 기울기'],
        answer: 1,
        exp: 'H⁺가 막을 그냥 새어 나가 기울기가 줄고 ATP는 적게 만들어지지만, 전자 전달과 O₂ 소비는 빨라지고 에너지는 열로 나옵니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="6" y="30" width="108" height="12" fill="#FDE68A"/><rect x="16" y="24" width="14" height="24" rx="4" fill="#047857"/><rect x="40" y="24" width="14" height="24" rx="4" fill="#047857"/><rect x="64" y="24" width="14" height="24" rx="4" fill="#047857"/><path d="M92 22h12v28H92z" fill="#BE185D"/><circle cx="24" cy="12" r="3" fill="#DC2626"/><circle cx="50" cy="10" r="3" fill="#DC2626"/><circle cx="76" cy="14" r="3" fill="#DC2626"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'kase', '조건', Object.entries(CASES).map(([value, c]) => ({ value, label: c.name })), p.kase, 1)}
      ${note('위쪽이 막 사이 공간, 아래쪽이 미토콘드리아 기질입니다. 빨간 점이 H⁺입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const c = CASES[p.kase];
    const memY = 170, memH = 26;
    const cxs = [90, 180, 270, 360];
    const names = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'];
    const blocked = p.kase === 'cyanide' ? 3 : -1;
    // 막 사이 공간 H⁺
    const nH = Math.round(6 + c.grad * 26);
    const hTop = Array.from({ length: nH }, (_, i) => `<circle cx="${30 + seeded(i) * 520 + Math.sin(t + i) * 4}" cy="${62 + seeded(i + 60) * 80 + Math.cos(t * 1.2 + i) * 4}" r="4.5" fill="#DC2626" fill-opacity="0.85"/>`).join('');
    const hBot = Array.from({ length: 8 }, (_, i) => `<circle cx="${30 + seeded(i + 200) * 520}" cy="${220 + seeded(i + 260) * 70}" r="4.5" fill="#DC2626" fill-opacity="0.45"/>`).join('');
    // 전자 (복합체 사이를 따라 이동)
    const e = c.eFlow > 0 ? Array.from({ length: 2 }, (_, i) => {
      const f = ((t * 0.35 * c.eFlow) + i * 0.5) % 1;
      const x = cxs[0] + f * (cxs[3] - cxs[0]);
      return `<circle cx="${x}" cy="${memY + 32}" r="5" fill="#FACC15" stroke="#CA8A04"/>`;
    }).join('') : '';
    // H⁺ 퍼내기 화살표
    const pumps = [0, 2, 3].map((k) => c.eFlow > 0 && k !== blocked
      ? `<path d="M${cxs[k] + 32} ${memY + memH + 20}V${memY - 22}" stroke="#DC2626" stroke-width="2" stroke-dasharray="4 3" stroke-dashoffset="${-t * 20 * c.eFlow}"/><path d="M${cxs[k] + 32} ${memY - 26}l-5 8h10z" fill="#DC2626"/>` : '').join('');
    // ATP 합성 효소 회전
    const synX = 490;
    const rot = (t * 200 * c.synth) % 360;
    const atpOut = c.synth > 0 ? Array.from({ length: 3 }, (_, i) => {
      const f = (t * 0.5 * c.synth + i / 3) % 1;
      return `<text x="${synX + 30 + f * 60}" y="${memY + 90 + f * 20}" font-size="11" font-weight="800" fill="#047857" fill-opacity="${1 - f}">ATP</text>`;
    }).join('') : '';
    const leak = p.kase === 'dnp' ? Array.from({ length: 3 }, (_, i) => {
      const f = (t * 0.8 + i / 3) % 1;
      return `<circle cx="${430 + i * 14}" cy="${memY - 10 + f * (memH + 30)}" r="4" fill="#DC2626"/>`;
    }).join('') + `<text x="420" y="${memY + 70}" font-size="10" font-weight="700" fill="#D97706">새는 H⁺ → 열</text>` : '';

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${c.name}</text>
      <text x="620" y="46" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">막 사이 공간 (H⁺ 많음)</text>
      <text x="580" y="310" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">기질</text>
      ${hTop}${hBot}
      <rect x="20" y="${memY}" width="600" height="${memH}" fill="#FDE68A"/>
      ${cxs.map((x, k) => `<rect x="${x - 24}" y="${memY - 16}" width="48" height="${memH + 32}" rx="10" fill="${k === blocked ? '#94A3B8' : '#047857'}" fill-opacity="0.85"/>
        <text x="${x}" y="${memY + 10}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${names[k]}</text>`).join('')}
      ${blocked >= 0 ? `<path d="M${cxs[3] - 18} ${memY - 30}l36 36M${cxs[3] + 18} ${memY - 30}l-36 36" stroke="#DC2626" stroke-width="4"/>` : ''}
      ${pumps}${e}
      <text x="${cxs[0] - 40}" y="${memY + 72}" font-size="10" fill="currentColor">NADH → NAD⁺ + e⁻</text>
      <text x="${cxs[3] - 30}" y="${memY + 72}" font-size="10" fill="currentColor">${c.eFlow > 0 ? '½O₂ + 2H⁺ → H₂O' : 'O₂ 사용 없음'}</text>
      <g transform="translate(${synX} ${memY + memH / 2})">
        <rect x="-16" y="-34" width="32" height="68" rx="6" fill="${p.kase === 'oligo' ? '#94A3B8' : '#BE185D'}"/>
        <g transform="rotate(${rot})"><circle r="22" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/></g>
        <text y="56" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">ATP 합성 효소</text>
      </g>
      ${c.synth > 0 ? `<path d="M${synX} ${memY - 30}V${memY + memH + 26}" stroke="#DC2626" stroke-width="2.4" stroke-dasharray="4 3" stroke-dashoffset="${t * 20 * c.synth}"/>` : ''}
      ${p.kase === 'oligo' ? `<path d="M${synX - 18} ${memY - 20}l36 36M${synX + 18} ${memY - 20}l-36 36" stroke="#DC2626" stroke-width="4"/>` : ''}
      ${atpOut}${leak}
    `);
    return {
      cond: c.name,
      svg,
      metrics: [
        { label: 'H⁺ 농도 기울기', value: `${Math.round(c.grad * 100)} %`, color: 'rose' },
        { label: 'ATP 합성량', value: `${c.atp} %`, color: 'teal' },
        { label: 'O₂ 소비량', value: `${c.o2} %`, color: 'indigo' },
        { label: '열 발생', value: c.heat === 'high' ? '많음' : '보통', color: 'amber' },
      ],
    };
  },
};
