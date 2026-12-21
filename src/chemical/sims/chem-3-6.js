import { choice, slider, toggle, note, stageSvg } from '../../lab-kit/ui.js';

// 화학 Ⅲ-6. 전자쌍 반발 이론(VSEPR)과 분자 구조
const SHAPES = {
  '2-0': { ex: 'BeCl₂ · CO₂', center: 'Be', outer: 'Cl', shape: '직선형', angle: '180°', polar: '무극성', domains: 'linear' },
  '3-0': { ex: 'BF₃', center: 'B', outer: 'F', shape: '평면 삼각형', angle: '120°', polar: '무극성', domains: 'trigonal' },
  '4-0': { ex: 'CH₄', center: 'C', outer: 'H', shape: '정사면체', angle: '109.5°', polar: '무극성', domains: 'tetra' },
  '3-1': { ex: 'NH₃', center: 'N', outer: 'H', shape: '삼각뿔형', angle: '107°', polar: '극성', domains: 'tetra' },
  '2-2': { ex: 'H₂O', center: 'O', outer: 'H', shape: '굽은형', angle: '104.5°', polar: '극성', domains: 'tetra' },
};

const DIRS = {
  linear: [[0, 1, 0], [0, -1, 0]],
  trigonal: [[0, 1, 0], [0.866, -0.5, 0], [-0.866, -0.5, 0]],
  tetra: [[0, 1, 0], [0.943, -0.333, 0], [-0.471, -0.333, 0.816], [-0.471, -0.333, -0.816]],
};

function rotate([x, y, z], yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
}

