import { SIM_BY_ID } from '../sims/index.js';

// ---------------------------------------------------------
// 3. 교육과정 전체 데이터 (처음 7종 + sims/ 폴더의 새 단원)
// ---------------------------------------------------------
const CURRICULUM_UNITS = [
  // === 일반선택 《화학》 ===
  {
    id: 'mol-gas',
    status: 'ready',
    code: '화학 Ⅰ-1',
    subject: 'general',
    subjectLabel: '일반선택 《화학》',
    title: '몰(mol)과 기체 부피·밀도 저울',
    goal: '두 실린더(기체 A vs 기체 B)의 질량 또는 부피를 조절하여 아보가드로 법칙, 분자 수, 전체 원자 수, 1g당 원자 수, 기체 밀도를 직관적으로 비교합니다.',
    tags: ['두 기체 저울 비교', '0℃ / 25℃ 선택', '1g당 원자 수'],
    subtitle: '두 실린더 속 기체 분자 운동과 몰수·부피·밀도 실시간 비교',
    presets: [
      { label: '같은 부피(22.4L) 밀도 비교', apply: (p) => Object.assign(p, { tempMode: 0, inputMode: 'vol', gasA: 'H2', valA: 22.4, gasB: 'CO2', valB: 22.4 }) },
      { label: '같은 질량(16g) 부피 비교', apply: (p) => Object.assign(p, { tempMode: 0, inputMode: 'mass', gasA: 'CH4', valA: 16, gasB: 'O2', valB: 16 }) },
      { label: 'CO₂ vs C₃H₈ (분자량 44 동일)', apply: (p) => Object.assign(p, { tempMode: 25, inputMode: 'mass', gasA: 'CO2', valA: 44, gasB: 'C3H8', valB: 44 }) }
    ],
    summary: [
      '온도와 압력이 같을 때 모든 기체는 종류에 관계없이 같은 부피 속에 같은 수의 분자를 포함합니다(0℃·1기압에서 1 mol = 22.4 L, 25℃·1기압에서 24.0 L).',
      '기체의 몰수는 (질량 ÷ 분자량) 또는 (기체 부피 ÷ 1몰 부피)로 구하며, 전체 원자 수는 (분자 몰수 × 1분자당 구성 원자 수)입니다.',
      '같은 온도와 압력에서 기체의 밀도(g/L)는 분자량에 비례하며, 단위 질량(1g)당 분자 수는 분자량에 반비례합니다.'
    ],
    quizzes: [
      {
        q: '0℃, 1기압에서 H<sub>2</sub>(분자량 2) 2g과 CO<sub>2</sub>(분자량 44) 44g의 부피를 비교하면?',
        options: ['H<sub>2</sub>의 부피가 더 크다', 'CO<sub>2</sub>의 부피가 더 크다', '두 기체의 부피가 22.4 L로 같다'],
        answer: 2,
        exp: 'H<sub>2</sub> 2g은 1 mol, CO<sub>2</sub> 44g도 1 mol이므로 같은 온도·압력에서 부피는 모두 22.4 L로 같습니다.'
      },
      {
        q: '같은 온도와 압력에서 같은 질량(1g)에 들어 있는 분자 수가 가장 많은 기체는?',
        options: ['메테인 (CH<sub>4</sub>, 분자량 16)', '수소 (H<sub>2</sub>, 분자량 2)', '이산화 탄소 (CO<sub>2</sub>, 분자량 44)'],
        answer: 1,
        exp: '1g당 몰수는 (1 ÷ 분자량)이므로 분자량이 가장 작은 H<sub>2</sub>가 1g당 분자 수가 가장 많습니다.'
      },
      {
        q: '0℃, 1기압에서 CO<sub>2</sub>(분자량 44)와 C<sub>3</sub>H<sub>8</sub>(분자량 44)이 각각 22.4 L씩 있을 때, 전체 원자 수 비(CO<sub>2</sub> : C<sub>3</sub>H<sub>8</sub>)는?',
        options: ['1 : 1', '3 : 11', '11 : 3'],
        answer: 1,
        exp: '두 기체 모두 1 mol씩이지만 1분자당 원자 수가 CO<sub>2</sub>는 3개, C<sub>3</sub>H<sub>8</sub>은 11개이므로 전체 원자 수 비는 3 : 11입니다.'
      }
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="20" y="14" width="32" height="44" rx="2" stroke="#0F766E" stroke-width="1.5"/><line x1="20" y1="26" x2="52" y2="26" stroke="#0F766E" stroke-width="2"/><circle cx="31" cy="39" r="2.5" fill="#0F766E"/><circle cx="42" cy="48" r="2.5" fill="#0F766E"/><rect x="68" y="14" width="32" height="44" rx="2" stroke="#4338CA" stroke-width="1.5"/><line x1="68" y1="40" x2="100" y2="40" stroke="#4338CA" stroke-width="2"/><circle cx="79" cy="49" r="3.2" fill="#4338CA"/><circle cx="90" cy="50" r="3.2" fill="#4338CA"/></svg>`
  },
  {
    id: 'limiting-reagent',
    status: 'ready',
    code: '화학 Ⅰ-2',
    subject: 'general',
    subjectLabel: '일반선택 《화학》',
    title: '한계 반응물 & 화학 반응식 양적 관계',
    goal: '초기 반응물 몰수와 반응 진행률(0~100%)을 조절하며 실린더 부피 변화, 한계 반응물, 그리고 반응 전·반응·반응 후(ICE) 양적 관계표를 동시에 이해합니다.',
    tags: ['암모니아·물 합성', '반응 진행률 재생', '실린더 부피 그래프'],
    subtitle: '반응 진행률에 따른 실린더 부피 변화 및 양적 관계(ICE) 추적',
    presets: [
      { label: '암모니아 합성 (N₂ 2mol + H₂ 6mol)', apply: (p) => Object.assign(p, { rxnKey: 'NH3', initA: 2, initB: 6, progress: 100, playing: false }) },
      { label: '한계 반응물 찾기 (N₂ 3mol + H₂ 6mol)', apply: (p) => Object.assign(p, { rxnKey: 'NH3', initA: 3, initB: 6, progress: 100, playing: false }) },
      { label: '수증기 합성 (H₂ 4mol + O₂ 3mol)', apply: (p) => Object.assign(p, { rxnKey: 'H2O', initA: 4, initB: 3, progress: 100, playing: false }) }
    ],
    summary: [
      '화학 반응식의 계수비는 반응에 참여하는 물질의 몰수비(일정 온도·압력에서 기체의 부피비)와 같습니다.',
      '반응물 중 계수비에 비해 부족하여 먼저 모두 소모되는 물질을 한계 반응물이라 하며, 생성물의 양은 한계 반응물이 결정합니다.',
      'N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>처럼 반응 전후 기체 계수의 합이 줄어드는 반응(4 → 2)은 반응이 진행될수록 전체 기체 부피가 감소합니다.'
    ],
    quizzes: [
      {
        q: 'N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub> 반응에서 N<sub>2</sub> 3 mol과 H<sub>2</sub> 6 mol을 완결시키면 한계 반응물은 무엇인가요?',
        options: ['질소 (N<sub>2</sub>)', '수소 (H<sub>2</sub>)', '둘 다 남지 않는다'],
        answer: 1,
        exp: 'N<sub>2</sub> : H<sub>2</sub> = 1 : 3으로 반응하므로 H<sub>2</sub> 6 mol은 N<sub>2</sub> 2 mol과 모두 반응하고 N<sub>2</sub> 1 mol이 남습니다.'
      },
      {
        q: '일정 온도·압력의 실린더에서 N<sub>2</sub> 1 mol과 H<sub>2</sub> 3 mol이 모두 반응해 NH<sub>3</sub> 2 mol이 되면 전체 기체 부피는 초기의 몇 배가 되나요?',
        options: ['2배', '1배 (변화 없음)', '1/2배 (절반)'],
        answer: 2,
        exp: '반응 전 기체는 총 4 mol, 반응 후 기체는 NH<sub>3</sub> 2 mol이므로 전체 기체 몰수와 부피는 절반(1/2배)으로 줄어듭니다.'
      },
      {
        q: '2H<sub>2</sub>(g) + O<sub>2</sub>(g) → 2H<sub>2</sub>O(g) 반응에서 H<sub>2</sub> 4 mol과 O<sub>2</sub> 3 mol이 완결되면 생성되는 H<sub>2</sub>O(g)는 몇 mol인가요?',
        options: ['2 mol', '4 mol', '6 mol'],
        answer: 1,
        exp: 'H<sub>2</sub> 4 mol이 O<sub>2</sub> 2 mol과 반응하여 모두 소모되므로 생성되는 H<sub>2</sub>O(g)는 4 mol입니다.'
      }
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="24" cy="24" r="5" fill="#0F766E" fill-opacity="0.2" stroke="#0F766E" stroke-width="1.5"/><circle cx="34" cy="24" r="5" fill="#0F766E" fill-opacity="0.2" stroke="#0F766E" stroke-width="1.5"/><circle cx="25" cy="46" r="3.5" stroke="#475569" stroke-width="1.5"/><circle cx="33" cy="46" r="3.5" stroke="#475569" stroke-width="1.5"/><path d="M48 35h22m-5-4 5 4-5 4" stroke="#0F766E" stroke-width="1.8"/><circle cx="92" cy="36" r="6" fill="#0F766E" fill-opacity="0.2" stroke="#0F766E" stroke-width="1.5"/><circle cx="84" cy="43" r="3" stroke="#475569"/><circle cx="100" cy="43" r="3" stroke="#475569"/><circle cx="92" cy="27" r="3" stroke="#475569"/></svg>`
  },
  {
    id: 'chemical-bond',
    status: 'ready',
    code: '화학 Ⅱ-3',
    subject: 'general',
    subjectLabel: '일반선택 《화학》',
    title: '원자 모형과 화학 결합 빌더',
    goal: '1~20번 원소의 보어 전자 껍질 공전을 관찰하고, 두 원자의 거리를 조절하여 이온 결합(전자 이동)과 공유 결합(전자쌍 공유) 형성을 직접 조립합니다.',
    tags: ['1~20번 보어 모형', '이온 결합 3종', '공유 결합 5종'],
    subtitle: '보어 원자 전자 껍질 공전 및 이온·공유 결합 형성 빌더',
    presets: [
      { label: '나트륨(Na) 원자 껍질', apply: (p) => Object.assign(p, { tab: 'atom', z: 11 }) },
      { label: '이온 결합: 염화 나트륨 (NaCl)', apply: (p) => Object.assign(p, { tab: 'bond', pair: 'NaCl', dist: 15 }) },
      { label: '공유 결합: 물 (H₂O) & 이산화탄소 (CO₂)', apply: (p) => Object.assign(p, { tab: 'bond', pair: 'CO2', dist: 15 }) }
    ],
    summary: [
      '원자의 가장 바깥 전자 껍질에 있는 원자가 전자가 화학 결합의 종류와 결합 비율을 결정합니다.',
      '금속 원소는 원자가 전자를 잃어 양이온이 되고, 비금속 원소는 전자를 얻어 음이온이 된 뒤 정전기적 인력으로 이온 결합을 형성합니다.',
      '비금속 원소끼리는 원자가 전자를 내놓아 전자쌍을 함께 공유(단일·2중·3중 결합)함으로써 비활성 기체와 같은 옥텟 배치를 이룹니다.'
    ],
    quizzes: [
      {
        q: '마그네슘(Mg, 12번)과 염소(Cl, 17번)가 이온 결합 물질을 만들 때 가장 안정한 화학식은 무엇인가요?',
        options: ['MgCl', 'MgCl<sub>2</sub>', 'Mg<sub>2</sub>Cl'],
        answer: 1,
        exp: 'Mg는 전자 2개를 잃어 Mg<sup>2+</sup>이 되고, Cl은 전자 1개를 얻어 Cl<sup>-</sup>이 되므로 전하 균형을 위해 1 : 2 비율인 MgCl<sub>2</sub>를 이룹니다.'
      },
      {
        q: '질소 분자(N<sub>2</sub>)에서 두 질소 원자가 옥텟 규칙을 만족하기 위해 공유하는 전자쌍은 몇 쌍인가요?',
        options: ['1쌍 (단일 결합)', '2쌍 (2중 결합)', '3쌍 (3중 결합)'],
        answer: 2,
        exp: '원자가 전자가 5개인 질소 원자 2개는 각각 3개씩 전자를 내놓아 3쌍의 전자쌍을 공유(3중 결합)합니다.'
      },
      {
        q: '이산화 탄소(CO<sub>2</sub>) 분자 1개에 들어 있는 공유 전자쌍 수와 비공유 전자쌍 수의 합은?',
        options: ['공유 2쌍 + 비공유 2쌍', '공유 4쌍 + 비공유 4쌍', '공유 4쌍 + 비공유 2쌍'],
        answer: 1,
        exp: 'O=C=O 구조에서 C-O 2중 결합이 2곳 있으므로 공유 전자쌍 4쌍, 양쪽 산소 원자에 각각 2쌍씩 총 4쌍의 비공유 전자쌍이 있습니다.'
      }
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><circle cx="46" cy="35" r="18" stroke="#0F766E" stroke-width="1.5"/><circle cx="74" cy="35" r="18" stroke="#4338CA" stroke-width="1.5"/><circle cx="46" cy="35" r="4.5" fill="#0F766E"/><circle cx="74" cy="35" r="4.5" fill="#4338CA"/><circle cx="60" cy="31" r="2.2" fill="#BE185D"/><circle cx="60" cy="39" r="2.2" fill="#BE185D"/></svg>`
  },
  {
    id: 'acid-base-indicator',
    status: 'ready',
    code: '화학 Ⅳ-9',
    subject: 'general',
    subjectLabel: '일반선택 《화학》',
    title: '산·염기 지시약과 pH·묽히기 실험실',
    goal: '7종 수용액 및 미지 시료를 선택해 1배~1000배 묽힐 때의 정확한 pH 점근선 변화와 4종 지시약(BTB·페놀프탈레인·메틸오렌지·양배추) 점적판 색 변화를 관찰합니다.',
    tags: ['7종 용액 + 미지 시료', '1~1000배 묽히기', '4종 지시약 점적판'],
    subtitle: '비커 지시약 적하, 디지털 pH 미터기 및 4홀 점적판 동시 비교',
    presets: [
      { label: '묽은 염산 100배 묽히기', apply: (p) => Object.assign(p, { solKey: 'hcl', dilution: 100, activeInd: 'btb' }) },
      { label: '수산화 나트륨 + 페놀프탈레인', apply: (p) => Object.assign(p, { solKey: 'naoh', dilution: 1, activeInd: 'pp' }) },
      { label: '미지 시료 A 정체 판별하기', apply: (p) => Object.assign(p, { solKey: 'mysteryA', dilution: 1, activeInd: 'cabbage' }) }
    ],
    summary: [
      '25℃ 수용액에서 [H<sub>3</sub>O<sup>+</sup>][OH<sup>-</sup>] = 1.0 × 10<sup>-14</sup>이 성립하며, pH &lt; 7이면 산성, pH = 7이면 중성, pH &gt; 7이면 염기성입니다.',
      '강산 수용액을 10배 묽히면 pH가 약 1씩 증가하지만, 물의 자동 이온화 때문에 아무리 묽혀도 pH 7.0에 한없이 가까워질 뿐 염기성이 되지 않습니다.',
      '지시약은 용액의 pH 범위에 따라 고유한 색을 나타내므로 여러 지시약을 조합하면 미지 수용액의 액성과 대략적인 pH를 판별할 수 있습니다.'
    ],
    quizzes: [
      {
        q: 'pH 2인 묽은 염산(HCl) 수용액을 증류수로 100배 묽히면 pH는 얼마가 되나요?',
        options: ['pH 4', 'pH 7', 'pH 12'],
        answer: 0,
        exp: '부피가 100배(10<sup>2</sup>배)가 되면 [H<sub>3</sub>O<sup>+</sup>]가 1/100로 감소하므로 pH는 2만큼 증가한 pH 4가 됩니다.'
      },
      {
        q: 'pH 6인 매우 묽은 산성 용액에 증류수를 아주 많이 부어 1,000배 묽히면 pH는 어떻게 되나요?',
        options: ['pH 9가 되어 염기성으로 바뀐다', 'pH 7.0에 매우 가까운 산성(약 6.99)이 된다', 'pH 6 그대로 변하지 않는다'],
        answer: 1,
        exp: '산성 용액을 아무리 물로 묽혀도 물의 자동 이온화([H<sub>3</sub>O<sup>+</sup>] = 10<sup>-7</sup> M) 때문에 중성(pH 7.0)을 넘지 못합니다.'
      },
      {
        q: '어떤 미지 수용액에 BTB 용액을 떨어뜨렸더니 파란색, 페놀프탈레인을 떨어뜨렸더니 붉은색이 되었습니다. 이 용액의 액성은?',
        options: ['강한 산성', '중성', '염기성 (pH 8.3 이상)'],
        answer: 2,
        exp: 'BTB가 파란색(pH 7.6 초과)이고 페놀프탈레인이 붉은색(pH 8.3 이상)이므로 염기성 수용액입니다.'
      }
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="24" y="16" width="14" height="40" rx="7" stroke="#64748B" stroke-width="1.5"/><path d="M24 36h14v13a7 7 0 0 1-14 0V36z" fill="#F59E0B" fill-opacity="0.45"/><rect x="53" y="16" width="14" height="40" rx="7" stroke="#64748B" stroke-width="1.5"/><path d="M53 36h14v13a7 7 0 0 1-14 0V36z" fill="#10B981" fill-opacity="0.45"/><rect x="82" y="16" width="14" height="40" rx="7" stroke="#64748B" stroke-width="1.5"/><path d="M82 36h14v13a7 7 0 0 1-14 0V36z" fill="#2563EB" fill-opacity="0.45"/></svg>`
  },
  {
    id: 'neutralization',
    status: 'ready',
    code: '화학 Ⅳ-10',
    subject: 'general',
    subjectLabel: '일반선택 《화학》',
    title: '중화 반응과 이온 수 변화 모형',
    goal: '묽은 염산(HCl 20 mL)에 수산화 나트륨(NaOH)을 조금씩 넣으면서 움직이는 4종 이온, 물 생성 섬광, 온도 최고점, 총 이온 수 그래프를 한눈에 추적합니다.',
    tags: ['움직이는 이온 비커', '온도계 최고점', '이온 수 변화 그래프'],
    subtitle: 'NaOH 적가량에 따른 실시간 이온 운동 비커, 온도계 및 이온 수 그래프',
    presets: [
      { label: '적가 전 (순수 HCl 20mL)', apply: (p) => Object.assign(p, { naohVol: 0 }) },
      { label: '중화점 도달 (NaOH 20mL)', apply: (p) => Object.assign(p, { naohVol: 20 }) },
      { label: '중화점 이후 과량 적가 (35mL)', apply: (p) => Object.assign(p, { naohVol: 35 }) }
    ],
    summary: [
      '중화 반응에서는 H<sup>+</sup>과 OH<sup>-</sup>이 1 : 1 개수비로 반응하여 물(H<sub>2</sub>O)을 생성하고 중화열을 방출하므로 중화점에서 용액의 온도가 가장 높습니다.',
      '구경꾼 이온인 Cl<sup>-</sup> 수는 일정하고 Na<sup>+</sup> 수는 넣는 대로 증가하며, 중화점까지는 전체 이온 수가 일정하다가 중화점 이후 증가합니다.',
      'BTB 지시약을 넣은 염산에 NaOH를 가하면 노란색(산성) → 초록색(중화점) → 파란색(염기성) 순으로 색이 변합니다.'
    ],
    quizzes: [
      {
        q: '같은 농도의 묽은 염산(HCl) 20 mL에 수산화 나트륨(NaOH) 수용액을 조금씩 넣을 때, 용액의 온도가 가장 높은 지점은?',
        options: ['NaOH 10 mL를 넣었을 때', 'NaOH 20 mL를 넣었을 때 (중화점)', 'NaOH 40 mL를 넣었을 때'],
        answer: 1,
        exp: 'H<sup>+</sup>과 OH<sup>-</sup>이 남김없이 모두 반응하여 중화열이 최대로 발생하는 지점인 NaOH 20 mL(중화점)에서 온도가 가장 높습니다.'
      },
      {
        q: 'HCl 20 mL에 같은 농도의 NaOH를 넣을 때, 중화점에 도달하기 전까지 용액 속 총 이온 수는 어떻게 변하나요?',
        options: ['점점 감소한다', '일정하게 유지된다', '점점 증가한다'],
        answer: 1,
        exp: 'H<sup>+</sup> 1개가 물로 사라질 때마다 구경꾼 이온인 Na<sup>+</sup> 1개가 새로 들어오므로 중화점 전까지 전체 이온 수는 일정합니다.'
      },
      {
        q: '중화점 이후에 NaOH를 계속 추가할 때 용액 속에 존재하지 않는 이온은 무엇인가요?',
        options: ['H<sup>+</sup>', 'Cl<sup>-</sup>', 'Na<sup>+</sup>'],
        answer: 0,
        exp: '중화점 이후에는 H<sup>+</sup>이 모두 소모되어 존재하지 않고, Cl<sup>-</sup>, Na<sup>+</sup>, OH<sup>-</sup> 세 가지 이온이 존재합니다.'
      }
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M22 54h76M26 16v38" stroke="#64748B" stroke-width="1.5"/><path d="M26 36h34l32-18" stroke="#0F766E" stroke-width="2"/><circle cx="60" cy="36" r="3.2" fill="#BE185D"/><line x1="60" y1="18" x2="60" y2="54" stroke="#94A3B8" stroke-dasharray="2 2"/></svg>`
  },
  // === 진로선택 《물질과 에너지》 ===
  {
    id: 'gas-laws',
    status: 'ready',
    code: '물·에 Ⅰ-1',
    subject: 'matter',
    subjectLabel: '진로선택 《물질과 에너지》',
    title: '기체의 압력·부피·온도 법칙 (보일·샤를)',
    goal: '2D 탄성 충돌 물리 엔진으로 피스톤 위 추의 무게(압력), 가열 장치(절대 온도 K), 기체 몰수(n)를 조절하며 벽면 충돌 횟수와 부피 변화를 체험합니다.',
    tags: ['2D 탄성 충돌 엔진', '보일·샤를 법칙', '벽면 충돌 카운터'],
    subtitle: '실시간 기체 분자 2D 탄성 충돌 시뮬레이션 & 피스톤 평형',
    presets: [
      { label: '보일 법칙: 압력 2배 압축 (2.0 atm)', apply: (p) => Object.assign(p, { pressure: 2.0, tempK: 300, moles: 1.0 }) },
      { label: '샤를 법칙: 온도 2배 가열 (600 K)', apply: (p) => Object.assign(p, { pressure: 1.0, tempK: 600, moles: 1.0 }) },
      { label: '저온 고압 조건 (150 K, 3.0 atm)', apply: (p) => Object.assign(p, { pressure: 3.0, tempK: 150, moles: 1.0 }) }
    ],
    summary: [
      '온도와 몰수가 일정할 때 기체의 부피는 압력에 반비례합니다(보일 법칙: P<sub>1</sub>V<sub>1</sub> = P<sub>2</sub>V<sub>2</sub>). 부피가 줄어들면 단위 면적당 벽면 충돌 횟수가 늘어납니다.',
      '압력과 몰수가 일정할 때 기체의 부피는 절대 온도(K = ℃ + 273)에 비례합니다(샤를 법칙: V<sub>1</sub>/T<sub>1</sub> = V<sub>2</sub>/T<sub>2</sub>).',
      '기체 분자의 평균 운동 에너지는 기체의 종류와 무관하게 오직 절대 온도(T)에만 비례합니다.'
    ],
    quizzes: [
      {
        q: '온도가 일정할 때 피스톤 위 추를 올려 기체에 가해지는 압력을 2배로 만들면 부피는 어떻게 변하나요?',
        options: ['2배로 커진다', '1/2배로 줄어든다', '변하지 않는다'],
        answer: 1,
        exp: '보일 법칙에 의해 온도가 일정할 때 기체의 부피는 압력에 반비례하므로 압력이 2배가 되면 부피는 절반(1/2)이 됩니다.'
      },
      {
        q: '압력이 일정할 때 27℃(300 K)인 기체의 부피를 2배로 늘리려면 온도를 몇 ℃로 높여야 하나요?',
        options: ['54℃', '300℃', '327℃'],
        answer: 2,
        exp: '기체의 부피는 절대 온도(K)에 비례하므로 300 K의 2배인 600 K, 즉 섭씨 600 - 273 = 327℃로 높여야 합니다.'
      },
      {
        q: '실린더 속 기체를 가열하여 온도를 높였을 때 분자 운동에 대한 설명으로 옳은 것은?',
        options: ['분자 자체의 크기가 커진다', '분자의 평균 운동 속도가 빨라져 벽면과 더 강하게 충돌한다', '분자 수가 증가한다'],
        answer: 1,
        exp: '온도가 올라가면 기체 분자의 평균 운동 에너지가 커져 더 빠르게 움직이며 피스톤을 밀어 올립니다.'
      }
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><rect x="42" y="16" width="36" height="42" rx="2" stroke="#4338CA" stroke-width="1.5"/><rect x="42" y="28" width="36" height="5" fill="#4338CA"/><rect x="52" y="14" width="16" height="8" rx="1" fill="#EEF2FF" stroke="#4338CA"/><circle cx="52" cy="44" r="2.3" fill="#4338CA"/><circle cx="67" cy="50" r="2.3" fill="#4338CA"/></svg>`
  },
  // === 진로선택 《화학 반응의 세계》 ===
  {
    id: 'redox-metal',
    status: 'ready',
    code: '화반세 Ⅰ-1',
    subject: 'reaction',
    subjectLabel: '진로선택 《화학 반응의 세계》',
    title: '산화·환원 반응과 금속의 반응성',
    goal: '금속판(Mg, Zn, Fe, Cu, Ag)과 수용액(HCl, CuSO₄, AgNO₃ 등)을 조합하고 반응 진행도를 조절해 수용액 색 변화, 금속 석출, 전자 이동과 전체 양이온 수 변화를 관찰합니다.',
    tags: ['금속 5종 × 용액 5종', '전자 이동 확대경', '전체 양이온 수 비교'],
    subtitle: '비커 거시적 변화, 금속 표면 전자 이동 확대경 및 반쪽 반응식 분석',
    presets: [
      { label: '아연(Zn) + 황산 구리(CuSO₄)', apply: (p) => Object.assign(p, { metal: 'Zn', sol: 'CuSO4', progress: 100 }) },
      { label: '구리(Cu) + 질산 은(AgNO₃) (양이온 수 감소)', apply: (p) => Object.assign(p, { metal: 'Cu', sol: 'AgNO3', progress: 100 }) },
      { label: '마그네슘(Mg) + 묽은 염산(HCl) 수소 발생', apply: (p) => Object.assign(p, { metal: 'Mg', sol: 'HCl', progress: 100 }) }
    ],
    summary: [
      '금속의 반응성(산화되기 쉬운 정도)은 Mg &gt; Zn &gt; Fe &gt; (H) &gt; Cu &gt; Ag 순이며, 반응성이 큰 금속판이 작은 금속 이온을 환원시킵니다.',
      '산화와 환원은 항상 동시에 일어나며, 산화되는 금속이 잃은 전자의 총수와 환원되는 이온이 얻은 전자의 총수는 항상 같습니다.',
      '이온의 전하량이 다를 때(예: Cu + 2Ag<sup>+</sup> → Cu<sup>2+</sup> + 2Ag)는 전하량 균형 때문에 반응이 진행될수록 수용액 속 전체 양이온 수가 감소합니다.'
    ],
    quizzes: [
      {
        q: '푸른색 황산 구리(Ⅱ)(CuSO<sub>4</sub>) 수용액에 아연(Zn) 판을 넣었을 때 나타나는 현상으로 옳은 것은?',
        options: ['아연판 표면에 붉은색 구리가 석출되고 용액의 푸른색이 옅어진다', '구리 이온이 증가해 푸른색이 더 진해진다', '반응이 일어나지 않는다'],
        answer: 0,
        exp: 'Zn이 Cu보다 반응성이 크므로 Zn은 Zn<sup>2+</sup>으로 녹아 나오고 Cu<sup>2+</sup>이 붉은색 Cu로 석출되어 푸른색이 옅어집니다.'
      },
      {
        q: '질산 은(AgNO<sub>3</sub>) 수용액에 구리(Cu) 줄을 넣었을 때 용액 속 전체 양이온 수는 어떻게 변하나요?',
        options: ['증가한다', '감소한다', '변하지 않는다'],
        answer: 1,
        exp: 'Cu<sup>2+</sup> 1개가 녹아 나올 때 Ag<sup>+</sup> 2개가 은으로 석출되므로 전체 양이온 수는 감소합니다.'
      },
      {
        q: '다음 중 묽은 염산(HCl)에 넣었을 때 수소 기체(H<sub>2</sub>)가 발생하지 않는 금속은?',
        options: ['마그네슘 (Mg)', '아연 (Zn)', '구리 (Cu)'],
        answer: 2,
        exp: '구리(Cu)는 수소(H)보다 반응성이 작으므로 묽은 염산과 반응하여 수소 기체를 발생시키지 못합니다.'
      }
    ],
    svgPreview: `<svg viewBox="0 0 120 70" class="w-full h-20" fill="none"><path d="M36 16v36a4 4 0 0 0 4 4h40a4 4 0 0 0 4-4V16" stroke="#64748B" stroke-width="1.5"/><path d="M36 30h48v22a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V30z" fill="#BE185D" fill-opacity="0.15"/><rect x="55" y="12" width="10" height="36" rx="1" fill="#E2E8F0" stroke="#334155"/><circle cx="78" cy="33" r="2.5" fill="#BE185D"/></svg>`
  },

  // === 다음 단계 채울 단원 (준비 중 로드맵 19종) ===
  {
    id: 'chem-2-4', status: 'planned', code: '화학 Ⅱ-4', subject: 'general', subjectLabel: '일반선택 《화학》',
    title: '화학 결합과 전기 분해 (물·용융 염화 나트륨)',
    goal: '물(H₂O)과 용융 염화 나트륨(NaCl)의 전기 분해 실험을 통해 화학 결합에 전자가 관여함을 추론합니다.',
    plan: '(+)극과 (-)극에서 발생하는 기체 포집량(2:1)과 전원 장치 전자 이동을 애니메이션으로 구현 예정입니다.'
  },
  {
    id: 'chem-3-5', status: 'planned', code: '화학 Ⅲ-5', subject: 'general', subjectLabel: '일반선택 《화학》',
    title: '전기 음성도와 쌍극자 모멘트 벡터 합',
    goal: '결합의 극성과 분자 구조의 대칭성을 종합하여 극성 분자와 무극성 분자를 구별합니다.',
    plan: '원자별 전기 음성도 차이에 따른 결합 쌍극자 화살표와 알짜 쌍극자 모멘트 벡터 합산기를 구현 예정입니다.'
  },
  {
    id: 'chem-3-6', status: 'planned', code: '화학 Ⅲ-6', subject: 'general', subjectLabel: '일반선택 《화학》',
    title: '전자쌍 반발 이론(VSEPR)과 분자 구조',
    goal: '공유 전자쌍과 비공유 전자쌍의 반발력 크기를 비교하여 직선형, 평면 삼각형, 정사면체, 삼각뿔, 굽은형 구조를 예측합니다.',
    plan: '전자쌍 수를 선택하면 결합각(180°, 120°, 109.5°, 107°, 104.5°)이 자동 조정되는 3D 회전 뷰어를 구현 예정입니다.'
  },
  {
    id: 'chem-4-7', status: 'planned', code: '화학 Ⅳ-7', subject: 'general', subjectLabel: '일반선택 《화학》',
    title: '가역 반응과 동적 평형 상태',
    goal: '밀폐 용기 속 물의 증발과 응축 속도가 같아지는 동적 평형 상태를 입자 수준에서 설명합니다.',
    plan: '시간에 따른 증발 속도 vs 응축 속도 그래프와 액체·기체 분자 출입 애니메이션을 구현 예정입니다.'
  },
  {
    id: 'chem-4-8', status: 'planned', code: '화학 Ⅳ-8', subject: 'general', subjectLabel: '일반선택 《화학》',
    title: '농도·압력·온도와 화학 평형 이동 (르샤틀리에)',
    goal: '평형 상태의 반응계에 농도, 압력, 온도 변화를 가할 때 정반응·역반응 우세 방향을 예측합니다.',
    plan: '적갈색 NO₂ ⇄ 무색 N₂O₄ 주사기 압력·온도 변화에 따른 색 농도 변화를 실시간 구현 예정입니다.'
  },
  {
    id: 'chem-4-11', status: 'planned', code: '화학 Ⅳ-11', subject: 'general', subjectLabel: '일반선택 《화학》',
    title: '용액의 몰농도(M)와 표준 용액 제조',
    goal: '부피 플라스크를 이용해 원하는 몰농도의 수용액을 제조하고 희석 과정의 용질 몰수 보존을 계산합니다.',
    plan: '전자저울 시료 계량 → 비커 용해 → 250mL 부피 플라스크 표선 맞추기 실습 과정을 구현 예정입니다.'
  },
  {
    id: 'mat-1-2', status: 'planned', code: '물·에 Ⅰ-2', subject: 'matter', subjectLabel: '진로선택 《물질과 에너지》',
    title: '혼합 기체와 돌턴의 부분 압력 법칙',
    goal: '콕으로 연결된 두 플라스크의 기체를 혼합할 때 각 기체의 부분 압력과 전체 압력을 계산합니다.',
    plan: '밸브 개폐 애니메이션과 몰 분율에 따른 부분 압력 분담 게이지를 구현 예정입니다.'
  },
  {
    id: 'mat-1-3', status: 'planned', code: '물·에 Ⅰ-3', subject: 'matter', subjectLabel: '진로선택 《물질과 에너지》',
    title: '분자 간 상호 작용과 증기 압력·끓는점',
    goal: '분산력, 쌍극자-쌍극자 힘, 수소 결합의 세기에 따른 증기 압력 곡선과 기준 끓는점을 비교합니다.',
    plan: '다이에틸 에터·에탄올·물의 증기 압력 곡선 및 외부 압력(높은 산) 변화에 따른 끓는점 변화를 구현 예정입니다.'
  },
  {
    id: 'mat-1-4', status: 'planned', code: '물·에 Ⅰ-4', subject: 'matter', subjectLabel: '진로선택 《물질과 에너지》',
    title: '물의 수소 결합과 얼음의 육각 결정 구조',
    goal: '물 분자의 수소 결합으로 인해 얼음이 물보다 밀도가 작고 비열이 큰 이유를 구조적으로 설명합니다.',
    plan: '액체 물과 육각형 빈 공간을 가진 얼음 결정 격자의 밀도 비교 뷰어를 구현 예정입니다.'
  },
  {
    id: 'mat-1-5', status: 'planned', code: '물·에 Ⅰ-5', subject: 'matter', subjectLabel: '진로선택 《물질과 에너지》',
    title: '묽은 용액의 총괄성 (끓는점 오름·삼투압)',
    goal: '비휘발성 용질의 몰랄 농도에 비례하는 증기 압력 내림, 끓는점 오름, 어는점 내림, 삼투압을 탐구합니다.',
    plan: '반투막을 사이에 둔 용매 이동과 U자관 높이 차(삼투압) 애니메이션을 구현 예정입니다.'
  },
  {
    id: 'mat-2-6', status: 'planned', code: '물·에 Ⅱ-6', subject: 'matter', subjectLabel: '진로선택 《물질과 에너지》',
    title: '반응 엔탈피(ΔH)와 헤스 법칙',
    goal: '열량계 실험을 통해 반응열을 측정하고, 엔탈피 상태 함수 성질을 이용해 반응 엔탈피를 합산합니다.',
    plan: '간이 열량계 온도 변화 측정과 엔탈피 에너지 계단 다이어그램 조립기를 구현 예정입니다.'
  },
  {
    id: 'mat-2-7', status: 'planned', code: '물·에 Ⅱ-7', subject: 'matter', subjectLabel: '진로선택 《물질과 에너지》',
    title: '엔트로피(ΔS)와 깁스 자유 에너지(ΔG) 자발성',
    goal: '엔탈피 변화와 엔트로피 변화, 온도에 따른 반응의 자발성(ΔG = ΔH - TΔS &lt; 0)을 판별합니다.',
    plan: 'ΔH와 ΔS 부호 4가지 조합에 따른 온도 구간별 자발성 신호등 판별기를 구현 예정입니다.'
  },
  {
    id: 'mat-3-8', status: 'planned', code: '물·에 Ⅲ-8', subject: 'matter', subjectLabel: '진로선택 《물질과 에너지》',
    title: '활성화 에너지(Ea)와 촉매의 역할',
    goal: '반응 경로에 따른 에너지 장벽과 정촉매·부촉매 사용 시 활성화 에너지 변화를 비교합니다.',
    plan: '맥스웰-볼츠만 분자 운동 에너지 분포 곡선과 활성화 에너지 문턱값 연동을 구현 예정입니다.'
  },
  {
    id: 'mat-3-9', status: 'planned', code: '물·에 Ⅲ-9', subject: 'matter', subjectLabel: '진로선택 《물질과 에너지》',
    title: '반응 속도식과 반감기 (0·1·2차 반응)',
    goal: '반응물 농도와 반감기 변화를 분석하여 0차, 1차, 2차 반응 차수와 속도 상수를 결정합니다.',
    plan: '시간에 따른 농도 감쇠 곡선과 반감기 일정 여부 비교 그래프를 구현 예정입니다.'
  },
  {
    id: 'rxn-1-2', status: 'planned', code: '화반세 Ⅰ-2', subject: 'reaction', subjectLabel: '진로선택 《화학 반응의 세계》',
    title: '산화수 규칙과 산화·환원 반응식 균형 맞추기',
    goal: '화합물 속 각 원자의 산화수를 결정하고 증가·감소한 산화수 총합을 일치시켜 반응식 계수를 완성합니다.',
    plan: '화학식 속 원소별 산화수 자동 계산기와 단계별 계수 균형 연습기를 구현 예정입니다.'
  },
  {
    id: 'rxn-2-3', status: 'planned', code: '화반세 Ⅱ-3', subject: 'reaction', subjectLabel: '진로선택 《화학 반응의 세계》',
    title: '화학 전지의 원리와 염다리 (다니엘 전지)',
    goal: '두 금속의 반응성 차이를 이용한 갈바니 전지에서 전자 이동 방향, 염다리 이온 이동, 표준 전지 전위를 이해합니다.',
    plan: 'Zn-Cu 다니엘 전지 두 비커와 염다리 이온 이동, 전압계 수치 연동을 구현 예정입니다.'
  },
  {
    id: 'rxn-2-4', status: 'planned', code: '화반세 Ⅱ-4', subject: 'reaction', subjectLabel: '진로선택 《화학 반응의 세계》',
    title: '수용액의 전기 분해 (CuSO₄ · NaCl 수용액)',
    goal: '수용액 속 이온과 물 분자의 환원·산화 경향을 비교하여 각 전극에서 생성되는 물질을 예측합니다.',
    plan: '전극 주변 페놀프탈레인 색 변화와 석출 금속·발생 기체 비교 실험을 구현 예정입니다.'
  },
  {
    id: 'rxn-2-5', status: 'planned', code: '화반세 Ⅱ-5', subject: 'reaction', subjectLabel: '진로선택 《화학 반응의 세계》',
    title: '철의 부식 조건과 음극화 보호 원리',
    goal: '물과 산소가 철의 부식에 미치는 영향을 확인하고, 아연 도금과 주석 도금의 부식 방지 차이를 비교합니다.',
    plan: '철판에 흠집이 났을 때 Zn 부착(희생 양극) vs Sn 부착 시 부식 속도 차이를 구현 예정입니다.'
  },
  {
    id: 'rxn-3-6', status: 'planned', code: '화반세 Ⅲ-6', subject: 'reaction', subjectLabel: '진로선택 《화학 반응의 세계》',
    title: '탄소 화합물의 작용기와 구조 이성질체',
    goal: '탄화수소 골격과 주요 작용기(-OH, -CHO, -COOH, -COO-)의 구조적 특징과 성질을 분류합니다.',
    plan: '작용기 블록 조립기와 에스터화 반응(아스피린 합성) 구조 뷰어를 구현 예정입니다.'
  }
];

// sims/ 폴더에 모듈이 있는 단원은 '준비 중'에서 '실험 가능'으로 바꾸고 모듈의 설명·퀴즈를 붙입니다.
CURRICULUM_UNITS.forEach((u, i) => {
  const mod = SIM_BY_ID[u.id];
  if (!mod) return;
  const m = mod.meta;
  CURRICULUM_UNITS[i] = {
    ...u,
    status: 'ready',
    tags: m.tags,
    subtitle: m.subtitle,
    summary: m.summary,
    quizzes: m.quizzes,
    svgPreview: m.svgPreview,
    presets: m.presets.map((pr) => ({ label: pr.label, apply: (p) => Object.assign(p, pr.values) })),
  };
});

const READY_SIMS = CURRICULUM_UNITS.filter(u => u.status === 'ready');

export {
  CURRICULUM_UNITS,
  READY_SIMS,
};
