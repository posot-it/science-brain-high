import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 화학 Ⅱ-4. 물·용융 염화 나트륨의 전기 분해
const F = 96500; // C/mol
const MOLAR_VOL = 24.0; // L/mol (25℃, 1기압)

function amounts(p) {
  const eMol = (p.current * p.time * 60) / F;
  if (p.mode === 'water') {
    return { eMol, neg: { name: 'H₂(g)', mol: eMol / 2, gas: true }, pos: { name: 'O₂(g)', mol: eMol / 4, gas: true } };
  }
  return { eMol, neg: { name: 'Na(l)', mol: eMol, gas: false }, pos: { name: 'Cl₂(g)', mol: eMol / 2, gas: true } };
}

export default {
  id: 'chem-2-4',
  defaults: { mode: 'water', current: 1.0, time: 10 },
  meta: {
    tags: ['물 vs 용융 NaCl', '기체 부피 2 : 1', '전자 몰수 계산'],
    subtitle: '전원 장치에서 나온 전자가 (−)극으로 들어가 물질을 환원시키는 과정',
    presets: [
      { label: '물 전기 분해 (H₂ : O₂ = 2 : 1)', values: { mode: 'water', current: 1.0, time: 20 } },
      { label: '용융 NaCl (Na 석출 + Cl₂ 발생)', values: { mode: 'nacl', current: 2.0, time: 15 } },
      { label: '전류 2배 → 생성량 2배', values: { mode: 'water', current: 2.0, time: 20 } },
    ],
    summary: [
      '물에 전류를 흘리면 (−)극에서 수소 기체, (+)극에서 산소 기체가 2 : 1의 부피비로 발생합니다. 물을 이루는 원자들이 전자를 주고받으며 분리된다는 뜻입니다.',
      '용융 염화 나트륨을 전기 분해하면 (−)극에서 Na⁺이 전자를 얻어 나트륨이, (+)극에서 Cl⁻이 전자를 잃어 염소 기체가 생깁니다.',
      '전기 분해로 화합물이 성분 물질로 나뉘므로 화학 결합에 전자가 관여함을 알 수 있습니다. 생성량은 흘려 준 전하량(전류 × 시간)에 비례합니다.',
    ],
    quizzes: [
      {
        q: '물을 전기 분해할 때 (−)극과 (+)극에서 발생하는 기체의 부피비 (−) : (+)는?',
        options: ['1 : 1', '2 : 1', '1 : 2'],
        answer: 1,
        exp: '(−)극에서 H₂, (+)극에서 O₂가 생기며 2H₂O → 2H₂ + O₂ 이므로 부피비는 2 : 1입니다.',
      },
      {
        q: '고체 염화 나트륨이 아니라 녹인(용융) 염화 나트륨을 전기 분해하는 이유는?',
        options: ['녹여야 이온이 자유롭게 움직일 수 있어서', '녹이면 분자가 되어서', '고체는 전자가 없어서'],
        answer: 0,
        exp: '고체 이온 결합 물질은 이온이 제자리에 고정되어 전류가 흐르지 않습니다. 녹이면 이온이 움직여 전류가 흐릅니다.',
      },
      {
        q: '용융 염화 나트륨의 전기 분해에서 (−)극에서 일어나는 반응은?',
        options: ['2Cl⁻ → Cl₂ + 2e⁻', 'Na⁺ + e⁻ → Na', 'Na → Na⁺ + e⁻'],
        answer: 1,
        exp: '(−)극은 전원에서 전자가 들어오는 곳이라 양이온 Na⁺이 전자를 얻어(환원) 금속 나트륨이 됩니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="20" y="30" width="80" height="32" rx="3" stroke="#64748B" stroke-width="1.5"/><path d="M20 44h80" stroke="#0EA5E9" stroke-opacity="0.4"/><rect x="38" y="14" width="10" height="38" rx="2" stroke="#0F766E" stroke-width="1.5"/><rect x="72" y="14" width="10" height="38" rx="2" stroke="#BE185D" stroke-width="1.5"/><rect x="39" y="15" width="8" height="18" fill="#0F766E" fill-opacity="0.25"/><rect x="73" y="15" width="8" height="9" fill="#BE185D" fill-opacity="0.25"/><path d="M43 14V6h34v8" stroke="#334155"/></svg>`,
  },
  animated: true,

  controls(p) {
    return `
      ${choice(this.id, 'mode', '1. 전기 분해할 물질', [
        { value: 'water', label: '물 (Na₂SO₄ 조금)' },
        { value: 'nacl', label: '용융 염화 나트륨' },
      ], p.mode, 2)}
      ${slider(this.id, 'current', '2. 전류 세기', { min: 0.5, max: 3, step: 0.5, value: p.current, unit: 'A', fmt: (v) => v.toFixed(1) })}
      ${slider(this.id, 'time', '3. 전류를 흘린 시간', { min: 0, max: 60, step: 5, value: p.time, unit: '분' })}
      ${note(p.mode === 'water'
        ? '물은 전류가 거의 흐르지 않아 황산 나트륨(Na₂SO₄)을 조금 녹여 씁니다. Na⁺과 SO₄²⁻은 반응하지 않고 전류만 잘 흐르게 돕습니다.'
        : '염화 나트륨을 801 ℃ 이상으로 가열해 녹이면 Na⁺과 Cl⁻이 자유롭게 움직여 전류가 흐릅니다.', 'teal')}
    `;
  },

  render(p, t = 0) {
    const a = amounts(p);
    const volNeg = a.neg.gas ? a.neg.mol * MOLAR_VOL * 1000 : 0;
    const volPos = a.pos.mol * MOLAR_VOL * 1000;
    const maxVol = (1.5 * 60 * 60) / F / 2 * MOLAR_VOL * 1000; // 관 눈금 끝 (1.5 A로 60분일 때의 H₂ 부피)
    const hNeg = a.neg.gas ? Math.min(150, (volNeg / maxVol) * 150) : 0;
    const hPos = Math.min(150, (volPos / maxVol) * 150);
    const water = p.mode === 'water';
    const liquid = water ? '#BAE6FD' : '#FDE68A';
    const running = p.time > 0;

    // 전자가 도선을 따라 이동 (전원 (−) → 왼쪽 전극, 오른쪽 전극 → 전원 (+))
    const path = [[230, 40], [150, 40], [150, 110]];
    const path2 = [[410, 40], [490, 40], [490, 110]];
    const dot = (pts, s) => {
      const segs = [];
      let total = 0;
      for (let i = 0; i < pts.length - 1; i += 1) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segs.push(l); total += l;
      }
      let d = (s % 1) * total;
      for (let i = 0; i < segs.length; i += 1) {
        if (d <= segs[i]) {
          const r = d / segs[i];
          return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
        }
        d -= segs[i];
      }
      return pts[pts.length - 1];
    };
    let electrons = '';
    if (running) {
      for (let k = 0; k < 4; k += 1) {
        const s = t * 0.25 * p.current + k / 4;
        const [x1, y1] = dot(path, s);
        const [x2, y2] = dot([...path2].reverse(), s);
        electrons += `<circle cx="${x1}" cy="${y1}" r="4" fill="#0EA5E9"/><circle cx="${x2}" cy="${y2}" r="4" fill="#0EA5E9"/>`;
      }
    }
    // 기포
    let bubbles = '';
    if (running) {
      for (let k = 0; k < 6; k += 1) {
        const ph = (t * 0.6 + k / 6) % 1;
        if (a.neg.gas) bubbles += `<circle cx="${144 + (k % 3) * 6}" cy="${300 - ph * 90}" r="${2 + (k % 2)}" fill="#fff" stroke="#0369A1" stroke-width="0.8"/>`;
        if (k % (water ? 2 : 1) === 0) bubbles += `<circle cx="${484 + (k % 3) * 6}" cy="${300 - ph * 90}" r="${2 + (k % 2)}" fill="#fff" stroke="#BE185D" stroke-width="0.8"/>`;
      }
    }
    const tube = (x, h, color, label) => `
      <rect x="${x - 28}" y="110" width="56" height="200" rx="6" fill="${liquid}" fill-opacity="0.55" stroke="#475569" stroke-width="1.6"/>
      ${h > 0 ? `<rect x="${x - 27}" y="111" width="54" height="${h}" fill="#FFFFFF" fill-opacity="0.85"/><text x="${x}" y="${Math.max(128, 111 + h / 2 + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${color}">${label}</text>` : ''}`;

    const svg = stageSvg(`
      <rect x="230" y="18" width="180" height="44" rx="8" fill="#0F172A"/>
      <text x="320" y="45" text-anchor="middle" font-size="13" font-weight="700" fill="#F8FAFC">전원 장치 ${p.current.toFixed(1)} A</text>
      <text x="246" y="36" font-size="14" font-weight="800" fill="#38BDF8">−</text>
      <text x="388" y="36" font-size="14" font-weight="800" fill="#F472B6">+</text>
      <polyline points="230,40 150,40 150,110" fill="none" stroke="#334155" stroke-width="2.5"/>
      <polyline points="410,40 490,40 490,110" fill="none" stroke="#334155" stroke-width="2.5"/>
      <rect x="90" y="190" width="460" height="130" rx="12" fill="${liquid}" fill-opacity="0.45" stroke="#64748B" stroke-width="1.8"/>
      ${tube(150, hNeg, '#0369A1', a.neg.gas ? a.neg.name : '')}
      ${tube(490, hPos, '#BE185D', a.pos.name)}
      <rect x="146" y="200" width="8" height="110" fill="#334155"/>
      <rect x="486" y="200" width="8" height="110" fill="#334155"/>
      ${!a.neg.gas && running ? `<rect x="140" y="${300 - Math.min(60, a.neg.mol * 900)}" width="20" height="${Math.min(60, a.neg.mol * 900)}" fill="#A8A29E" stroke="#57534E"/><text x="150" y="340" text-anchor="middle" font-size="11" fill="#57534E">Na 금속 생성</text>` : ''}
      ${bubbles}${electrons}
      <text x="114" y="130" text-anchor="end" font-size="12" font-weight="800" fill="#0369A1">(−)극</text><text x="114" y="146" text-anchor="end" font-size="11" fill="#0369A1">환원</text>
      <text x="526" y="130" font-size="12" font-weight="800" fill="#BE185D">(+)극</text><text x="526" y="146" font-size="11" fill="#BE185D">산화</text>
      <text x="320" y="230" text-anchor="middle" font-size="12.5" font-weight="700" fill="currentColor">${water ? '2H₂O → 2H₂ + O₂' : '2NaCl(l) → 2Na(l) + Cl₂(g)'}</text>
      <text x="320" y="252" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity="0.75">(−)극: ${water ? '4H₂O + 4e⁻ → 2H₂ + 4OH⁻' : 'Na⁺ + e⁻ → Na'}</text>
      <text x="320" y="270" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity="0.75">(+)극: ${water ? '2H₂O → O₂ + 4H⁺ + 4e⁻' : '2Cl⁻ → Cl₂ + 2e⁻'}</text>
      <text x="320" y="300" text-anchor="middle" font-size="11" fill="#0EA5E9" font-weight="700">● 전자 이동 방향: 전원 (−) → (−)극, (+)극 → 전원 (+)</text>
    `);

    return {
      cond: `${p.current.toFixed(1)} A × ${p.time}분 = ${(p.current * p.time * 60).toFixed(0)} C`,
      svg,
      metrics: [
        { label: '이동한 전자 몰수', value: `${a.eMol.toFixed(4)} mol`, color: 'teal' },
        { label: `(−)극 생성물 ${a.neg.name}`, value: a.neg.gas ? `${volNeg.toFixed(1)} mL` : `${(a.neg.mol * 23).toFixed(3)} g`, color: 'indigo' },
        { label: `(+)극 생성물 ${a.pos.name}`, value: `${volPos.toFixed(1)} mL`, color: 'rose' },
        { label: '기체 부피비 (−) : (+)', value: water ? (p.time ? '2 : 1' : '—') : '기체는 (+)극만', small: !water },
      ],
    };
  },
};
