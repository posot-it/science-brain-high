import { SIM_BY_ID } from '../sims/index.js';
import { CHEM_UNITS } from './units.js';

// ---------------------------------------------------------
// 3. 교육과정 전체 데이터: units.js 목록 + sims/ 폴더의 실험 모듈
// ---------------------------------------------------------
// sims/ 폴더에 모듈이 있는 단원은 '준비 중'에서 '실험 가능'으로 바꾸고 모듈의 설명·퀴즈를 붙입니다.
const CURRICULUM_UNITS = CHEM_UNITS.map((u) => {
  const mod = SIM_BY_ID[u.id];
  if (!mod) return u;
  const m = mod.meta;
  return {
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
