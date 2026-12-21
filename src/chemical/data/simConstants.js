// ---------------------------------------------------------
// 8. 시뮬레이션별 상수 테이블
// ---------------------------------------------------------
const GAS_TABLE = {
  H2:   { name: '수소', html: 'H<sub>2</sub>', plain: 'H₂', mw: 2, atomsPerMol: 2, color: '#0F766E' },
  CH4:  { name: '메테인', html: 'CH<sub>4</sub>', plain: 'CH₄', mw: 16, atomsPerMol: 5, color: '#0369A1' },
  O2:   { name: '산소', html: 'O<sub>2</sub>', plain: 'O₂', mw: 32, atomsPerMol: 2, color: '#DC2626' },
  CO2:  { name: '이산화 탄소', html: 'CO<sub>2</sub>', plain: 'CO₂', mw: 44, atomsPerMol: 3, color: '#4338CA' },
  C3H8: { name: '프로페인', html: 'C<sub>3</sub>H<sub>8</sub>', plain: 'C₃H₈', mw: 44, atomsPerMol: 11, color: '#B45309' }
};

const BOHR_20 = [
  null,
  { z: 1, sym: 'H', name: '수소', shells: [1], ion: 'H⁺' },
  { z: 2, sym: 'He', name: '헬륨', shells: [2], ion: '비활성 기체' },
  { z: 3, sym: 'Li', name: '리튬', shells: [2, 1], ion: 'Li⁺ (전자 1개 잃음)' },
  { z: 4, sym: 'Be', name: '베릴륨', shells: [2, 2], ion: 'Be²⁺ (전자 2개 잃음)' },
  { z: 5, sym: 'B', name: '붕소', shells: [2, 3], ion: '공유 결합 선호' },
  { z: 6, sym: 'C', name: '탄소', shells: [2, 4], ion: '공유 결합 (최대 4쌍)' },
  { z: 7, sym: 'N', name: '질소', shells: [2, 5], ion: 'N³⁻ / 공유 3쌍' },
  { z: 8, sym: 'O', name: '산소', shells: [2, 6], ion: 'O²⁻ (전자 2개 얻음)' },
  { z: 9, sym: 'F', name: '플루오린', shells: [2, 7], ion: 'F⁻ (전자 1개 얻음)' },
  { z: 10, sym: 'Ne', name: '네온', shells: [2, 8], ion: '비활성 기체 (옥텟 완성)' },
  { z: 11, sym: 'Na', name: '나트륨', shells: [2, 8, 1], ion: 'Na⁺ (전자 1개 잃음)' },
  { z: 12, sym: 'Mg', name: '마그네슘', shells: [2, 8, 2], ion: 'Mg²⁺ (전자 2개 잃음)' },
  { z: 13, sym: 'Al', name: '알루미늄', shells: [2, 8, 3], ion: 'Al³⁺ (전자 3개 잃음)' },
  { z: 14, sym: 'Si', name: '규소', shells: [2, 8, 4], ion: '공유 결합 (최대 4쌍)' },
  { z: 15, sym: 'P', name: '인', shells: [2, 8, 5], ion: 'P³⁻ / 공유 3쌍' },
  { z: 16, sym: 'S', name: '황', shells: [2, 8, 6], ion: 'S²⁻ (전자 2개 얻음)' },
  { z: 17, sym: 'Cl', name: '염소', shells: [2, 8, 7], ion: 'Cl⁻ (전자 1개 얻음)' },
  { z: 18, sym: 'Ar', name: '아르곤', shells: [2, 8, 8], ion: '비활성 기체 (옥텟 완성)' },
  { z: 19, sym: 'K', name: '칼륨', shells: [2, 8, 8, 1], ion: 'K⁺ (전자 1개 잃음)' },
  { z: 20, sym: 'Ca', name: '칼슘', shells: [2, 8, 8, 2], ion: 'Ca²⁺ (전자 2개 잃음)' }
];

