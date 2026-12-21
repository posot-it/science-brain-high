import { choice, slider, note, stageSvg, axes, polyline, seeded } from '../../lab-kit/ui.js';

// 물리 Ⅲ-3. 광전 효과와 한계 진동수
const METALS = {
  Cs: { name: '세슘', W: 2.1 },
  Na: { name: '나트륨', W: 2.3 },
  Zn: { name: '아연', W: 4.3 },
  Pt: { name: '백금', W: 5.6 },
};
const H_EV = 4.136e-15; // 플랑크 상수 (eV·s)

// 파장 → 색 (보이는 빛 밖은 회색·보라)
function waveColor(nm) {
  if (nm < 380) return '#7C3AED';
  if (nm < 450) return '#6D28D9';
  if (nm < 495) return '#2563EB';
  if (nm < 570) return '#16A34A';
  if (nm < 590) return '#CA8A04';
  if (nm < 620) return '#EA580C';
  if (nm <= 750) return '#DC2626';
  return '#7F1D1D';
}

function calc(p) {
  const E = 1240 / p.nm; // 광자 에너지 (eV)
  const W = METALS[p.metal].W;
  const kmax = E - W;
  const emit = kmax > 0;
  const reach = emit && kmax > p.V;
  return { E, W, kmax, emit, reach, f: (E / H_EV) / 1e14, f0: (W / H_EV) / 1e14, current: reach ? p.I : 0 };
}

