import { slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물·에 Ⅱ-7. 엔트로피(ΔS)와 깁스 자유 에너지(ΔG = ΔH − TΔS)
function kind(dh, ds) {
  if (dh < 0 && ds > 0) return { text: '모든 온도에서 자발적', tone: 'teal' };
  if (dh > 0 && ds < 0) return { text: '모든 온도에서 비자발적', tone: 'rose' };
  if (dh < 0 && ds < 0) return { text: '낮은 온도에서만 자발적', tone: 'indigo' };
  if (dh > 0 && ds > 0) return { text: '높은 온도에서만 자발적', tone: 'amber' };
  return { text: '경계', tone: 'dark' };
}

export default {
  id: 'mat-2-7',
  defaults: { dh: 6.0, ds: 22, temp: 298 },
  meta: {
    tags: ['ΔH·ΔS 부호 4가지', '전환 온도 T = ΔH/ΔS', '자발성 신호등'],
    subtitle: 'ΔH와 ΔS 부호 조합과 온도에 따라 반응의 자발성이 바뀌는 구간 찾기',
    presets: [
      { label: '얼음 녹기 (ΔH>0, ΔS>0)', values: { dh: 6.0, ds: 22, temp: 298 } },
      { label: '물 얼기 (ΔH<0, ΔS<0)', values: { dh: -6.0, ds: -22, temp: 260 } },
      { label: '연소 (ΔH<0, ΔS>0)', values: { dh: -150, ds: 120, temp: 298 } },
      { label: '불가능 (ΔH>0, ΔS<0)', values: { dh: 80, ds: -100, temp: 298 } },
    ],
    summary: [
      '엔트로피(S)는 무질서도, 곧 에너지와 입자가 퍼져 있는 정도입니다. 고체 → 액체 → 기체로 갈수록, 기체 분자 수가 늘어날수록 엔트로피가 커집니다(ΔS > 0).',
      '일정한 온도와 압력에서 반응의 자발성은 깁스 자유 에너지 변화 ΔG = ΔH − TΔS로 판단하며, ΔG < 0이면 자발적, ΔG > 0이면 비자발적, ΔG = 0이면 평형입니다.',
      'ΔH와 ΔS의 부호가 같으면 온도에 따라 자발성이 바뀌며, 그 경계인 전환 온도는 T = ΔH / ΔS입니다. 얼음은 273 K보다 높을 때 저절로 녹습니다.',
    ],
    quizzes: [
      {
        q: 'ΔH < 0, ΔS > 0인 반응의 자발성은?',
        options: ['모든 온도에서 자발적', '낮은 온도에서만 자발적', '모든 온도에서 비자발적'],
        answer: 0,
        exp: 'ΔH는 음수, −TΔS도 음수라 ΔG는 온도와 관계없이 항상 음수입니다.',
      },
      {
        q: '얼음이 녹는 과정(ΔH = +6.0 kJ/mol, ΔS = +22 J/mol·K)의 전환 온도는?',
        options: ['약 27 K', '약 273 K', '약 3.7 K'],
        answer: 1,
        exp: 'T = ΔH/ΔS = 6000 J ÷ 22 J/K ≈ 273 K (0 ℃)입니다. 단위를 J로 맞춰야 합니다.',
      },
      {
        q: '2H₂(g) + O₂(g) → 2H₂O(l)의 엔트로피 변화 부호는?',
        options: ['ΔS > 0', 'ΔS < 0', 'ΔS = 0'],
        answer: 1,
        exp: '기체 3몰이 액체 2몰로 바뀌어 퍼져 있던 입자들이 모이므로 엔트로피가 감소합니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M14 36H110M20 8v56" stroke="#64748B"/><path d="M20 20L106 54" stroke="#4338CA" stroke-width="2"/><circle cx="61" cy="36" r="3" fill="#BE185D"/><circle cx="96" cy="14" r="5" fill="#10B981"/><circle cx="96" cy="26" r="5" fill="#EF4444" fill-opacity="0.3"/></svg>`,
  },

  controls(p) {
    const k = kind(p.dh, p.ds);
    return `
      ${slider(this.id, 'dh', '1. ΔH (반응 엔탈피)', { min: -200, max: 200, step: 2, value: p.dh, unit: 'kJ/mol' })}
      ${slider(this.id, 'ds', '2. ΔS (엔트로피 변화)', { min: -300, max: 300, step: 2, value: p.ds, unit: 'J/mol·K' })}
      ${slider(this.id, 'temp', '3. 온도', { min: 100, max: 1500, step: 1, value: p.temp, unit: 'K' })}
      ${note(`ΔH ${p.dh >= 0 ? '+' : '−'}, ΔS ${p.ds >= 0 ? '+' : '−'} → <strong>${k.text}</strong>`, k.tone === 'rose' ? 'rose' : k.tone === 'teal' ? 'teal' : 'amber')}
    `;
  },

  render(p) {
    const dG = (T) => p.dh - (T * p.ds) / 1000; // kJ/mol
    const g = dG(p.temp);
    const spont = g < -0.05 ? '자발적' : g > 0.05 ? '비자발적' : '평형';
    const tCross = p.ds !== 0 ? (p.dh * 1000) / p.ds : null;
    const crossOk = tCross && tCross > 0 && tCross <= 1500;
    const gx = 60, gy = 40, gw = 380, gh = 250, tMax = 1500;
    const vals = [0, 1500].map(dG);
    const lim = Math.max(50, ...vals.map(Math.abs), Math.abs(p.dh)) * 1.1;
    const X = (T) => gx + (T / tMax) * gw;
    const Y = (v) => gy + gh / 2 - (v / lim) * (gh / 2);
    const line = [[X(0), Y(dG(0))], [X(tMax), Y(dG(tMax))]];
    const light = (cy, color, on) => `<circle cx="560" cy="${cy}" r="24" fill="${color}" fill-opacity="${on ? 1 : 0.15}" stroke="#334155" stroke-width="1.5"/>`;
    const svg = stageSvg(`
      ${axes(gx, gy, gw, gh, '온도 T (K)', 'ΔG (kJ/mol)')}
      <rect x="${gx}" y="${gy + gh / 2}" width="${gw}" height="${gh / 2}" fill="#10B981" fill-opacity="0.07"/>
      <rect x="${gx}" y="${gy}" width="${gw}" height="${gh / 2}" fill="#EF4444" fill-opacity="0.06"/>
      <line x1="${gx}" y1="${Y(0)}" x2="${gx + gw}" y2="${Y(0)}" stroke="currentColor" stroke-opacity="0.6" stroke-dasharray="4,3"/>
      <text x="${gx + gw - 4}" y="${gy + 16}" text-anchor="end" font-size="11" fill="#EF4444">ΔG > 0 비자발적</text>
      <text x="${gx + gw - 4}" y="${gy + gh - 8}" text-anchor="end" font-size="11" fill="#059669">ΔG &lt; 0 자발적</text>
      ${polyline(line, '#4338CA', 3)}
      ${crossOk ? `<circle cx="${X(tCross)}" cy="${Y(0)}" r="5" fill="#F59E0B"/><text x="${X(tCross)}" y="${Y(0) - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="#B45309">전환 온도 ${tCross.toFixed(0)} K</text>` : ''}
      <line x1="${X(p.temp)}" y1="${gy}" x2="${X(p.temp)}" y2="${gy + gh}" stroke="#BE185D" stroke-width="1.2"/>
      <circle cx="${X(p.temp)}" cy="${Y(g)}" r="6" fill="#BE185D"/>
      <text x="${gx}" y="${gy + gh + 30}" font-size="10" fill="currentColor" fill-opacity="0.7">0 K</text>
      <text x="${gx + gw}" y="${gy + gh + 30}" text-anchor="end" font-size="10" fill="currentColor" fill-opacity="0.7">1500 K</text>
      <rect x="520" y="60" width="80" height="190" rx="16" fill="#0F172A"/>
      ${light(100, '#EF4444', spont === '비자발적')}${light(155, '#F59E0B', spont === '평형')}${light(210, '#10B981', spont === '자발적')}
      <text x="560" y="280" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">${spont}</text>
      <text x="470" y="312" font-size="11" fill="currentColor" fill-opacity="0.8">ΔG = ${p.dh} − ${p.temp}×(${p.ds}/1000)</text>
    `);
    return {
      cond: `T = ${p.temp} K`,
      svg,
      metrics: [
        { label: 'ΔG', value: `${g.toFixed(1)} kJ/mol`, color: 'indigo' },
        { label: '자발성', value: spont, color: spont === '자발적' ? 'teal' : 'rose' },
        { label: '전환 온도 ΔH/ΔS', value: tCross && tCross > 0 ? `${tCross.toFixed(0)} K` : '없음', color: 'amber' },
        { label: '부호 조합 판정', value: kind(p.dh, p.ds).text, small: true },
      ],
    };
  },
};