export default {
  id: 'chem-3-6',
  defaults: { combo: '4-0', spin: true, yaw: 30, showLone: true },
  meta: {
    tags: ['3D 회전 뷰어', '비공유 전자쌍 반발', '결합각 비교'],
    subtitle: '중심 원자 주위 전자쌍이 서로 가장 멀리 떨어지려는 배치를 3D로 확인',
    presets: [
      { label: 'CH₄ → NH₃ → H₂O 결합각 줄어듦', values: { combo: '3-1', showLone: true } },
      { label: 'BF₃ 평면 삼각형', values: { combo: '3-0' } },
      { label: 'CO₂ 직선형', values: { combo: '2-0' } },
    ],
    summary: [
      '중심 원자를 둘러싼 전자쌍들은 서로 반발하여 가능한 한 멀리 떨어지도록 배치됩니다. 전자쌍이 2개면 직선형(180°), 3개면 평면 삼각형(120°), 4개면 사면체(109.5°) 방향을 향합니다.',
      '비공유 전자쌍은 공유 전자쌍보다 공간을 더 많이 차지해 반발력이 큽니다. 그래서 전자쌍 4개 중 비공유 전자쌍이 늘수록 결합각이 109.5° → 107°(NH₃) → 104.5°(H₂O)로 작아집니다.',
      '분자 모양은 원자의 배치만 보고 정합니다. 전자쌍 배치가 같은 사면체라도 NH₃는 삼각뿔형, H₂O는 굽은형입니다.',
    ],
    quizzes: [
      {
        q: 'NH₃의 결합각이 CH₄(109.5°)보다 작은 107°인 이유는?',
        options: ['N의 원자 반지름이 작아서', '비공유 전자쌍의 반발력이 공유 전자쌍보다 커서', '결합이 이중 결합이라서'],
        answer: 1,
        exp: '비공유 전자쌍이 공유 전자쌍들을 더 세게 밀어내 H–N–H 각이 좁아집니다.',
      },
      {
        q: '중심 원자에 공유 전자쌍 2개, 비공유 전자쌍 2개가 있는 분자의 모양은?',
        options: ['직선형', '굽은형', '평면 삼각형'],
        answer: 1,
        exp: '전자쌍 4개는 사면체 방향으로 놓이지만 원자는 2개뿐이므로 H₂O처럼 굽은형입니다.',
      },
      {
        q: 'BF₃와 NH₃는 모두 중심 원자에 원자 3개가 붙어 있습니다. 두 분자의 모양이 다른 까닭은?',
        options: ['NH₃의 중심 원자에만 비공유 전자쌍이 있어서', 'F가 H보다 무거워서', 'BF₃가 이온 결합 물질이라서'],
        answer: 0,
        exp: 'B는 비공유 전자쌍이 없어 전자쌍 3개가 평면 삼각형을, N은 비공유 전자쌍 1개를 포함한 4개가 사면체를 이루어 삼각뿔형이 됩니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="60" cy="36" r="9" fill="#0F766E" fill-opacity="0.25" stroke="#0F766E" stroke-width="1.5"/><path d="M60 27V10M60 36l22 14M60 36L38 50M60 36l6 22" stroke="#334155" stroke-width="1.6"/><circle cx="60" cy="9" r="5" fill="#E2E8F0" stroke="#64748B"/><circle cx="84" cy="51" r="5" fill="#E2E8F0" stroke="#64748B"/><circle cx="36" cy="51" r="5" fill="#E2E8F0" stroke="#64748B"/><circle cx="67" cy="60" r="5" fill="#E2E8F0" stroke="#64748B"/></svg>`,
  },
  animated: true,

  controls(p) {
    const [b, l] = p.combo.split('-').map(Number);
    return `
      ${choice(this.id, 'combo', '1. 중심 원자의 전자쌍 (공유 + 비공유)', [
        { value: '2-0', label: '2 + 0' }, { value: '3-0', label: '3 + 0' }, { value: '4-0', label: '4 + 0' },
        { value: '3-1', label: '3 + 1' }, { value: '2-2', label: '2 + 2' },
      ], p.combo, 3)}
      <div class="grid grid-cols-2 gap-1.5">
        ${toggle(this.id, 'spin', '자동 회전', p.spin)}
        ${toggle(this.id, 'showLone', '비공유 전자쌍 표시', p.showLone)}
      </div>
      ${p.spin ? '' : slider(this.id, 'yaw', '보는 방향 (회전각)', { min: 0, max: 355, step: 5, value: p.yaw, unit: '°' })}
      ${note(`전자쌍 총 ${b + l}개 → 전자쌍 배치는 <strong>${b + l === 2 ? '직선' : b + l === 3 ? '평면 삼각형' : '사면체'}</strong> 방향. 그중 원자가 붙은 방향만 보면 분자 모양이 됩니다.`, 'teal')}
    `;
  },

  render(p, t = 0) {
    const s = SHAPES[p.combo];
    const [nb, nl] = p.combo.split('-').map(Number);
    const dirs = DIRS[s.domains];
    // 비공유 전자쌍은 사면체의 위쪽 방향부터 차지 (NH₃: 1개, H₂O: 2개)
    const items = dirs.map((d, i) => ({ d, lone: s.domains === 'tetra' && i < nl }));
    // 비공유 전자쌍 반발: 결합 방향을 전자쌍 반대쪽으로 조금 모아 결합각을 줄여 보여 줌
    const squeeze = nl === 1 ? 0.06 : nl === 2 ? 0.1 : 0;
    const yaw = ((p.spin ? t * 40 + p.yaw : p.yaw) * Math.PI) / 180;
    const pitch = 0.3;
    const cx = 250, cy = 180, R = 120;
    const objs = items.map((it) => {
      let v = it.d;
      if (!it.lone && squeeze) v = [v[0] * (1 - squeeze), v[1] - squeeze, v[2] * (1 - squeeze)];
      const r = rotate(v, yaw, pitch);
      return { ...it, r, x: cx + r[0] * R, y: cy - r[1] * R, z: r[2] };
    });
    objs.sort((a, b) => a.z - b.z);
    let body = '';
    const drawCenter = () => `<circle cx="${cx}" cy="${cy}" r="30" fill="#CCFBF1" stroke="#0F766E" stroke-width="2"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#0F172A">${s.center}</text>`;
    let centerDrawn = false;
    objs.forEach((o) => {
      if (!centerDrawn && o.z > 0) { body += drawCenter(); centerDrawn = true; }
      const depth = 0.75 + o.z * 0.25;
      if (o.lone) {
        if (!p.showLone) return;
        const lx = cx + (o.x - cx) * 0.6, ly = cy + (o.y - cy) * 0.6;
        const ang = (Math.atan2(o.y - cy, o.x - cx) * 180) / Math.PI;
        body += `<ellipse cx="${lx}" cy="${ly}" rx="${44 * depth}" ry="${26 * depth}" transform="rotate(${ang} ${lx} ${ly})" fill="#A78BFA" fill-opacity="0.28" stroke="#7C3AED" stroke-opacity="0.6"/>
          <circle cx="${lx - 5}" cy="${ly}" r="3" fill="#7C3AED"/><circle cx="${lx + 5}" cy="${ly}" r="3" fill="#7C3AED"/>`;
      } else {
        body += `<line x1="${cx}" y1="${cy}" x2="${o.x}" y2="${o.y}" stroke="#334155" stroke-width="${5 * depth}" stroke-linecap="round"/>
          <circle cx="${o.x}" cy="${o.y}" r="${20 * depth}" fill="${s.outer === 'H' ? '#F1F5F9' : '#FEF3C7'}" stroke="#64748B" stroke-width="1.6"/>
          <text x="${o.x}" y="${o.y + 5}" text-anchor="middle" font-size="${14 * depth}" font-weight="800" fill="#0F172A">${s.outer}</text>`;
      }
    });
    if (!centerDrawn) body += drawCenter();
    // 앞쪽 원자가 가운데를 가려도 중심 원자 기호는 보이게 맨 위에 한 번 더 씁니다.
    body += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#0F766E" stroke="#fff" stroke-width="3" paint-order="stroke">${s.center}</text>`;

    // 결합각 비교 막대
    const bars = [['CH₄', 109.5, '4-0'], ['NH₃', 107, '3-1'], ['H₂O', 104.5, '2-2']];
    const barSvg = bars.map(([n, a, k], i) => {
      const w = (a - 100) * 14;
      const on = k === p.combo;
      return `<text x="430" y="${232 + i * 30}" font-size="12" font-weight="700" fill="currentColor">${n}</text>
        <rect x="476" y="${220 + i * 30}" width="${w}" height="16" rx="4" fill="${on ? '#0F766E' : '#94A3B8'}" fill-opacity="${on ? 0.9 : 0.4}"/>
        <text x="${482 + w}" y="${233 + i * 30}" font-size="11" font-family="JetBrains Mono" fill="currentColor">${a}°</text>`;
    }).join('');

    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${s.ex} · 전자쌍 ${nb + nl}개 (공유 ${nb} + 비공유 ${nl})</text>
      ${body}
      <rect x="415" y="40" width="210" height="140" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="430" y="66" font-size="12" fill="currentColor" fill-opacity="0.7">분자 모양</text>
      <text x="430" y="92" font-size="20" font-weight="800" fill="#0F766E">${s.shape}</text>
      <text x="430" y="122" font-size="12" fill="currentColor" fill-opacity="0.7">결합각</text>
      <text x="430" y="150" font-size="22" font-weight="800" font-family="JetBrains Mono" fill="#4338CA">${s.angle}</text>
      <text x="430" y="206" font-size="11" font-weight="700" fill="currentColor" fill-opacity="0.7">전자쌍 4개일 때 결합각 비교</text>
      ${barSvg}
    `);

    return {
      cond: `전자쌍 배치: ${nb + nl === 2 ? '직선' : nb + nl === 3 ? '평면 삼각형' : '사면체'}`,
      svg,
      metrics: [
        { label: '전자쌍 수 (공유 / 비공유)', value: `${nb} / ${nl}`, color: 'teal' },
        { label: '분자 모양', value: s.shape, color: 'indigo', small: true },
        { label: '결합각', value: s.angle, color: 'rose' },
        { label: '분자의 극성', value: s.polar, small: true },
      ],
    };
  },
};
