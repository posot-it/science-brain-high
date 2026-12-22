// ---------------------------------------------------------
// K-science 포털이 보여 주는 단원 목록
// 세 실험실의 실제 단원 목록을 그대로 읽어 와서, 실험실에 단원을 더하면 포털에도 자동으로 나타납니다.
// (실험 모듈 코드는 읽지 않아 포털이 가볍게 유지됩니다.)
// ---------------------------------------------------------
import { CHEM_UNITS } from '../chemical/data/units.js';
import { PHYS_SUBJECTS, PHYS_UNITS } from '../physics/curriculum.js';
import { BIO_SUBJECTS, BIO_UNITS } from '../biology/curriculum.js';

// 실험실마다 '이해 완료' 체크를 저장하는 localStorage 키 (포털도 같은 값을 읽고 씁니다)
const DONE_KEYS = {
  chemistry: 'kchem_done_v2',
  physics: 'kphys_v1_done',
  biology: 'kbio_v1_done',
};

// '진로선택 《물질과 에너지》' → { courseType: '진로선택', book: '물질과 에너지' }
function splitLabel(label) {
  const m = /^(\S+)\s*《(.+)》$/.exec(label || '');
  return m ? { courseType: m[1], book: m[2] } : { courseType: '', book: label || '' };
}

function toModule(subjectId, u, label) {
  return {
    id: u.id,
    subjectId,
    ...splitLabel(label),
    unit: u.code,
    title: u.title,
    tags: u.tags || [],
    objective: u.goal,
  };
}

const CURRICULUM_MODULES = [
  ...CHEM_UNITS.map((u) => toModule('chemistry', u, u.subjectLabel)),
  ...PHYS_UNITS.map((u) => toModule('physics', u, PHYS_SUBJECTS[u.subject].label)),
  ...BIO_UNITS.map((u) => toModule('biology', u, BIO_SUBJECTS[u.subject].label)),
];

const UNIT_COUNT = {
  chemistry: CHEM_UNITS.length,
  physics: PHYS_UNITS.length,
  biology: BIO_UNITS.length,
};

function readDone() {
  return Object.values(DONE_KEYS).flatMap((key) => {
    try {
      const v = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  });
}

function writeDone(subjectId, ids) {
  try {
    localStorage.setItem(DONE_KEYS[subjectId], JSON.stringify(ids));
  } catch {
    // 저장이 막힌 환경은 무시
  }
}

export { CURRICULUM_MODULES, UNIT_COUNT, DONE_KEYS, readDone, writeDone };