export default {
  id: 'phys-3-12',
  defaults: { metal: 'Na', nm: 400, I: 5, V: 0 },
  animated: true,
  meta: {
    tags: ['일함수', '정지 전압', '광양자설'],
    subtitle: '금속판에 빛을 비출 때 광전자가 튀어나오는 조건과 운동 에너지 측정',
    presets: [
      { label: '빨간빛은 아무리 세게 해도 안 나옴', values: { metal: 'Na', nm: 680, I: 10, V: 0 } },
      { label: '보라색 빛 → 광전자 방출', values: { metal: 'Na', nm: 400, I: 5, V: 0 } },
      { label: '정지 전압 재기', values: { metal: 'Na', nm: 400, I: 5, V: 0.8 } },
    ],
    summary: [
      '금속에 진동수가 한계 진동수보다 큰 빛을 비추면 전자가 튀어나오는 광전 효과가 일어납니다. 한계 진동수보다 작으면 빛이 아무리 세도 전자가 나오지 않습니다.',
      '아인슈타인의 광양자설: 빛은 에너지 E = hf인 광자의 흐름이며, 광전자의 최대 운동 에너지는 Ek = hf − W (W: 일함수)입니다.',
      '빛의 세기를 키우면 광자 수가 늘어 광전자 수(광전류)는 늘지만 최대 운동 에너지는 그대로입니다. 광전류를 0으로 만드는 정지 전압 V₀는 eV₀ = Ek,max 입니다.',
    ],
    quizzes: [
      {
        q: '광전자가 나오지 않는 금속에 같은 빛을 더 세게 비추면?',
        options: ['광전자가 나온다', '여전히 나오지 않는다', '광전자의 속력이 빨라진다'],
        answer: 1,
        exp: '광전자 방출 여부는 빛의 진동수(광자 한 개의 에너지)로 정해지며, 세기와는 관계가 없습니다.',
      },
      {
        q: '일함수가 2.3 eV인 금속에 3.1 eV 광자를 비출 때 광전자의 최대 운동 에너지는?',
        options: ['0.8 eV', '2.3 eV', '5.4 eV'],
        answer: 0,
        exp: 'Ek = hf − W = 3.1 − 2.3 = 0.8 eV입니다.',
      },
      {
        q: '광전자가 나오는 상태에서 빛의 세기만 2배로 하면 변하는 것은?',
        options: ['최대 운동 에너지', '광전류의 세기', '정지 전압'],
        answer: 1,
        exp: '광자 수가 2배가 되어 튀어나오는 광전자 수, 즉 광전류가 커집니다. 최대 운동 에너지와 정지 전압은 그대로입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="14" y="16" width="10" height="44" fill="#94A3B8"/><path d="M60 6L28 26M70 10L30 36" stroke="#6D28D9" stroke-width="1.6"/><circle cx="44" cy="44" r="3" fill="#0284C7"/><path d="M48 46h20" stroke="#0284C7" stroke-width="1.4"/><rect x="96" y="16" width="10" height="44" fill="#CBD5E1"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'metal', '금속판 (일함수)', Object.entries(METALS).map(([value, m]) => ({ value, label: `${m.name} ${m.W} eV` })), p.metal, 4)}
      ${slider(this.id, 'nm', '빛의 파장', { min: 150, max: 750, step: 10, value: p.nm, unit: 'nm' })}
      ${slider(this.id, 'I', '빛의 세기 (광자 수)', { min: 1, max: 10, step: 1, value: p.I })}
      ${slider(this.id, 'V', '역전압 (광전자를 막는 전압)', { min: 0, max: 4, step: 0.1, value: p.V, unit: 'V', fmt: (v) => v.toFixed(1) })}
      ${note('광자 에너지 E(eV) = 1240 ÷ 파장(nm). 400 nm 보다 짧은 빛은 자외선입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    const col = waveColor(p.nm);
    const plateX = 120, anodeX = 400, top = 70, bot = 230;
    // 광자 (빛줄기)
    const photons = Array.from({ length: p.I * 2 }, (_, i) => {
      const s = (seeded(i + 1) + t * 0.9) % 1;
      const y = top + 10 + seeded(i + 7) * (bot - top - 20);
      const x0 = 300, y0 = 30;
      const x = x0 + (plateX + 8 - x0) * s, yy = y0 + (y - y0) * s;
      return `<circle cx="${x}" cy="${yy}" r="3.5" fill="${col}"/>`;
    }).join('');
    // 광전자
    const vmax = Math.sqrt(Math.max(0, c.kmax));
    const electrons = !c.emit ? '' : Array.from({ length: p.I * 2 }, (_, i) => {
      const s = (seeded(i + 31) + t * 0.7 * Math.max(0.3, vmax)) % 1;
      const y = top + 14 + seeded(i + 47) * (bot - top - 28);
      const ek = c.kmax * (0.4 + 0.6 * seeded(i + 3)); // 전자마다 운동 에너지가 조금씩 다름
      const reachFrac = ek > p.V ? 1 : ek / Math.max(p.V, 1e-6);
      const span = (anodeX - plateX - 16) * reachFrac;
      const back = s > 0.5 && reachFrac < 1;
      const x = plateX + 12 + (back ? span * (1 - (s - 0.5) * 2) : span * Math.min(1, s * 2));
      return `<circle cx="${x}" cy="${y}" r="3.5" fill="#0284C7" stroke="#fff" stroke-width="1"/>`;
    }).join('');

    // Ek - f 그래프
    const gx = 460, gy = 60, gw = 160, gh = 150;
    const fMax = 20; // ×10¹⁴ Hz
    const X = (f) => gx + (f / fMax) * gw;
    const Y = (e) => gy + gh - (e / 4) * gh;
    const fTop = Math.min(fMax, ((4 + c.W) / H_EV) / 1e14);
    const line = [[X(c.f0), Y(0)], [X(fTop), Y((fTop * 1e14 * H_EV) - c.W)]];

    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">${c.emit ? (c.reach ? '광전자 방출 → 전류가 흐름' : '광전자는 나오지만 역전압에 막힘') : '광전자가 나오지 않음 (진동수 부족)'}</text>
      <rect x="${plateX - 12}" y="${top}" width="16" height="${bot - top}" fill="#94A3B8"/>
      <text x="${plateX - 4}" y="${bot + 18}" text-anchor="middle" font-size="11" fill="currentColor">${METALS[p.metal].name}</text>
      <rect x="${anodeX}" y="${top}" width="12" height="${bot - top}" fill="#CBD5E1"/>
      <text x="${anodeX + 6}" y="${bot + 18}" text-anchor="middle" font-size="11" fill="currentColor">전극</text>
      <path d="M300 22l16 -10M306 30l16 -10" stroke="${col}" stroke-width="2"/>
      <text x="326" y="22" font-size="11" font-weight="700" fill="${col}">${p.nm} nm · ${c.E.toFixed(2)} eV</text>
      ${photons}
      ${electrons}
      <path d="M${plateX - 4} ${bot}V290H${anodeX + 6}V${bot}" stroke="#64748B" stroke-width="1.6" fill="none"/>
      <circle cx="${(plateX + anodeX) / 2}" cy="290" r="16" fill="#F8FAFC" stroke="#64748B"/>
      <text x="${(plateX + anodeX) / 2}" y="294" text-anchor="middle" font-size="10" font-weight="800" fill="#3730A3">A</text>
      <text x="${(plateX + anodeX) / 2}" y="322" text-anchor="middle" font-size="11" fill="currentColor">광전류 ${c.current ? c.current + ' (상대값)' : '0'}</text>

      <text x="${gx}" y="${gy - 24}" font-size="12" font-weight="800" fill="currentColor">최대 운동 에너지 - 진동수</text>
      ${axes(gx, gy, gw, gh, 'f (×10¹⁴ Hz)', 'Ek (eV)')}
      ${[0, 10, 20].map((f) => `<text x="${X(f)}" y="${gy + gh + 14}" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity="0.7">${f}</text>`).join('')}
      ${polyline(line, '#3730A3', 2)}
      <text x="${X(c.f0)}" y="${gy + gh - 6}" text-anchor="middle" font-size="9" fill="#BE185D">f₀</text>
      ${c.emit && c.kmax < 4 ? `<circle cx="${X(c.f)}" cy="${Y(c.kmax)}" r="5" fill="#BE185D"/>` : `<circle cx="${X(Math.min(c.f, fMax))}" cy="${Y(0)}" r="5" fill="#94A3B8"/>`}
    `);
    return {
      cond: `${METALS[p.metal].name} (W = ${c.W} eV) · ${p.nm} nm`,
      svg,
      metrics: [
        { label: '광자 에너지 hf', value: `${c.E.toFixed(2)} eV`, color: 'indigo' },
        { label: '최대 운동 에너지', value: c.emit ? `${c.kmax.toFixed(2)} eV` : '방출 없음', color: 'rose' },
        { label: '정지 전압 V₀', value: c.emit ? `${c.kmax.toFixed(2)} V` : '-', color: 'teal' },
        { label: '한계 파장', value: `${(1240 / c.W).toFixed(0)} nm`, color: 'dark' },
      ],
    };
  },
};
