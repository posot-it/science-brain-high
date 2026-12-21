import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 물리 Ⅱ-2. 옴의 법칙과 직렬·병렬 회로
const MODES = { series: '직렬 (R₁–R₂–R₃)', parallel: '병렬 (R₁ ‖ R₂ ‖ R₃)', mixed: '혼합 (R₁ + R₂‖R₃)' };

function solve(p) {
  const { V, R1, R2, R3 } = p;
  if (p.mode === 'series') {
    const R = R1 + R2 + R3, I = V / R;
    return { R, I, parts: [[I, I * R1], [I, I * R2], [I, I * R3]] };
  }
  if (p.mode === 'parallel') {
    const R = 1 / (1 / R1 + 1 / R2 + 1 / R3), I = V / R;
    return { R, I, parts: [[V / R1, V], [V / R2, V], [V / R3, V]] };
  }
  const R23 = (R2 * R3) / (R2 + R3), R = R1 + R23, I = V / R;
  const V23 = I * R23;
  return { R, I, parts: [[I, I * R1], [V23 / R2, V23], [V23 / R3, V23]] };
}

function resistor(x, y, vertical, label, [i, v], glow) {
  const zig = vertical
    ? `M${x} ${y - 30}v8l8 4-16 8 16 8-16 8 8 4v8`
    : `M${x - 30} ${y}h8l4 -8 8 16 8 -16 8 16 4 -8h8`;
  const halo = glow > 0 ? `<circle cx="${x}" cy="${y}" r="${10 + glow * 18}" fill="#F59E0B" fill-opacity="${0.12 + glow * 0.25}"/>` : '';
  const text = vertical
    ? `<text x="${x + 14}" y="${y - 8}" font-size="12" font-weight="800" fill="currentColor">${label}</text>
       <text x="${x + 14}" y="${y + 8}" font-size="10" font-family="JetBrains Mono" fill="#BE185D">${i.toFixed(2)} A</text>
       <text x="${x + 14}" y="${y + 21}" font-size="10" font-family="JetBrains Mono" fill="#BE185D">${v.toFixed(2)} V</text>`
    : `<text x="${x}" y="${y - 16}" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">${label}</text>
       <text x="${x}" y="${y + 26}" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="#BE185D">${i.toFixed(2)} A · ${v.toFixed(2)} V</text>`;
  return `${halo}<path d="${zig}" stroke="#3730A3" stroke-width="2.4" fill="none" stroke-linejoin="round"/>${text}`;
}

