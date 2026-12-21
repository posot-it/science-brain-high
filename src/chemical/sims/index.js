import chem2_4 from './chem-2-4.js';
import chem3_5 from './chem-3-5.js';
import chem3_6 from './chem-3-6.js';
import chem4_7 from './chem-4-7.js';
import chem4_8 from './chem-4-8.js';
import chem4_11 from './chem-4-11.js';
import mat1_2 from './mat-1-2.js';
import mat1_3 from './mat-1-3.js';
import mat1_4 from './mat-1-4.js';
import mat1_5 from './mat-1-5.js';
import mat2_6 from './mat-2-6.js';
import mat2_7 from './mat-2-7.js';
import mat3_8 from './mat-3-8.js';
import mat3_9 from './mat-3-9.js';
import rxn1_2 from './rxn-1-2.js';
import rxn2_3 from './rxn-2-3.js';
import rxn2_4 from './rxn-2-4.js';
import rxn2_5 from './rxn-2-5.js';
import rxn3_6 from './rxn-3-6.js';

// 새로 연 단원 모듈 목록 (교육과정 순서). 각 모듈은 defaults / meta / controls(p) / render(p, t)를 가집니다.
// 새 단원을 더하려면 같은 모양의 파일을 만들고 여기에 넣으면 됩니다.
const SIM_MODULES = [
  chem2_4,
  chem3_5,
  chem3_6,
  chem4_7,
  chem4_8,
  chem4_11,
  mat1_2,
  mat1_3,
  mat1_4,
  mat1_5,
  mat2_6,
  mat2_7,
  mat3_8,
  mat3_9,
  rxn1_2,
  rxn2_3,
  rxn2_4,
  rxn2_5,
  rxn3_6,
];

const SIM_BY_ID = Object.fromEntries(SIM_MODULES.map((m) => [m.id, m]));

export { SIM_MODULES, SIM_BY_ID };
