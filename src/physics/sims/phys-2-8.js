import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 물리 Ⅱ-3. 전류가 만드는 자기장 (직선 도선 · 원형 도선 · 솔레노이드)
const K = 2e-7; // μ₀ / 2π
const TYPES = { wire: '직선 도선', loop: '원형 도선', sol: '솔레노이드' };

function field(p) {
  const I = Math.abs(p.I);
  if (p.type === 'wire') return K * I / (p.r / 100);
  if (p.type === 'loop') return Math.PI * K * I / (p.r / 100); // 중심: μ₀I / 2r
  return 4 * Math.PI * 1e-7 * p.n * I; // n: 1 m당 감은 수
}

function arrowHead(x, y, ang, col) {
  return `<path d="M${x} ${y}l-9 -5v10z" transform="rotate(${ang} ${x} ${y})" fill="${col}"/>`;
}

export default {
  id: 'phys-2-8',
  defaults: { type: 'wire', I: 5, r: 4, n: 1000 },
  meta: {
    tags: ['오른손 법칙', '자기장 세기', '나침반'],
    subtitle: '전류의 세기·방향과 도선 모양에 따라 만들어지는 자기장의 방향과 세기',
    presets: [
      { label: '직선 도선 · 거리 2배', values: { type: 'wire', I: 5, r: 8 } },
      { label: '원형 도선 중심', values: { type: 'loop', I: 5, r: 4 } },
      { label: '솔레노이드 (전자석)', values: { type: 'sol', I: 2, n: 2000 } },
    ],
    summary: [
      '전류가 흐르는 직선 도선 둘레에는 동심원 모양의 자기장이 생기고, 엄지를 전류 방향으로 할 때 네 손가락이 감기는 방향이 자기장 방향입니다(오른손 법칙).',
      '직선 도선의 자기장 세기는 전류에 비례하고 거리에 반비례합니다(B = 2×10⁻⁷ I / r). 원형 도선 중심에서는 B = 2π×10⁻⁷ I / r 입니다.',
      '솔레노이드 내부에는 세기가 균일한 자기장이 생기며 B = 4π×10⁻⁷ n I (n: 단위 길이당 감은 수)로, 막대자석처럼 N극과 S극이 생깁니다.',
    ],
    quizzes: [
      {
        q: '직선 도선에서 거리를 2배로 하면 자기장 세기는?',
        options: ['2배', '1/2배', '1/4배'],
        answer: 1,
        exp: '직선 도선의 자기장은 거리에 반비례하므로 1/2배가 됩니다.',
      },
      {
        q: '종이면에서 나오는 방향으로 전류가 흐르는 직선 도선 주위의 자기장 방향은 (위에서 볼 때)?',
        options: ['시계 방향', '시계 반대 방향', '도선과 나란한 방향'],
        answer: 1,
        exp: '엄지를 종이면에서 나오는 방향으로 하면 네 손가락은 시계 반대 방향으로 감깁니다.',
      },
      {
        q: '솔레노이드 내부 자기장을 세게 만드는 방법이 아닌 것은?',
        options: ['전류를 세게 한다', '단위 길이당 감은 수를 늘린다', '솔레노이드의 지름을 크게 한다'],
        answer: 2,
        exp: '솔레노이드 내부 자기장 B = 4π×10⁻⁷ n I는 지름과 관계없이 n과 I에 비례합니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="60" cy="35" r="5" fill="#BE185D"/><circle cx="60" cy="35" r="2" fill="#fff"/><circle cx="60" cy="35" r="14" stroke="#3730A3" stroke-width="1.6"/><circle cx="60" cy="35" r="24" stroke="#3730A3" stroke-width="1.2" stroke-opacity="0.6"/><path d="M74 33l-3 4 5 1z" fill="#3730A3"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'type', '도선 모양', Object.entries(TYPES).map(([value, label]) => ({ value, label })), p.type, 3)}
      ${slider(this.id, 'I', '전류 (+ 위쪽·나오는 방향)', { min: -10, max: 10, step: 1, value: p.I, unit: 'A' })}
      ${p.type === 'sol'
        ? slider(this.id, 'n', '1 m당 감은 수 n', { min: 200, max: 3000, step: 100, value: p.n, unit: '회/m' })
        : slider(this.id, 'r', p.type === 'wire' ? '도선에서 나침반까지 거리' : '원형 도선 반지름', { min: 1, max: 10, step: 1, value: p.r, unit: 'cm' })}
      ${note('지구 자기장(약 50 μT)은 무시합니다. 화살표는 자기장 방향입니다.', 'slate')}
    `;
  },

  render(p) {
    const B = field(p);
    const dir = Math.sign(p.I) || 1;
    const off = p.I === 0;
    const col = '#3730A3';
    let body = '';
    let dirText = '';
    if (p.type === 'wire') {
      const cx = 200, cy = 175;
      const rings = [40, 80, 120].map((r, i) => {
        const a = (i * 50 + 30) * Math.PI / 180;
        const x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
        const tang = (dir > 0 ? -90 : 90) - (i * 50 + 30);
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-opacity="${off ? 0.1 : 0.55 - i * 0.12}" stroke-width="1.6"/>${off ? '' : arrowHead(x, y, tang, col)}`;
      }).join('');
      const rp = 16 + p.r * 11;
      const needle = dir > 0 ? -90 : 90; // 나침반은 도선의 오른쪽(동쪽)에 놓음 → 자기장은 위(+) 또는 아래
      body = `
        <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">위에서 내려다본 직선 도선 · 전류가 종이면에서 ${off ? '없음' : dir > 0 ? '나오는 방향 ⊙' : '들어가는 방향 ⊗'}</text>
        ${rings}
        <circle cx="${cx}" cy="${cy}" r="12" fill="#BE185D"/>
        ${off ? '' : dir > 0 ? `<circle cx="${cx}" cy="${cy}" r="4" fill="#fff"/>` : `<path d="M${cx - 6} ${cy - 6}l12 12M${cx + 6} ${cy - 6}l-12 12" stroke="#fff" stroke-width="2.4"/>`}
        <g transform="translate(${cx + rp} ${cy})">
          <circle r="16" fill="#F8FAFC" stroke="#64748B"/>
          <g transform="rotate(${off ? -90 : needle})"><path d="M0 -3L13 0 0 3z" fill="#DC2626"/><path d="M0 -3L-13 0 0 3z" fill="#64748B"/></g>
        </g>
        <text x="${cx + rp}" y="${cy + 34}" text-anchor="middle" font-size="10" fill="currentColor">나침반 (${p.r} cm)</text>`;
      dirText = off ? '없음' : dir > 0 ? '시계 반대 방향' : '시계 방향';
    } else if (p.type === 'loop') {
      const cx = 200, cy = 175, rr = 30 + p.r * 9;
      const lines = [0.3, 0.6, 0.9].map((f) => `<path d="M${cx - rr * f} ${cy + 120}C${cx - rr * f} ${cy + 20} ${cx - rr * f * 0.4} ${cy - 20} ${cx - rr * f * 0.4} ${cy - 120}" stroke="${col}" stroke-opacity="0.4" fill="none"/><path d="M${cx + rr * f} ${cy + 120}C${cx + rr * f} ${cy + 20} ${cx + rr * f * 0.4} ${cy - 20} ${cx + rr * f * 0.4} ${cy - 120}" stroke="${col}" stroke-opacity="0.4" fill="none"/>`).join('');
      body = `
        <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">비스듬히 본 원형 도선 · 중심의 자기장 ${off ? '없음' : dir > 0 ? '위쪽 ↑' : '아래쪽 ↓'}</text>
        ${off ? '' : lines}
        <ellipse cx="${cx}" cy="${cy}" rx="${rr}" ry="${rr * 0.32}" fill="none" stroke="#BE185D" stroke-width="4"/>
        ${off ? '' : arrowHead(cx + 4, cy + rr * 0.32, dir > 0 ? 0 : 180, '#BE185D')}
        ${off ? '' : `<line x1="${cx}" y1="${cy + 60}" x2="${cx}" y2="${cy - 60}" stroke="${col}" stroke-width="3"/>${arrowHead(cx, dir > 0 ? cy - 66 : cy + 66, dir > 0 ? -90 : 90, col)}`}
        <text x="${cx + rr + 10}" y="${cy + 4}" font-size="11" fill="currentColor">반지름 ${p.r} cm</text>`;
      dirText = off ? '없음' : dir > 0 ? '중심에서 위쪽' : '중심에서 아래쪽';
    } else {
      const x0 = 90, x1 = 330, cy = 175, h = 50;
      const turns = Math.round(6 + p.n / 250);
      const coils = Array.from({ length: turns }, (_, i) => {
        const x = x0 + (i + 0.5) * (x1 - x0) / turns;
        return `<ellipse cx="${x}" cy="${cy}" rx="5" ry="${h}" fill="none" stroke="#BE185D" stroke-width="2.2"/>`;
      }).join('');
      const rightN = dir > 0;
      const inner = [-24, 0, 24].map((dy) => `<line x1="${x0 - 30}" y1="${cy + dy}" x2="${x1 + 30}" y2="${cy + dy}" stroke="${col}" stroke-opacity="0.6" stroke-width="1.6"/>${arrowHead(rightN ? x1 + 36 : x0 - 36, cy + dy, rightN ? 0 : 180, col)}`).join('');
      body = `
        <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">솔레노이드 · 안쪽 자기장이 ${off ? '없음' : rightN ? '오른쪽 →' : '← 왼쪽'}</text>
        ${off ? '' : inner}
        ${coils}
        ${off ? '' : `<text x="${x1 + 50}" y="${cy + 6}" font-size="20" font-weight="800" fill="${rightN ? '#DC2626' : '#2563EB'}">${rightN ? 'N' : 'S'}</text><text x="${x0 - 66}" y="${cy + 6}" font-size="20" font-weight="800" fill="${rightN ? '#2563EB' : '#DC2626'}">${rightN ? 'S' : 'N'}</text>`}
        <text x="${(x0 + x1) / 2}" y="${cy + h + 30}" text-anchor="middle" font-size="11" fill="currentColor">1 m당 ${p.n}회 감음</text>`;
      dirText = off ? '없음' : rightN ? '오른쪽 (오른쪽 끝이 N극)' : '왼쪽 (왼쪽 끝이 N극)';
    }
    const uT = B * 1e6;
    const svg = stageSvg(`
      ${body}
      <rect x="440" y="70" width="180" height="120" rx="12" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.2"/>
      <text x="454" y="94" font-size="11" fill="currentColor" fill-opacity="0.75">자기장 세기 B</text>
      <text x="454" y="122" font-size="20" font-weight="800" font-family="JetBrains Mono" fill="${col}">${uT >= 1000 ? (uT / 1000).toFixed(2) + ' mT' : uT.toFixed(1) + ' μT'}</text>
      <text x="454" y="148" font-size="11" fill="currentColor" fill-opacity="0.75">지구 자기장의</text>
      <text x="454" y="170" font-size="15" font-weight="800" font-family="JetBrains Mono" fill="#BE185D">${(uT / 50).toFixed(1)} 배</text>
    `);
    return {
      cond: `${TYPES[p.type]} · I = ${p.I} A`,
      svg,
      metrics: [
        { label: '자기장 세기', value: uT >= 1000 ? `${(uT / 1000).toFixed(2)} mT` : `${uT.toFixed(1)} μT`, color: 'indigo' },
        { label: '자기장 방향', value: dirText, color: 'rose', small: true },
        { label: '전류 2배일 때', value: uT * 2 >= 1000 ? `${(uT / 500).toFixed(2)} mT` : `${(uT * 2).toFixed(1)} μT`, color: 'teal' },
        { label: '비례 관계', value: p.type === 'sol' ? 'B ∝ n I' : 'B ∝ I / r', color: 'dark' },
      ],
    };
  },
};
