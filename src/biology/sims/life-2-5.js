import { choice, slider, note, stageSvg } from '../../lab-kit/ui.js';

// 생명 Ⅲ-1. 체세포 분열과 감수 분열의 DNA 상대량 (2n = 4)
const RED = '#DC2626', BLUE = '#2563EB';
const STAGES = {
  mitosis: [
    { name: 'G₁기', lay: 'inter', dna: 2, ploidy: '2n', chrom: 4, dup: false },
    { name: 'S기', lay: 'inter', dna: 3, ploidy: '2n', chrom: 4, dup: 'half' },
    { name: 'G₂기', lay: 'inter', dna: 4, ploidy: '2n', chrom: 4, dup: true },
    { name: '전기', lay: 'pro', dna: 4, ploidy: '2n', chrom: 4, dup: true },
    { name: '중기', lay: 'meta', dna: 4, ploidy: '2n', chrom: 4, dup: true },
    { name: '후기', lay: 'ana', dna: 4, ploidy: '2n', chrom: 8, dup: false },
    { name: '말기·세포질 분열', lay: 'telo', dna: 2, ploidy: '2n', chrom: 4, dup: false },
  ],
  meiosis: [
    { name: 'G₁기', lay: 'inter', dna: 2, ploidy: '2n', chrom: 4, dup: false },
    { name: 'S기', lay: 'inter', dna: 3, ploidy: '2n', chrom: 4, dup: 'half' },
    { name: 'G₂기', lay: 'inter', dna: 4, ploidy: '2n', chrom: 4, dup: true },
    { name: '감수 1분열 전기', lay: 'pro1', dna: 4, ploidy: '2n', chrom: 4, dup: true },
    { name: '감수 1분열 중기', lay: 'meta1', dna: 4, ploidy: '2n', chrom: 4, dup: true },
    { name: '감수 1분열 후기', lay: 'ana1', dna: 4, ploidy: '2n', chrom: 4, dup: true },
    { name: '감수 1분열 말기', lay: 'telo1', dna: 2, ploidy: 'n', chrom: 2, dup: true },
    { name: '감수 2분열 중기', lay: 'meta2', dna: 2, ploidy: 'n', chrom: 2, dup: true },
    { name: '감수 2분열 후기', lay: 'ana2', dna: 2, ploidy: 'n', chrom: 4, dup: false },
    { name: '감수 2분열 말기', lay: 'telo2', dna: 1, ploidy: 'n', chrom: 2, dup: false },
  ],
};

