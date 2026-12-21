import { SafeStorage } from '../lab-kit/storage.js';
import { SIM_MODULES } from './sims/index.js';

// ---------------------------------------------------------
// 4. 전역 상태 관리
// ---------------------------------------------------------
let appState = {
  theme: SafeStorage.get('kchem_theme_v2', 'light'),
  completedIds: SafeStorage.get('kchem_done_v2', []),
  subjectFilter: 'all',
  searchQuery: '',
  activeSimId: null,
  predictMode: false,
  quizSelections: {},

  // 7개 시뮬레이션 개별 파라미터
  params: {
    'mol-gas': { tempMode: 0, inputMode: 'mass', gasA: 'H2', valA: 2, gasB: 'CO2', valB: 44 },
    'limiting-reagent': { rxnKey: 'NH3', initA: 2, initB: 6, progress: 100, playing: false },
    'chemical-bond': { tab: 'atom', z: 11, pair: 'NaCl', dist: 15 },
    'acid-base-indicator': { solKey: 'hcl', dilution: 1, activeInd: 'btb' },
    'neutralization': { naohVol: 0 },
    'gas-laws': { pressure: 1.0, tempK: 300, moles: 1.0 },
    'redox-metal': { metal: 'Zn', sol: 'CuSO4', progress: 100 },
    // sims/ 폴더의 새 단원 기본값
    ...Object.fromEntries(SIM_MODULES.map((m) => [m.id, { ...m.defaults }])),
  }
};

export { appState };
