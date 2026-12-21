import { choice, slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 화학 Ⅲ-5. 전기 음성도와 쌍극자 모멘트 벡터 합
// 결합 쌍극자 화살표는 전기 음성도가 큰 원자(δ−) 쪽을 향하게 그립니다.
const EN = { H: 2.1, C: 2.5, N: 3.0, O: 3.5, F: 4.0, Cl: 3.0, B: 2.0, Be: 1.5, S: 2.5 };

// 화면 평면에 옮긴 결합 방향(도, 위가 90°)과 비공유 전자쌍 방향
const MOLECULES = {
  HF: { name: 'HF', center: 'F', shape: '직선형 (이원자)', bonds: [{ atom: 'H', ang: 180 }], lone: [0, 60, -60] },
  CO2: { name: 'CO₂', center: 'C', shape: '직선형', bonds: [{ atom: 'O', ang: 0 }, { atom: 'O', ang: 180 }], lone: [] },
  H2O: { name: 'H₂O', center: 'O', shape: '굽은형 (104.5°)', bonds: [{ atom: 'H', ang: -37.75 }, { atom: 'H', ang: -142.25 }], lone: [55, 125] },
  BF3: { name: 'BF₃', center: 'B', shape: '평면 삼각형', bonds: [{ atom: 'F', ang: 90 }, { atom: 'F', ang: 210 }, { atom: 'F', ang: 330 }], lone: [] },
  NH3: { name: 'NH₃', center: 'N', shape: '삼각뿔형 (107°)', bonds: [{ atom: 'H', ang: -90 }, { atom: 'H', ang: -150 }, { atom: 'H', ang: -30 }], lone: [90] },
  CH4: { name: 'CH₄', center: 'C', shape: '정사면체', bonds: [{ atom: 'H', ang: 90 }, { atom: 'H', ang: 0 }, { atom: 'H', ang: 180 }, { atom: 'H', ang: -90 }], lone: [] },
  CHCl3: { name: 'CHCl₃', center: 'C', shape: '사면체 (대칭 깨짐)', bonds: [{ atom: 'H', ang: 90 }, { atom: 'Cl', ang: 0 }, { atom: 'Cl', ang: 180 }, { atom: 'Cl', ang: -90 }], lone: [] },
  CCl4: { name: 'CCl₄', center: 'C', shape: '정사면체', bonds: [{ atom: 'Cl', ang: 90 }, { atom: 'Cl', ang: 0 }, { atom: 'Cl', ang: 180 }, { atom: 'Cl', ang: -90 }], lone: [] },
};

function bondVectors(p) {
  if (p.mode === 'custom') {
    const half = p.angle / 2;
    const d = EN[p.outer] - EN.C;
    return {
      center: 'A', centerEN: EN.C, shape: p.angle === 180 ? '직선형' : `굽은형 (${p.angle}°)`,
      bonds: [{ atom: p.outer, ang: -90 + half }, { atom: p.outer, ang: -90 - half }].map((b) => ({ ...b, mag: d })),
      lone: [],
      name: `AX₂ (X = ${p.outer})`,
    };
  }
  const m = MOLECULES[p.mol];
  return {
    ...m,
    centerEN: EN[m.center],
    // 이원자 분자 HF는 F가 가운데에 그려지므로 방향을 따로 계산
    bonds: m.bonds.map((b) => ({ ...b, mag: EN[m.center] - EN[b.atom] })),
  };
}

export default {
  id: 'chem-3-5',
  defaults: { mode: 'real', mol: 'H2O', outer: 'O', angle: 180, showBond: true, showNet: true },
  meta: {
    tags: ['결합 쌍극자 화살표', '벡터 합', '대칭과 무극성'],
    subtitle: '결합마다 생기는 쌍극자 벡터를 더해 분자 전체의 극성을 판정',
    presets: [
      { label: 'CO₂ (극성 결합, 무극성 분자)', values: { mode: 'real', mol: 'CO2' } },
      { label: 'H₂O (굽은형 → 극성)', values: { mode: 'real', mol: 'H2O' } },
      { label: '결합각을 굽혀 보기 (AX₂)', values: { mode: 'custom', outer: 'O', angle: 120 } },
    ],
    summary: [
      '전기 음성도가 다른 두 원자 사이의 공유 결합은 전자쌍이 한쪽으로 치우친 극성 공유 결합이며, 전기 음성도가 큰 원자가 부분 음전하(δ−)를 띱니다.',
      '분자의 쌍극자 모멘트는 결합 쌍극자 벡터의 합입니다. 극성 결합이 있어도 CO₂, BF₃, CH₄, CCl₄처럼 대칭 구조면 벡터가 상쇄되어 무극성 분자가 됩니다.',
      'H₂O, NH₃처럼 비공유 전자쌍 때문에 비대칭인 분자나 CHCl₃처럼 다른 원자가 섞여 대칭이 깨진 분자는 쌍극자 모멘트가 0이 아닌 극성 분자입니다.',
    ],
    quizzes: [
      {
        q: 'CO₂는 C=O 극성 결합을 가지는데도 무극성 분자인 이유는?',
        options: ['C와 O의 전기 음성도가 같아서', '직선형이라 두 결합 쌍극자가 상쇄되어서', '비공유 전자쌍이 없어서'],
        answer: 1,
        exp: '두 C=O 결합 쌍극자가 크기는 같고 방향이 정반대(180°)라서 합이 0이 됩니다.',
      },
      {
        q: '다음 중 극성 분자는?',
        options: ['CCl₄', 'BF₃', 'NH₃'],
        answer: 2,
        exp: 'NH₃는 비공유 전자쌍 1개 때문에 삼각뿔형으로 비대칭이라 결합 쌍극자의 합이 0이 아닙니다.',
      },
      {
        q: 'CH₄의 H 하나를 Cl로 바꾼 CH₃Cl의 극성은?',
        options: ['무극성 (정사면체 모양 유지)', '극성 (결합 쌍극자의 크기가 달라 상쇄되지 않음)', '이온 결합 물질'],
        answer: 1,
        exp: '모양은 사면체지만 C–Cl과 C–H 결합 쌍극자의 크기가 달라 합이 0이 되지 않으므로 극성 분자입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="60" cy="30" r="10" fill="#BE185D" fill-opacity="0.2" stroke="#BE185D"/><circle cx="36" cy="52" r="7" fill="#E2E8F0" stroke="#64748B"/><circle cx="84" cy="52" r="7" fill="#E2E8F0" stroke="#64748B"/><path d="M42 47l10-9M78 47l-10-9" stroke="#334155" stroke-width="1.5"/><path d="M60 64V44" stroke="#4338CA" stroke-width="2"/><path d="M55 48l5-6 5 6" stroke="#4338CA" stroke-width="2"/></svg>`,
  },

  controls(p) {
    const isReal = p.mode === 'real';
    return `
      ${choice(this.id, 'mode', '1. 탐구 방식', [
        { value: 'real', label: '실제 분자 고르기' },
        { value: 'custom', label: 'AX₂ 결합각 바꾸기' },
      ], p.mode, 2)}
      ${isReal
        ? choice(this.id, 'mol', '2. 분자 선택', Object.entries(MOLECULES).map(([k, m]) => ({ value: k, label: m.name })), p.mol, 4)
        : `${choice(this.id, 'outer', '2. 바깥 원자 X (가운데 A의 전기 음성도 2.5)', [
            { value: 'H', label: 'H (2.1)' }, { value: 'Cl', label: 'Cl (3.0)' }, { value: 'O', label: 'O (3.5)' }, { value: 'F', label: 'F (4.0)' },
          ], p.outer, 4)}
          ${slider(this.id, 'angle', '3. 결합각 X–A–X', { min: 90, max: 180, step: 5, value: p.angle, unit: '°' })}`}
      <div class="grid grid-cols-2 gap-1.5">
        ${toggle(this.id, 'showBond', '결합 쌍극자', p.showBond)}
        ${toggle(this.id, 'showNet', '합 벡터', p.showNet)}
      </div>
      ${note('화살표 머리는 전자를 더 세게 끌어당기는 원자(전기 음성도가 큰 쪽, δ−)를 향합니다. 화살표 길이는 전기 음성도 차이에 비례합니다.', 'teal')}
    `;
  },

  render(p) {
    const m = bondVectors(p);
    const cx = 260, cy = 175, L = 118, scale = 55;
    let net = [0, 0];
    let body = '';
    let arrows = '';
    const rad = (d) => (d * Math.PI) / 180;
    const arrow = (x1, y1, x2, y2, color, w) => {
      const a = Math.atan2(y2 - y1, x2 - x1);
      const h = 9;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}"/>
        <polygon points="${x2},${y2} ${x2 - h * Math.cos(a - 0.45)},${y2 - h * Math.sin(a - 0.45)} ${x2 - h * Math.cos(a + 0.45)},${y2 - h * Math.sin(a + 0.45)}" fill="${color}"/>`;
    };

    m.bonds.forEach((b) => {
      const ux = Math.cos(rad(b.ang)), uy = -Math.sin(rad(b.ang));
      const ex = cx + ux * L, ey = cy + uy * L;
      body += `<line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="currentColor" stroke-opacity="0.7" stroke-width="4"/>`;
      const outerNeg = b.mag < 0; // 바깥 원자가 더 전기 음성
      body += `<circle cx="${ex}" cy="${ey}" r="22" fill="${outerNeg ? '#FCE7F3' : '#E0F2FE'}" stroke="${outerNeg ? '#BE185D' : '#0369A1'}" stroke-width="1.6"/>
        <text x="${ex}" y="${ey + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A">${b.atom}</text>
        <text x="${ex + ux * 32}" y="${ey + uy * 32 + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${outerNeg ? '#BE185D' : '#0369A1'}">${Math.abs(b.mag) < 0.05 ? '' : outerNeg ? 'δ−' : 'δ+'}</text>`;
      // 결합 쌍극자: 바깥 원자 쪽(+) 또는 가운데 쪽(−)
      const v = [-ux * b.mag, -uy * b.mag];
      net = [net[0] + v[0], net[1] + v[1]];
      if (p.showBond && Math.abs(b.mag) > 0.05) {
        const mx = cx + ux * L * 0.5 + uy * 16, my = cy + uy * L * 0.5 - ux * 16;
        const len = Math.abs(b.mag) * scale * 0.5;
        const dir = outerNeg ? 1 : -1;
        arrows += arrow(mx - ux * len * dir, my - uy * len * dir, mx + ux * len * dir, my + uy * len * dir, '#F59E0B', 3);
      }
    });
    (m.lone || []).forEach((ang) => {
      const ux = Math.cos(rad(ang)), uy = -Math.sin(rad(ang));
      const x = cx + ux * 42, y = cy + uy * 42;
      body += `<ellipse cx="${x}" cy="${y}" rx="15" ry="9" transform="rotate(${-ang} ${x} ${y})" fill="#A78BFA" fill-opacity="0.25" stroke="#7C3AED" stroke-opacity="0.5"/>
        <circle cx="${x - uy * 4}" cy="${y + ux * 4}" r="2.4" fill="#7C3AED"/><circle cx="${x + uy * 4}" cy="${y - ux * 4}" r="2.4" fill="#7C3AED"/>`;
    });
    // 비공유 전자쌍이 있는 실제 분자는 합 벡터가 전자쌍 쪽으로 더 커짐(교과서 해석)
    const netMag = Math.hypot(net[0], net[1]);
    const polar = netMag > 0.05;
    const centerNeg = m.bonds.some((b) => b.mag > 0.05);
    body += `<circle cx="${cx}" cy="${cy}" r="27" fill="${centerNeg ? '#FCE7F3' : '#E0F2FE'}" stroke="${centerNeg ? '#BE185D' : '#0369A1'}" stroke-width="2"/>
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#0F172A">${m.center}</text>`;
    if (p.showNet && polar) {
      const k = 70 / Math.max(0.6, netMag);
      arrows += arrow(cx, cy, cx + net[0] * k * Math.min(1, netMag), cy + net[1] * k * Math.min(1, netMag), '#4338CA', 5);
    }

    // 오른쪽: 벡터 합 그림 (꼬리를 이어 붙이기)
    let tail = [520, 175];
    let chain = `<circle cx="520" cy="175" r="3" fill="currentColor"/>`;
    m.bonds.forEach((b) => {
      if (Math.abs(b.mag) < 0.05) return;
      const ux = Math.cos(rad(b.ang)), uy = -Math.sin(rad(b.ang));
      const v = [-ux * b.mag * 60, -uy * b.mag * 60];
      chain += arrow(tail[0], tail[1], tail[0] + v[0], tail[1] + v[1], '#F59E0B', 2.5);
      tail = [tail[0] + v[0], tail[1] + v[1]];
    });
    if (polar) chain += arrow(520, 175, tail[0], tail[1], '#4338CA', 3.5);

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${m.name} · ${m.shape}</text>
      ${body}${arrows}
      <rect x="420" y="50" width="200" height="250" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="520" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">결합 쌍극자 이어 붙이기</text>
      ${chain}
      <text x="520" y="285" text-anchor="middle" font-size="12" font-weight="800" fill="${polar ? '#4338CA' : '#0F766E'}">${polar ? '끝점이 출발점과 다름 → 극성' : '출발점으로 되돌아옴 → 합 = 0'}</text>
      <text x="20" y="325" font-size="11" fill="#F59E0B" font-weight="700">━ 결합 쌍극자</text>
      <text x="120" y="325" font-size="11" fill="#4338CA" font-weight="700">━ 분자 쌍극자 (합)</text>
      ${(m.lone || []).length ? '<text x="260" y="325" font-size="11" fill="#7C3AED" font-weight="700">● 비공유 전자쌍</text>' : ''}
    `);

    const maxD = Math.max(...m.bonds.map((b) => Math.abs(b.mag)));
    return {
      cond: `전기 음성도 차이 최대 ${maxD.toFixed(1)}`,
      svg,
      metrics: [
        { label: '결합의 극성', value: maxD < 0.05 ? '무극성 결합' : '극성 공유 결합', color: 'teal', small: true },
        { label: '분자 구조', value: m.shape, color: 'indigo', small: true },
        { label: '쌍극자 합 크기 (상대)', value: netMag.toFixed(2), color: 'rose' },
        { label: '분자의 극성', value: polar ? '극성 분자' : '무극성 분자', small: true },
      ],
    };
  },
};
