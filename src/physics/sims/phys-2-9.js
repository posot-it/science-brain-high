import { choice, slider, note, stageSvg, axes, polyline } from '../../lab-kit/ui.js';

// 물리 Ⅱ-4. 전자기 유도와 렌츠 법칙 (자석과 코일, 검류계)
const PERIOD = 3; // 3초마다 같은 움직임 되풀이

// 자석 위치 (코일 입구에서 떨어진 거리, 0 = 입구): 움직이는 구간 1.6초 + 멈춘 구간
function posAt(p, tt) {
  const move = Math.min(1, tt / (1.6 / p.speed));
  if (p.motion === 'in') return 1 - move; // 1 → 0
  if (p.motion === 'out') return move; // 0 → 1
  return 0.3;
}
// 코일을 지나는 자기 선속 (입구에 가까울수록 큼)
const flux = (d) => 1 / Math.pow(1 + 9 * d * d, 1.5);

function emfAt(p, tt) {
  const h = 0.01;
  const dPhi = (flux(posAt(p, tt + h)) - flux(posAt(p, Math.max(0, tt - h)))) / (2 * h);
  const pole = p.pole === 'N' ? 1 : -1;
  return -p.turns * dPhi * pole * 0.02; // 상대 단위 (mV)
}

export default {
  id: 'phys-2-9',
  defaults: { motion: 'in', speed: 1, turns: 200, pole: 'N' },
  animated: true,
  meta: {
    tags: ['패러데이 법칙', '렌츠 법칙', '검류계'],
    subtitle: '자석을 코일에 넣고 뺄 때 생기는 유도 전류의 방향과 세기',
    presets: [
      { label: 'N극을 넣기', values: { motion: 'in', pole: 'N', speed: 1 } },
      { label: 'N극을 빼기 (반대 방향)', values: { motion: 'out', pole: 'N', speed: 1 } },
      { label: '빠르게 넣기 (세게)', values: { motion: 'in', pole: 'N', speed: 2.5 } },
    ],
    summary: [
      '코일을 지나는 자기 선속이 변할 때 코일에 유도 기전력이 생겨 유도 전류가 흐릅니다(전자기 유도). 자석이 멈춰 있으면 전류가 흐르지 않습니다.',
      '패러데이 법칙: 유도 기전력의 크기는 코일의 감은 수와 자기 선속의 시간 변화율에 비례합니다. V = −N ΔΦ/Δt',
      '렌츠 법칙: 유도 전류는 자기 선속의 변화를 방해하는 방향으로 흐릅니다. 자석이 다가오면 코일은 같은 극을 만들어 밀어내고, 멀어지면 다른 극을 만들어 당깁니다.',
    ],
    quizzes: [
      {
        q: '자석을 코일 속에 넣은 채 가만히 두면 검류계 바늘은?',
        options: ['한쪽으로 계속 기울어 있다', '0을 가리킨다', '좌우로 흔들린다'],
        answer: 1,
        exp: '자기 선속이 변하지 않으면 유도 기전력이 없으므로 전류가 흐르지 않습니다.',
      },
      {
        q: '자석의 N극을 코일에 가까이 가져갈 때 자석 쪽 코일 끝에 생기는 극은?',
        options: ['N극', 'S극', '극이 생기지 않는다'],
        answer: 0,
        exp: '렌츠 법칙에 따라 다가오는 N극을 밀어내도록 코일의 자석 쪽 끝이 N극이 됩니다.',
      },
      {
        q: '유도 전류를 더 세게 하는 방법이 아닌 것은?',
        options: ['자석을 더 빨리 움직인다', '코일을 더 많이 감는다', '자석을 코일 안에 넣고 멈춘다'],
        answer: 2,
        exp: '멈추면 선속 변화가 없어 전류가 0입니다. 빠르게 움직이거나 감은 수를 늘리면 기전력이 커집니다.',
      },
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="8" y="28" width="16" height="14" fill="#DC2626"/><rect x="24" y="28" width="16" height="14" fill="#2563EB"/><path d="M50 22c4 0 4 26 0 26M58 22c4 0 4 26 0 26M66 22c4 0 4 26 0 26M74 22c4 0 4 26 0 26" stroke="#BE185D" stroke-width="2"/><circle cx="100" cy="36" r="12" stroke="#64748B"/><path d="M100 36l6-8" stroke="#3730A3" stroke-width="2"/></svg>`,
  },

  controls(p) {
    return `
      ${choice(this.id, 'motion', '자석 움직임', [
        { value: 'in', label: '코일에 넣기' },
        { value: 'still', label: '멈춤' },
        { value: 'out', label: '코일에서 빼기' },
      ], p.motion, 3)}
      ${choice(this.id, 'pole', '코일 쪽을 향한 극', [{ value: 'N', label: 'N극' }, { value: 'S', label: 'S극' }], p.pole, 2)}
      ${slider(this.id, 'speed', '움직이는 빠르기', { min: 0.5, max: 3, step: 0.5, value: p.speed, unit: '배', fmt: (v) => v.toFixed(1) })}
      ${slider(this.id, 'turns', '코일 감은 수 N', { min: 50, max: 400, step: 50, value: p.turns, unit: '회' })}
      ${note('기전력은 비교하기 쉽게 상대 단위(mV)로 나타냈습니다.', 'slate')}
    `;
  },

  render(p, t = 0) {
    const tt = t % PERIOD;
    const d = posAt(p, tt);
    const emf = p.motion === 'still' ? 0 : emfAt(p, tt);
    let peak = 0;
    const series = [];
    for (let s = 0; s <= PERIOD; s += 0.03) {
      const e = p.motion === 'still' ? 0 : emfAt(p, s);
      peak = Math.max(peak, Math.abs(e));
      series.push([s, e]);
    }
    const coilX = 300, coilW = 140, cy = 120;
    const magW = 120;
    const magRight = coilX - 10 - d * 180; // 자석 오른쪽 끝 (코일 쪽 극)
    const facing = p.pole;
    const back = facing === 'N' ? 'S' : 'N';
    const pc = (pole) => (pole === 'N' ? '#DC2626' : '#2563EB');
    // 렌츠: 다가오면 같은 극, 멀어지면 다른 극
    const moving = Math.abs(emf) > 0.02 * peak && p.motion !== 'still';
    const approaching = p.motion === 'in';
    const coilPole = !moving ? '' : approaching ? facing : back;
    const loops = Math.min(16, Math.round(p.turns / 25));
    const coil = Array.from({ length: loops }, (_, i) => `<ellipse cx="${coilX + 8 + i * (coilW - 16) / Math.max(1, loops - 1)}" cy="${cy}" rx="7" ry="40" fill="none" stroke="#BE185D" stroke-width="2"/>`).join('');
    const needle = -Math.max(-60, Math.min(60, (emf / Math.max(peak, 1e-6)) * 55 * Math.min(1, peak / 6)));

    const gx = 60, gy = 230, gw = 520, gh = 70;
    const yMax = Math.max(6, peak * 1.1);
    const X = (s) => gx + (s / PERIOD) * gw;
    const Y = (e) => gy + gh / 2 - (e / yMax) * (gh / 2);

    const svg = stageSvg(`
      <text x="20" y="28" font-size="13" font-weight="800" fill="currentColor">${p.motion === 'still' ? '자석이 멈춰 있음 → 전류 없음' : approaching ? `${facing}극이 다가옴` : `${facing}극이 멀어짐`}</text>
      <g>
        <rect x="${magRight - magW}" y="${cy - 16}" width="${magW / 2}" height="32" fill="${pc(back)}"/>
        <rect x="${magRight - magW / 2}" y="${cy - 16}" width="${magW / 2}" height="32" fill="${pc(facing)}"/>
        <text x="${magRight - magW * 0.75}" y="${cy + 6}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${back}</text>
        <text x="${magRight - magW * 0.25}" y="${cy + 6}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${facing}</text>
      </g>
      <rect x="${coilX}" y="${cy - 42}" width="${coilW}" height="84" fill="#FCE7F3" fill-opacity="0.35"/>
      ${coil}
      ${coilPole ? `<text x="${coilX - 4}" y="${cy - 50}" text-anchor="middle" font-size="16" font-weight="800" fill="${pc(coilPole)}">${coilPole}</text>
        <text x="${coilX + 14}" y="${cy + 64}" font-size="10" fill="currentColor">코일 왼쪽 끝 = ${coilPole}극 → ${approaching ? '밀어냄' : '당김'}</text>` : ''}
      <path d="M${coilX + coilW} ${cy - 30}H560V${cy - 20}M${coilX + coilW} ${cy + 30}H560V${cy + 20}" stroke="#64748B" stroke-width="2" fill="none"/>
      <circle cx="560" cy="${cy}" r="30" fill="#F8FAFC" stroke="#64748B" stroke-width="2"/>
      <path d="M538 ${cy + 8}A24 24 0 0 1 582 ${cy + 8}" stroke="#94A3B8" fill="none"/>
      <line x1="560" y1="${cy + 14}" x2="${560 + Math.sin(needle * Math.PI / 180) * 26}" y2="${cy + 14 - Math.cos(needle * Math.PI / 180) * 26}" stroke="#3730A3" stroke-width="2.4"/>
      <text x="560" y="${cy + 48}" text-anchor="middle" font-size="10" fill="currentColor">검류계</text>

      ${axes(gx, gy, gw, gh, '시간 (s)', '유도 기전력')}
      <line x1="${gx}" y1="${Y(0)}" x2="${gx + gw}" y2="${Y(0)}" stroke="currentColor" stroke-opacity="0.25" stroke-dasharray="3 3"/>
      ${polyline(series.map(([s, e]) => [X(s), Y(e)]), '#3730A3', 2)}
      <line x1="${X(tt)}" y1="${gy}" x2="${X(tt)}" y2="${gy + gh}" stroke="#BE185D" stroke-width="1.4"/>
    `);
    return {
      cond: `${p.motion === 'in' ? '넣기' : p.motion === 'out' ? '빼기' : '멈춤'} · ${p.pole}극 · ${p.turns}회`,
      svg,
      metrics: [
        { label: '최대 유도 기전력', value: `${peak.toFixed(1)} mV`, color: 'indigo' },
        { label: '코일 자석 쪽 끝', value: p.motion === 'still' ? '극 없음' : `${approaching ? facing : back}극`, color: 'rose' },
        { label: '자석이 받는 힘', value: p.motion === 'still' ? '없음' : approaching ? '밀어냄 (척력)' : '당김 (인력)', color: 'teal', small: true },
        { label: '검류계 바늘', value: p.motion === 'still' ? '0' : (p.motion === 'in') === (p.pole === 'N') ? '오른쪽' : '왼쪽', color: 'dark' },
      ],
    };
  },
};
