import { choice, slider, note, stageSvg, polyline, seeded } from '../../lab-kit/ui.js';

// 전자기 Ⅲ-1. 이중 슬릿 간섭: 빛과 전자
function waveColor(nm) {
  if (nm < 450) return '#6D28D9';
  if (nm < 495) return '#2563EB';
  if (nm < 570) return '#16A34A';
  if (nm < 590) return '#CA8A04';
  if (nm < 620) return '#EA580C';
  return '#DC2626';
}

function calc(p) {
  if (p.mode === 'light') {
    const lam = p.nm * 1e-9, d = p.dmm * 1e-3;
    return { lam, d, dx: (p.L * lam) / d };
  }
  // 전자: 가속 전압 V → 드브로이 파장 λ = h / √(2meV) ≈ 1.226 / √V nm
  const lam = (1.226 / Math.sqrt(p.kV * 1000)) * 1e-9, d = p.dnm * 1e-9;
  return { lam, d, dx: (p.L * lam) / d };
}

export default {
  id: 'em-3-3',
  defaults: { mode: 'light', nm: 550, dmm: 0.25, L: 2, kV: 1, dnm: 20, count: 300 },
  animated: true,
  meta: {
    tags: ['Δx = Lλ/d', '물질파', '파동-입자 이중성'],
    subtitle: '두 슬릿을 지난 빛과 전자가 스크린에 만드는 간섭무늬',
    presets: [
      { label: '빨간빛 → 무늬 넓게', values: { mode: 'light', nm: 680, dmm: 0.25, L: 2 } },
      { label: '슬릿 간격 2배 → 무늬 절반', values: { mode: 'light', nm: 550, dmm: 0.5, L: 2 } },
      { label: '전자도 간섭무늬를 만든다', values: { mode: 'electron', kV: 1, dnm: 20, L: 2, count: 600 } },
    ],
    summary: [
      '영의 이중 슬릿 실험: 두 슬릿을 지난 빛이 간섭해 밝고 어두운 무늬가 번갈아 생기며, 이웃한 밝은 무늬 간격은 Δx = Lλ / d 입니다.',
      '파장이 길수록, 스크린까지 거리가 멀수록, 슬릿 간격이 좁을수록 무늬 간격이 넓어집니다.',
      '전자 같은 입자도 드브로이 파장 λ = h / p (가속 전압 V일 때 λ ≈ 1.226/√V nm)을 가지므로 한 개씩 쏘아도 쌓이면 간섭무늬가 나타납니다. 이것이 물질의 파동성입니다.',
    ],
    quizzes: [
      {
        q: '이중 슬릿 실험에서 초록빛 대신 빨간빛을 쓰면 무늬 간격은?',
        options: ['넓어진다', '좁아진다', '변하지 않는다'],
        answer: 0,
        exp: '빨간빛의 파장이 더 길어서 Δx = Lλ/d가 커집니다.',
      },
      {
        q: '전자의 가속 전압을 4배로 높이면 드브로이 파장은?',
        options: ['2배', '1/2배', '1/4배'],
        answer: 1,
        exp: 'λ ∝ 1/√V이므로 전압이 4배면 파장은 1/2배가 되고 무늬 간격도 절반이 됩니다.',
      },
      {
        q: '전자를 한 개씩 쏘아도 시간이 지나면 간섭무늬가 생기는 것이 보여 주는 것은?',
        options: ['전자의 입자성만', '전자의 파동성', '전자가 빛이라는 것'],
        answer: 1,
        exp: '하나씩 점으로 도착하지만(입자성) 쌓인 분포는 간섭무늬(파동성)로, 물질파의 증거입니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M40 6V30M40 36V40M40 46V64" stroke="#334155" stroke-width="3"/><path d="M8 36H40" stroke="#16A34A" stroke-width="2"/><rect x="100" y="6" width="10" height="58" fill="#0F172A"/><g fill="#16A34A"><rect x="100" y="32" width="10" height="6"/><rect x="100" y="20" width="10" height="5"/><rect x="100" y="45" width="10" height="5"/><rect x="100" y="10" width="10" height="3"/><rect x="100" y="57" width="10" height="3"/></g></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'mode', '무엇을 쏠까요', [{ value: 'light', label: '빛 (레이저)' }, { value: 'electron', label: '전자 (한 개씩)' }], p.mode, 2)}
      ${p.mode === 'light'
        ? `${slider(this.id, 'nm', '빛의 파장', { min: 400, max: 700, step: 10, value: p.nm, unit: 'nm' })}
           ${slider(this.id, 'dmm', '슬릿 간격 d', { min: 0.1, max: 1, step: 0.05, value: p.dmm, unit: 'mm', fmt: (v) => v.toFixed(2) })}`
        : `${slider(this.id, 'kV', '가속 전압', { min: 0.25, max: 4, step: 0.25, value: p.kV, unit: 'kV', fmt: (v) => v.toFixed(2) })}
           ${slider(this.id, 'dnm', '슬릿 간격 d', { min: 10, max: 60, step: 5, value: p.dnm, unit: 'nm' })}
           ${slider(this.id, 'count', '도착한 전자 수', { min: 20, max: 1500, step: 20, value: p.count, unit: '개' })}`}
      ${slider(this.id, 'L', '슬릿-스크린 거리 L', { min: 0.5, max: 4, step: 0.5, value: p.L, unit: 'm', fmt: (v) => v.toFixed(1) })}
      ${note('스크린 세로 길이는 ±10 mm입니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const c = calc(p);
    const sx = 400, sy = 30, sh = 280, half = 10e-3; // 스크린 ±10 mm
    const Ypx = (y) => sy + sh / 2 - (y / half) * (sh / 2);
    // 세기: cos²(π d y / λL) × 단일 슬릿 포락선 (슬릿 폭 = d/4 가정)
    const I = (y) => {
      const ph = (Math.PI * c.d * y) / (c.lam * p.L);
      const b = ((Math.PI * (c.d / 4) * y) / (c.lam * p.L)) || 1e-9;
      const env = Math.pow(Math.sin(b) / b, 2);
      return Math.pow(Math.cos(ph), 2) * env;
    };
    const col = p.mode === 'light' ? waveColor(p.nm) : '#0284C7';
    let screen = '';
    const curve = [];
    for (let i = 0; i <= 280; i++) {
      const y = half - (i / 280) * 2 * half;
      const v = I(y);
      if (p.mode === 'light') screen += `<rect x="${sx}" y="${sy + i}" width="28" height="1.2" fill="${col}" fill-opacity="${v.toFixed(3)}"/>`;
      curve.push([sx + 44 + v * 120, sy + i]);
    }
    if (p.mode === 'electron') {
      // 세기 분포에 따라 전자 도착점 뽑기 (거부 샘플링, 시드 고정)
      const shown = Math.min(p.count, Math.floor(40 + t * 120));
      let k = 0, n = 0;
      while (n < shown && k < 20000) {
        const y = (seeded(k * 2 + 1) * 2 - 1) * half;
        if (seeded(k * 2 + 2) < I(y)) { screen += `<circle cx="${sx + 3 + seeded(k + 7) * 22}" cy="${Ypx(y)}" r="1.4" fill="${col}"/>`; n++; }
        k++;
      }
    }
    // 빛줄기 / 슬릿
    const slitX = 160;
    const beam = p.mode === 'light'
      ? `<rect x="30" y="160" width="${slitX - 30}" height="10" fill="${col}" fill-opacity="0.5"/>
         ${[0, 1, 2, 3].map((i) => `<circle cx="${slitX}" cy="165" r="${(i + ((t * 0.8) % 1)) * 60}" fill="none" stroke="${col}" stroke-opacity="${0.35 - i * 0.07}" clip-path="url(#right33)"/>`).join('')}`
      : `<circle cx="${30 + ((t * 160) % (slitX - 30))}" cy="165" r="3" fill="${col}"/>`;

    const svg = stageSvg(`
      <defs><clipPath id="right33"><rect x="${slitX}" y="20" width="${sx - slitX}" height="300"/></clipPath></defs>
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${p.mode === 'light' ? `레이저 ${p.nm} nm` : `전자 ${p.kV} kV · λ = ${(c.lam * 1e12).toFixed(1)} pm`}</text>
      ${beam}
      <path d="M${slitX} 40V${165 - 14}M${slitX} ${165 - 6}V${165 + 6}M${slitX} ${165 + 14}V300" stroke="#334155" stroke-width="5"/>
      <text x="${slitX}" y="320" text-anchor="middle" font-size="10" fill="currentColor">이중 슬릿</text>
      <line x1="${slitX}" y1="310" x2="${sx}" y2="310" stroke="currentColor" stroke-opacity="0.35"/>
      <text x="${(slitX + sx) / 2}" y="304" text-anchor="middle" font-size="10" fill="currentColor">L = ${p.L} m</text>
      <rect x="${sx}" y="${sy}" width="28" height="${sh}" fill="#0F172A"/>
      ${screen}
      ${polyline(curve, col, 1.6)}
      <text x="${sx + 44}" y="${sy - 6}" font-size="10" fill="currentColor" fill-opacity="0.7">밝기 분포</text>
      <line x1="${sx + 36}" y1="${Ypx(0)}" x2="${sx + 36}" y2="${Ypx(-c.dx)}" stroke="#F59E0B" stroke-width="2"/>
      <text x="${sx + 34}" y="${Ypx(-c.dx / 2) + 4}" text-anchor="end" font-size="10" font-weight="700" fill="#F59E0B">Δx</text>
    `);
    return {
      cond: p.mode === 'light' ? `λ = ${p.nm} nm · d = ${p.dmm} mm · L = ${p.L} m` : `전자 ${p.kV} kV · d = ${p.dnm} nm · L = ${p.L} m`,
      svg,
      metrics: [
        { label: '파장 λ', value: p.mode === 'light' ? `${p.nm} nm` : `${(c.lam * 1e12).toFixed(1)} pm`, color: 'indigo' },
        { label: '무늬 간격 Δx', value: `${(c.dx * 1000).toFixed(2)} mm`, color: 'rose' },
        { label: '슬릿 간격 d', value: p.mode === 'light' ? `${p.dmm} mm` : `${p.dnm} nm`, color: 'teal' },
        { label: '보이는 밝은 무늬 수', value: `약 ${2 * Math.floor(half / c.dx) + 1}개`, color: 'dark' },
      ],
    };
  },
};