const PH_SOLUTIONS = {
  hcl:      { name: '묽은 염산 (HCl)', basePh: 1.0, kind: 'acid', hint: '강산성 수용액' },
  vinegar:  { name: '식초 (CH₃COOH)', basePh: 3.0, kind: 'acid', hint: '약산성 아세트산' },
  sparkling:{ name: '탄산수 (H₂CO₃)', basePh: 4.5, kind: 'acid', hint: '이산화 탄소가 녹은 약산' },
  water:    { name: '증류수 (H₂O)', basePh: 7.0, kind: 'neutral', hint: '순수한 중성 물' },
  baking:   { name: '베이킹소다수', basePh: 8.5, kind: 'base', hint: '약염기성 탄산수소 나트륨' },
  ammonia:  { name: '암모니아수 (NH₃)', basePh: 11.0, kind: 'base', hint: '약염기성 수용액' },
  naoh:     { name: '수산화 나트륨 (NaOH)', basePh: 13.0, kind: 'base', hint: '강염기성 수용액' },
  mysteryA: { name: '미지 시료 A (정체 숨김)', basePh: 2.0, kind: 'acid', hint: '지시약 색으로 액성을 추리해 보세요!' },
  mysteryB: { name: '미지 시료 B (정체 숨김)', basePh: 11.5, kind: 'base', hint: '지시약 색으로 액성을 추리해 보세요!' }
};

const REDOX_METALS = {
  Mg: { name: '마그네슘 (Mg)', rank: 5, ion: 'Mg²⁺', charge: 2, plate: '#94A3B8', halfOx: 'Mg → Mg²⁺ + 2e⁻' },
  Zn: { name: '아연 (Zn)', rank: 4, ion: 'Zn²⁺', charge: 2, plate: '#64748B', halfOx: 'Zn → Zn²⁺ + 2e⁻' },
  Fe: { name: '철 (Fe)', rank: 3, ion: 'Fe²⁺', charge: 2, plate: '#475569', halfOx: 'Fe → Fe²⁺ + 2e⁻' },
  Cu: { name: '구리 (Cu)', rank: 1, ion: 'Cu²⁺', charge: 2, plate: '#B45309', halfOx: 'Cu → Cu²⁺ + 2e⁻' },
  Ag: { name: '은 (Ag)', rank: 0, ion: 'Ag⁺', charge: 1, plate: '#CBD5E1', halfOx: 'Ag → Ag⁺ + e⁻' }
};

const REDOX_SOLS = {
  HCl:   { name: '묽은 염산 (HCl)', target: 'H', rank: 2, ion: 'H⁺', charge: 1, c0: 'rgba(148,163,184,0.16)', c1: 'rgba(148,163,184,0.16)', desc: '수소 기체(H₂) 기포 발생', deposit: '#FFFFFF', isGas: true, halfRed: '2H⁺ + 2e⁻ → H₂↑' },
  CuSO4: { name: '황산 구리(Ⅱ) (CuSO₄)', target: 'Cu', rank: 1, ion: 'Cu²⁺', charge: 2, c0: 'rgba(37,99,235,0.34)', c1: 'rgba(37,99,235,0.06)', desc: '붉은색 구리(Cu) 금속 석출', deposit: '#B45309', isGas: false, halfRed: 'Cu²⁺ + 2e⁻ → Cu' },
  AgNO3: { name: '질산 은 (AgNO₃)', target: 'Ag', rank: 0, ion: 'Ag⁺', charge: 1, c0: 'rgba(148,163,184,0.16)', c1: 'rgba(148,163,184,0.16)', desc: '은백색 은(Ag) 결정 석출', deposit: '#E2E8F0', isGas: false, halfRed: 'Ag⁺ + e⁻ → Ag' },
  ZnSO4: { name: '황산 아연 (ZnSO₄)', target: 'Zn', rank: 4, ion: 'Zn²⁺', charge: 2, c0: 'rgba(148,163,184,0.16)', c1: 'rgba(148,163,184,0.16)', desc: '은백색 아연(Zn) 석출', deposit: '#64748B', isGas: false, halfRed: 'Zn²⁺ + 2e⁻ → Zn' },
  FeSO4: { name: '황산 철(Ⅱ) (FeSO₄)', target: 'Fe', rank: 3, ion: 'Fe²⁺', charge: 2, c0: 'rgba(16,185,129,0.22)', c1: 'rgba(148,163,184,0.12)', desc: '연녹색 옅어지며 철(Fe) 석출', deposit: '#475569', isGas: false, halfRed: 'Fe²⁺ + 2e⁻ → Fe' }
};

export {
  GAS_TABLE,
  BOHR_20,
  PH_SOLUTIONS,
  REDOX_METALS,
  REDOX_SOLS,
};