export default {
  id: 'phys-2-7',
  defaults: { mode: 'series', V: 12, R1: 2, R2: 4, R3: 6 },
  meta: {
    tags: ['V = IR', '합성 저항', '소비 전력'],
    subtitle: '저항을 직렬·병렬로 연결할 때 전체 저항과 각 저항의 전류·전압·전력 비교',
    presets: [
      { label: '직렬: 전류가 모두 같음', values: { mode: 'series', V: 12, R1: 2, R2: 4, R3: 6 } },
      { label: '병렬: 전압이 모두 같음', values: { mode: 'parallel', V: 12, R1: 2, R2: 4, R3: 6 } },
      { label: '혼합 회로', values: { mode: 'mixed', V: 12, R1: 2, R2: 6, R3: 3 } },
    ],
    summary: [
      '옴의 법칙: 저항에 흐르는 전류는 걸린 전압에 비례하고 저항에 반비례합니다. V = IR',
      '직렬연결에서는 모든 저항에 같은 전류가 흐르고 전체 저항은 R = R₁ + R₂ + R₃로 커집니다. 전압은 저항에 비례해 나뉩니다.',
      '병렬연결에서는 모든 저항에 같은 전압이 걸리고 1/R = 1/R₁ + 1/R₂ + 1/R₃로 전체 저항이 가장 작은 저항보다도 작아집니다. 소비 전력은 P = VI = I²R = V²/R 입니다.',
    ],
    quizzes: [
      {
        q: '2 Ω, 4 Ω, 6 Ω 저항을 직렬로 연결하고 12 V를 걸 때 회로 전체 전류는?',
        options: ['1 A', '2 A', '6 A'],
        answer: 0,
        exp: '전체 저항 = 2 + 4 + 6 = 12 Ω이므로 I = 12 / 12 = 1 A입니다.',
      },
      {
        q: '같은 전원에 저항을 병렬로 하나 더 연결하면 전체 전류는?',
        options: ['줄어든다', '늘어난다', '변하지 않는다'],
        answer: 1,
        exp: '병렬로 저항을 더하면 전류가 지나갈 길이 늘어 전체 저항이 줄고, 전체 전류는 늘어납니다.',
      },
      {
        q: '병렬로 연결된 두 전구 중 저항이 작은 전구의 밝기(소비 전력)는?',
        options: ['더 밝다', '더 어둡다', '같다'],
        answer: 0,
        exp: '병렬에서는 전압이 같으므로 P = V²/R에서 저항이 작을수록 전력이 커서 더 밝습니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M14 14H106V58H14Z" stroke="#64748B" stroke-width="1.4"/><path d="M14 30v12" stroke="#BE185D" stroke-width="3"/><path d="M8 34h12M10 40h8" stroke="#BE185D" stroke-width="2"/><path d="M40 14l4-6 6 12 6-12 6 12 4-6" stroke="#3730A3" stroke-width="2" fill="#F8FAFC"/><path d="M76 14l4-6 6 12 6-12 4 6" stroke="#3730A3" stroke-width="2" fill="#F8FAFC"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'mode', '연결 방법', Object.entries(MODES).map(([value, label]) => ({ value, label })), p.mode, 3)}
      ${slider(this.id, 'V', '전원 전압', { min: 1, max: 24, step: 1, value: p.V, unit: 'V' })}
      ${slider(this.id, 'R1', '저항 R₁', { min: 1, max: 12, step: 1, value: p.R1, unit: 'Ω' })}
      ${slider(this.id, 'R2', '저항 R₂', { min: 1, max: 12, step: 1, value: p.R2, unit: 'Ω' })}
      ${slider(this.id, 'R3', '저항 R₃', { min: 1, max: 12, step: 1, value: p.R3, unit: 'Ω' })}
      ${note('저항 둘레의 노란 빛이 클수록 그 저항의 소비 전력이 큽니다.', 'amber')}
    `;
  },

  render(p) {
    const s = solve(p);
    const powers = s.parts.map(([i, v]) => i * v);
    const pMax = Math.max(...powers, 1);
    const info = (k) => s.parts[k];
    const glow = (k) => powers[k] / pMax;
    const L = 60, R = 390, T = 70, B = 290;
    const battery = `<path d="M${L} ${(T + B) / 2 - 18}v-${(B - T) / 2 - 18}M${L} ${(T + B) / 2 + 18}v${(B - T) / 2 - 18}" stroke="#64748B" stroke-width="2.4"/>
      <path d="M${L - 16} ${(T + B) / 2 - 8}h32" stroke="#BE185D" stroke-width="3"/><path d="M${L - 9} ${(T + B) / 2 + 8}h18" stroke="#BE185D" stroke-width="5"/>
      <text x="${L - 22}" y="${(T + B) / 2 + 4}" text-anchor="end" font-size="12" font-weight="800" fill="#BE185D">${p.V} V</text>`;
    let body = '';
    if (p.mode === 'series') {
      body = `<path d="M${L} ${T}H120M180 ${T}H270M330 ${T}H${R}V${(T + B) / 2 - 30}M${R} ${(T + B) / 2 + 30}V${B}H${L}" stroke="#64748B" stroke-width="2.4" fill="none"/>
        ${resistor(150, T, false, `R₁ ${p.R1}Ω`, info(0), glow(0))}
        ${resistor(300, T, false, `R₂ ${p.R2}Ω`, info(1), glow(1))}
        ${resistor(R, (T + B) / 2, true, `R₃ ${p.R3}Ω`, info(2), glow(2))}`;
    } else if (p.mode === 'parallel') {
      const xs = [170, 280, 390];
      body = `<path d="M${L} ${T}H${xs[2]}M${L} ${B}H${xs[2]}" stroke="#64748B" stroke-width="2.4"/>
        ${xs.map((x, k) => `<path d="M${x} ${T}V${(T + B) / 2 - 30}M${x} ${(T + B) / 2 + 30}V${B}" stroke="#64748B" stroke-width="2.4"/>${resistor(x, (T + B) / 2, true, `R${'₁₂₃'[k]} ${[p.R1, p.R2, p.R3][k]}Ω`, info(k), glow(k))}`).join('')}`;
    } else {
      body = `<path d="M${L} ${T}H140M${L} ${B}H${R}" stroke="#64748B" stroke-width="2.4"/>
        ${resistor(170, T, false, `R₁ ${p.R1}Ω`, info(0), glow(0))}
        <path d="M200 ${T}H${R}M280 ${T}V${(T + B) / 2 - 30}M280 ${(T + B) / 2 + 30}V${B}M${R} ${T}V${(T + B) / 2 - 30}M${R} ${(T + B) / 2 + 30}V${B}" stroke="#64748B" stroke-width="2.4"/>
        ${resistor(280, (T + B) / 2, true, `R₂ ${p.R2}Ω`, info(1), glow(1))}
        ${resistor(R, (T + B) / 2, true, `R₃ ${p.R3}Ω`, info(2), glow(2))}`;
    }
    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">${MODES[p.mode]}</text>
      ${body}
      ${battery}
      <rect x="470" y="60" width="150" height="190" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="484" y="86" font-size="11" fill="currentColor" fill-opacity="0.75">전체 저항</text>
      <text x="484" y="108" font-size="16" font-weight="800" font-family="JetBrains Mono" fill="#3730A3">${s.R.toFixed(2)} Ω</text>
      <text x="484" y="136" font-size="11" fill="currentColor" fill-opacity="0.75">전체 전류 I = V / R</text>
      <text x="484" y="158" font-size="16" font-weight="800" font-family="JetBrains Mono" fill="#BE185D">${s.I.toFixed(2)} A</text>
      <text x="484" y="186" font-size="11" fill="currentColor" fill-opacity="0.75">전체 소비 전력</text>
      <text x="484" y="208" font-size="16" font-weight="800" font-family="JetBrains Mono" fill="#D97706">${(p.V * s.I).toFixed(1)} W</text>
      <text x="484" y="236" font-size="10" fill="currentColor" fill-opacity="0.7">가장 밝은 저항: R${'₁₂₃'[powers.indexOf(pMax)]}</text>
    `);
    return {
      cond: `${p.V} V · R₁ ${p.R1}Ω · R₂ ${p.R2}Ω · R₃ ${p.R3}Ω`,
      svg,
      metrics: [
        { label: '전체 저항', value: `${s.R.toFixed(2)} Ω`, color: 'indigo' },
        { label: '전체 전류', value: `${s.I.toFixed(2)} A`, color: 'rose' },
        { label: '전체 소비 전력', value: `${(p.V * s.I).toFixed(1)} W`, color: 'amber' },
        { label: 'R₁ : R₂ : R₃ 전력', value: powers.map((x) => x.toFixed(1)).join(' : '), color: 'dark', small: true },
      ],
    };
  },
};
