import { choice, slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 화반세 Ⅱ-3. 화학 전지의 원리와 염다리 (다니엘 전지)
const METALS = {
  Mg: { name: '마그네슘', ion: 'Mg²⁺', e: -2.37, color: '#CBD5E1', sol: '#F1F5F9', mm: 24.3, z: 2 },
  Zn: { name: '아연', ion: 'Zn²⁺', e: -0.76, color: '#94A3B8', sol: '#F1F5F9', mm: 65.4, z: 2 },
  Fe: { name: '철', ion: 'Fe²⁺', e: -0.44, color: '#78716C', sol: '#ECFCCB', mm: 55.8, z: 2 },
  Cu: { name: '구리', ion: 'Cu²⁺', e: 0.34, color: '#C2410C', sol: '#7DD3FC', mm: 63.5, z: 2 },
  Ag: { name: '은', ion: 'Ag⁺', e: 0.8, color: '#E5E7EB', sol: '#F8FAFC', mm: 107.9, z: 1 },
};

export default {
  id: 'rxn-2-3',
  defaults: { left: 'Zn', right: 'Cu', bridge: true, progress: 30 },
  meta: {
    tags: ['전자 이동 방향', '염다리 이온 이동', '표준 전지 전위'],
    subtitle: '두 금속의 반응성 차이로 전류가 흐르는 갈바니 전지와 염다리의 역할',
    presets: [
      { label: '다니엘 전지 Zn | Cu (1.10 V)', values: { left: 'Zn', right: 'Cu', bridge: true } },
      { label: 'Mg | Cu (전압 더 큼)', values: { left: 'Mg', right: 'Cu', bridge: true } },
      { label: '염다리 빼 보기', values: { left: 'Zn', right: 'Cu', bridge: false } },
    ],
    summary: [
      '화학 전지는 산화·환원 반응에서 이동하는 전자를 도선으로 흐르게 해 화학 에너지를 전기 에너지로 바꿉니다. 반응성이 큰(표준 환원 전위가 작은) 금속이 산화되는 (−)극이 됩니다.',
      '다니엘 전지에서 (−)극의 Zn은 Zn²⁺이 되어 녹아 질량이 줄고, 전자는 도선을 따라 (+)극으로 가서 Cu²⁺을 Cu로 환원시켜 (+)극의 질량이 늘어납니다.',
      '염다리는 두 용액의 전하 균형을 맞춰 줍니다. 음이온은 (−)극 쪽으로, 양이온은 (+)극 쪽으로 이동하며, 염다리를 빼면 전류가 흐르지 않습니다. 표준 전지 전위 E° = E°(+)극 − E°(−)극입니다.',
    ],
    quizzes: [
      {
        q: '다니엘 전지(Zn | Zn²⁺ ‖ Cu²⁺ | Cu)에서 질량이 증가하는 전극은?',
        options: ['아연판', '구리판', '두 전극 모두'],
        answer: 1,
        exp: '(+)극에서 Cu²⁺ + 2e⁻ → Cu 반응으로 구리가 석출되어 구리판의 질량이 늘어납니다.',
      },
      {
        q: '염다리 속 KNO₃의 NO₃⁻은 어느 쪽으로 이동할까?',
        options: ['Zn이 들어 있는 (−)극 쪽', 'Cu가 들어 있는 (+)극 쪽', '이동하지 않는다'],
        answer: 0,
        exp: '(−)극 쪽 용액은 Zn²⁺이 늘어 양전하가 많아지므로 음이온이 그쪽으로 이동해 전하 균형을 맞춥니다.',
      },
      {
        q: 'E°(Zn²⁺/Zn) = −0.76 V, E°(Cu²⁺/Cu) = +0.34 V일 때 다니엘 전지의 표준 전지 전위는?',
        options: ['0.42 V', '1.10 V', '−1.10 V'],
        answer: 1,
        exp: 'E° = 0.34 − (−0.76) = 1.10 V입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="10" y="30" width="36" height="32" rx="3" stroke="#64748B"/><rect x="74" y="30" width="36" height="32" rx="3" stroke="#64748B"/><rect x="75" y="40" width="34" height="21" fill="#38BDF8" fill-opacity="0.35"/><path d="M38 40V20h44v20" stroke="#0F766E" stroke-width="1.5"/><path d="M38 34h-6M88 34h6" stroke="#334155"/><path d="M30 46c0-16 60-16 60 0" stroke="#F59E0B" stroke-width="5" stroke-opacity="0.6"/><rect x="24" y="36" width="6" height="22" fill="#94A3B8"/><rect x="90" y="36" width="6" height="22" fill="#C2410C"/></svg>`,
  },
  animated: true,

  controls(p) {
    const opts = Object.entries(METALS).map(([k, m]) => ({ value: k, label: `${k} (${m.e > 0 ? '+' : ''}${m.e.toFixed(2)} V)` }));
    return `
      ${choice(this.id, 'left', '1. 왼쪽 비커의 금속과 이온', opts, p.left, 3)}
      ${choice(this.id, 'right', '2. 오른쪽 비커의 금속과 이온', opts, p.right, 3)}
      ${toggle(this.id, 'bridge', '염다리 (KNO₃) 연결', p.bridge)}
      ${slider(this.id, 'progress', '3. 전류가 흐른 양', { min: 0, max: 100, step: 5, value: p.progress, unit: '%' })}
      ${note('괄호 안 값은 표준 환원 전위 E°입니다. 값이 작은 금속이 전자를 내놓고 산화되는 (−)극이 됩니다.', 'teal')}
    `;
  },

  render(p, t = 0) {
    const L = METALS[p.left], Rm = METALS[p.right];
    const same = p.left === p.right;
    const leftNeg = L.e < Rm.e; // 왼쪽이 (−)극인가
    const neg = leftNeg ? L : Rm, pos = leftNeg ? Rm : L;
    const negKey = leftNeg ? p.left : p.right, posKey = leftNeg ? p.right : p.left;
    const E = same ? 0 : pos.e - neg.e;
    const running = p.bridge && !same;
    const V = running ? E : 0;
    const prog = running ? p.progress / 100 : 0;
    // 전극 길이: (−)극은 줄고 (+)극은 늘어남
    const negH = 120 - prog * 40, posH = 120 + prog * 20;
    const lx = 150, rx = 490;
    const elec = (x, m, h, isNeg) => `<rect x="${x - 10}" y="${100}" width="20" height="${h}" fill="${m.color}" stroke="#334155"/>
      <text x="${x}" y="92" text-anchor="middle" font-size="12" font-weight="800" fill="${isNeg ? '#0369A1' : '#BE185D'}">${isNeg ? '(−)극 · 산화' : '(+)극 · 환원'}</text>`;
    let anim = '';
    if (running) {
      const fromX = leftNeg ? lx : rx, toX = leftNeg ? rx : lx;
      for (let k = 0; k < 5; k += 1) {
        const s = (t * 0.35 + k / 5) % 1;
        // 전자: 전극 위로 올라가 도선을 따라 이동
        const x = fromX + (toX - fromX) * s;
        anim += `<circle cx="${x}" cy="40" r="4.5" fill="#0EA5E9"/>`;
        // 염다리 이온: 양이온은 (+)극 쪽, 음이온은 (−)극 쪽
        const bx = 250 + 140 * s, bxr = 390 - 140 * s;
        const kPlusX = leftNeg ? bx : bxr, no3X = leftNeg ? bxr : bx;
        anim += `<circle cx="${kPlusX}" cy="${158 - Math.sin(((kPlusX - 250) / 140) * Math.PI) * 50}" r="5" fill="#F59E0B"/><text x="${kPlusX}" y="${161 - Math.sin(((kPlusX - 250) / 140) * Math.PI) * 50}" text-anchor="middle" font-size="7" font-weight="800" fill="#fff">+</text>`;
        anim += `<circle cx="${no3X}" cy="${172 - Math.sin(((no3X - 250) / 140) * Math.PI) * 50}" r="5" fill="#7C3AED"/><text x="${no3X}" y="${175 - Math.sin(((no3X - 250) / 140) * Math.PI) * 50}" text-anchor="middle" font-size="7" font-weight="800" fill="#fff">−</text>`;
      }
    }
    const svg = stageSvg(`
      <polyline points="${lx},100 ${lx},40 ${rx},40 ${rx},100" fill="none" stroke="#334155" stroke-width="2.5"/>
      <circle cx="320" cy="40" r="26" fill="#0F172A"/>
      <text x="320" y="45" text-anchor="middle" font-size="13" font-family="JetBrains Mono" font-weight="800" fill="#34D399">${V.toFixed(2)} V</text>
      <rect x="70" y="140" width="160" height="150" rx="10" fill="${L.sol}" fill-opacity="0.7" stroke="#475569" stroke-width="2"/>
      <rect x="410" y="140" width="160" height="150" rx="10" fill="${Rm.sol}" fill-opacity="${Rm === pos && running ? 0.7 - prog * 0.4 : 0.7}" stroke="#475569" stroke-width="2"/>
      ${p.bridge ? '<path d="M200 200 V150 Q320 60 440 150 V200" fill="none" stroke="#FCD34D" stroke-width="22" stroke-opacity="0.75" stroke-linecap="round"/><text x="320" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#B45309">염다리 KNO₃</text>' : ''}
      ${elec(lx, L, leftNeg ? negH : posH, leftNeg)}
      ${elec(rx, Rm, leftNeg ? posH : negH, !leftNeg)}
      ${anim}
      <text x="150" y="308" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${p.left} | ${L.ion}</text>
      <text x="490" y="308" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${p.right} | ${Rm.ion}</text>
      <text x="320" y="332" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity="0.8">${same ? '같은 금속끼리는 전위차가 없습니다' : !p.bridge ? '염다리가 없어 회로가 끊겼습니다 (전류 0)' : `(−)극: ${negKey} → ${neg.ion} + e⁻   (+)극: ${pos.ion} + e⁻ → ${posKey}   ● 전자 ● 양이온 ● 음이온`}</text>
    `);
    return {
      cond: running ? `E° = ${E.toFixed(2)} V` : '전류 흐르지 않음',
      svg,
      metrics: [
        { label: '전압계 (표준 전지 전위)', value: `${V.toFixed(2)} V`, color: 'teal' },
        { label: '(−)극 · 산화되는 금속', value: same ? '—' : `${negKey} (질량 감소)`, color: 'indigo', small: true },
        { label: '(+)극 · 환원되는 이온', value: same ? '—' : `${pos.ion} → ${posKey} 석출`, color: 'rose', small: true },
        { label: '전자 이동 방향', value: same || !p.bridge ? '없음' : `${negKey} → 도선 → ${posKey}`, small: true },
      ],
    };
  },
};