// 염색체 하나: 복제 전(막대) 또는 복제 후(염색 분체 두 개가 붙은 X자)
function rod(x, y, len, col, rot = 0) {
  return `<line x1="${x}" y1="${y - len / 2}" x2="${x}" y2="${y + len / 2}" stroke="${col}" stroke-width="6" stroke-linecap="round" transform="rotate(${rot} ${x} ${y})"/>`;
}
function dupl(x, y, len, col, rot = 0) {
  return `<g transform="rotate(${rot} ${x} ${y})">
    <path d="M${x - 6} ${y - len / 2} Q${x - 1} ${y} ${x - 6} ${y + len / 2}" stroke="${col}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M${x + 6} ${y - len / 2} Q${x + 1} ${y} ${x + 6} ${y + len / 2}" stroke="${col}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <circle cx="${x}" cy="${y}" r="3.5" fill="#1E293B"/></g>`;
}
const L = 36, S = 22; // 긴 염색체, 짧은 염색체 (상동 염색체 2쌍)
function cell(cx, cy, r, inner, plate = false) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
    ${plate ? `<line x1="${cx}" y1="${cy - r + 8}" x2="${cx}" y2="${cy + r - 8}" stroke="#059669" stroke-opacity="0.35" stroke-dasharray="3 4"/>` : ''}${inner}`;
}
function draw(st) {
  const c = 320, y = 120;
  switch (st.lay) {
    case 'inter': {
      const w = st.dup === true ? 3.6 : st.dup === 'half' ? 2.8 : 1.8;
      const squig = (x0, y0, col, k) => `<path d="M${x0} ${y0} q8 -10 16 0 t16 0 t16 0" stroke="${col}" stroke-width="${w}" fill="none" transform="rotate(${k * 47} ${x0 + 24} ${y0})"/>`;
      return cell(c, y, 80, `<circle cx="${c}" cy="${y}" r="46" fill="#D1FAE5" stroke="#059669" stroke-dasharray="4 3"/>
        ${squig(c - 34, y - 14, RED, 0)}${squig(c - 10, y + 8, BLUE, 1)}${squig(c - 30, y + 18, RED, 2)}${squig(c - 4, y - 20, BLUE, 3)}
        <text x="${c}" y="${y + 66}" text-anchor="middle" font-size="10" fill="#065F46">핵 (염색사 상태)</text>`);
    }
    case 'pro':
      return cell(c, y, 80, `${dupl(c - 34, y - 18, L, RED, 20)}${dupl(c + 28, y - 24, L, BLUE, -30)}${dupl(c - 20, y + 30, S, RED, 70)}${dupl(c + 30, y + 26, S, BLUE, 10)}`);
    case 'meta':
      return cell(c, y, 80, `${[[L, RED], [L, BLUE], [S, RED], [S, BLUE]].map(([l, col], i) => dupl(c, y - 51 + i * 34, l * 0.75, col)).join('')}`, true);
    case 'ana':
      return cell(c, y, 84, `${[[L, RED], [L, BLUE], [S, RED], [S, BLUE]].map(([l, col], i) => rod(c - 40, y - 48 + i * 32, l * 0.7, col, 90) + rod(c + 40, y - 48 + i * 32, l * 0.7, col, 90)).join('')}`, true);
    case 'telo':
      return [c - 110, c + 110].map((x) => cell(x, y, 66, `${rod(x - 22, y - 10, L, RED)}${rod(x - 6, y - 10, L, BLUE)}${rod(x + 10, y + 12, S, RED)}${rod(x + 24, y + 12, S, BLUE)}`)).join('');
    case 'pro1':
      return cell(c, y, 80, `${dupl(c - 34, y - 14, L, RED, 10)}${dupl(c - 16, y - 14, L, BLUE, 10)}${dupl(c + 22, y + 24, S, RED, -20)}${dupl(c + 38, y + 18, S, BLUE, -20)}
        <text x="${c}" y="${y - 52}" text-anchor="middle" font-size="10" fill="#065F46">2가 염색체 2개</text>`);
    case 'meta1':
      return cell(c, y, 80, `${dupl(c - 14, y - 26, L, RED)}${dupl(c + 14, y - 26, L, BLUE)}${dupl(c - 14, y + 30, S, BLUE)}${dupl(c + 14, y + 30, S, RED)}`, true);
    case 'ana1':
      return cell(c, y, 84, `${dupl(c - 48, y - 26, L, RED)}${dupl(c + 48, y - 26, L, BLUE)}${dupl(c - 48, y + 30, S, BLUE)}${dupl(c + 48, y + 30, S, RED)}`, true);
    case 'telo1':
      return `${cell(c - 110, y, 60, `${dupl(c - 124, y, L, RED)}${dupl(c - 96, y, S, BLUE)}`)}${cell(c + 110, y, 60, `${dupl(c + 96, y, L, BLUE)}${dupl(c + 124, y, S, RED)}`)}`;
    case 'meta2':
      return `${cell(c - 110, y, 60, `${dupl(c - 110, y - 16, L * 0.8, RED)}${dupl(c - 110, y + 20, S, BLUE)}`, true)}${cell(c + 110, y, 60, `${dupl(c + 110, y - 16, L * 0.8, BLUE)}${dupl(c + 110, y + 20, S, RED)}`, true)}`;
    case 'ana2':
      return [[c - 110, RED, BLUE], [c + 110, BLUE, RED]].map(([x, a, b]) => cell(x, y, 64, `${rod(x - 30, y - 18, L * 0.7, a, 90)}${rod(x + 30, y - 18, L * 0.7, a, 90)}${rod(x - 30, y + 20, S * 0.8, b, 90)}${rod(x + 30, y + 20, S * 0.8, b, 90)}`, true)).join('');
    case 'telo2':
      return [[c - 210, RED, BLUE], [c - 70, RED, BLUE], [c + 70, BLUE, RED], [c + 210, BLUE, RED]].map(([x, a, b]) => cell(x, y, 46, `${rod(x - 9, y, L * 0.8, a)}${rod(x + 9, y + 4, S, b)}`)).join('');
    default:
      return '';
  }
}

export default {
  id: 'life-2-5',
  defaults: { kind: 'mitosis', stage: 4 },
  meta: {
    tags: ['세포 주기', '핵상', 'DNA 상대량', '2가 염색체'],
    subtitle: '단계를 넘기며 염색체 모양과 핵상, 세포 1개당 DNA 상대량 그래프를 함께 보고 두 분열을 비교',
    presets: [
      { label: '체세포 분열 중기', values: { kind: 'mitosis', stage: 4 } },
      { label: '감수 1분열 중기', values: { kind: 'meiosis', stage: 4 } },
      { label: '감수 2분열 말기', values: { kind: 'meiosis', stage: 9 } },
    ],
    summary: [
      'S기에 DNA가 복제되어 세포 1개당 DNA 상대량이 2배가 됩니다. 복제된 염색체는 두 염색 분체가 동원체에서 붙어 있는 모양입니다.',
      '체세포 분열에서는 후기에 염색 분체가 분리되어 딸세포 2개가 모세포와 같은 핵상(2n)과 DNA 양을 가집니다.',
      '감수 1분열에서는 상동 염색체가 2가 염색체를 이루었다가 분리되어 핵상이 n으로 줄고, 감수 2분열에서는 염색 분체가 분리됩니다. 결과적으로 핵상 n, DNA 상대량이 모세포 G₁기의 절반인 생식세포 4개가 생깁니다.',
    ],
    quizzes: [
      {
        q: '핵상이 2n에서 n으로 바뀌는 시기는?',
        options: ['체세포 분열 후기', '감수 1분열', '감수 2분열'],
        answer: 1,
        exp: '감수 1분열에서 상동 염색체가 서로 다른 세포로 나뉘어 핵상이 n이 됩니다.',
      },
      {
        q: '2가 염색체가 관찰되는 시기는?',
        options: ['체세포 분열 중기', '감수 1분열 전기·중기', '감수 2분열 중기'],
        answer: 1,
        exp: '감수 1분열 전기에 상동 염색체끼리 접합해 2가 염색체를 만듭니다.',
      },
      {
        q: 'G₁기 세포 1개의 DNA 상대량이 2일 때 감수 2분열이 끝난 세포 1개의 DNA 상대량은?',
        options: ['4', '2', '1'],
        answer: 2,
        exp: 'S기에 4가 되었다가 감수 1분열 뒤 2, 감수 2분열 뒤 1이 됩니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M8 50H28L36 28H66V42H90V56H112" stroke="#047857" stroke-width="2"/><g stroke-width="3" stroke-linecap="round"><path d="M80 12L86 24M86 12L80 24" stroke="#DC2626"/><path d="M96 12L102 24M102 12L96 24" stroke="#2563EB"/></g></svg>`,
  },

  controls(p) {
    const list = STAGES[p.kind];
    const stage = Math.min(p.stage, list.length - 1);
    return `
      ${choice(this.id, 'kind', '분열 종류', [{ value: 'mitosis', label: '체세포 분열' }, { value: 'meiosis', label: '감수 분열' }], p.kind, 2)}
      ${slider(this.id, 'stage', '시기', { min: 0, max: list.length - 1, step: 1, value: stage, fmt: (v) => list[v].name })}
      ${note('빨강은 어머니, 파랑은 아버지에게서 온 염색체입니다. 긴 것끼리, 짧은 것끼리 상동 염색체입니다 (2n = 4).', 'slate')}
    `;
  },

  render(p) {
    const list = STAGES[p.kind];
    const i = Math.min(p.stage, list.length - 1);
    const st = list[i];
    // DNA 상대량 그래프
    const gx = 70, gy = 236, gw = 520, gh = 70;
    const step = gw / list.length;
    const Y = (v) => gy + gh - (v / 4) * gh;
    let path = '';
    list.forEach((s, k) => {
      const x0 = gx + k * step, x1 = x0 + step;
      if (s.dup === 'half') path += `L${x0} ${Y(2)}L${x1} ${Y(4)}`;
      else path += `${k === 0 ? 'M' : 'L'}${x0} ${Y(s.dna)}L${x1} ${Y(s.dna)}`;
    });
    const chromatids = st.dup === true ? st.chrom * 2 : st.dup === 'half' ? '복제 중' : '—';
    const svg = stageSvg(`
      <text x="20" y="26" font-size="13" font-weight="800" fill="currentColor">${p.kind === 'mitosis' ? '체세포 분열' : '감수 분열'} · ${st.name}</text>
      ${draw(st)}
      <rect x="${gx + i * step}" y="${gy - 6}" width="${step}" height="${gh + 6}" fill="#FDE68A" fill-opacity="0.45"/>
      <line x1="${gx}" y1="${gy + gh}" x2="${gx + gw}" y2="${gy + gh}" stroke="currentColor" stroke-opacity="0.5"/>
      <line x1="${gx}" y1="${gy - 6}" x2="${gx}" y2="${gy + gh}" stroke="currentColor" stroke-opacity="0.5"/>
      ${[1, 2, 4].map((v) => `<text x="${gx - 6}" y="${Y(v) + 3}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity="0.7">${v}</text>`).join('')}
      <text x="12" y="${gy + 34}" font-size="9" fill="currentColor" fill-opacity="0.7">세포 1개당</text>
      <text x="12" y="${gy + 46}" font-size="9" fill="currentColor" fill-opacity="0.7">DNA 상대량</text>
      <path d="${path}" stroke="#047857" stroke-width="2.6" fill="none"/>
      ${list.map((s, k) => `<text x="${gx + k * step + step / 2}" y="${gy + gh + 14}" text-anchor="middle" font-size="${list.length > 8 ? 7.5 : 9}" fill="currentColor" fill-opacity="${k === i ? 1 : 0.6}" font-weight="${k === i ? 800 : 400}">${s.name.replace('감수 ', '').replace('분열 ', '').replace('·세포질 분열', '')}</text>`).join('')}
    `);
    return {
      cond: `${p.kind === 'mitosis' ? '체세포 분열' : '감수 분열'} · ${st.name}`,
      svg,
      metrics: [
        { label: '핵상', value: st.ploidy, color: 'teal' },
        { label: '세포 1개당 염색체 수', value: `${st.chrom}`, color: 'indigo' },
        { label: '세포 1개당 DNA 상대량', value: st.dup === 'half' ? '2 → 4' : `${st.dna}`, color: 'rose' },
        { label: '염색 분체 수', value: `${chromatids}`, color: 'amber' },
      ],
    };
  },
};
