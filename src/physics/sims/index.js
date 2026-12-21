import phys_1_1 from './phys-1-1.js';
import phys_1_2 from './phys-1-2.js';
import phys_1_3 from './phys-1-3.js';
import phys_1_4 from './phys-1-4.js';
import phys_1_5 from './phys-1-5.js';
import phys_2_6 from './phys-2-6.js';
import phys_2_7 from './phys-2-7.js';
import phys_2_8 from './phys-2-8.js';
import phys_2_9 from './phys-2-9.js';
import phys_3_10 from './phys-3-10.js';
import phys_3_11 from './phys-3-11.js';
import phys_3_12 from './phys-3-12.js';
import phys_3_13 from './phys-3-13.js';
import mech_1_1 from './mech-1-1.js';
import mech_1_2 from './mech-1-2.js';
import mech_1_3 from './mech-1-3.js';
import mech_2_4 from './mech-2-4.js';
import mech_3_5 from './mech-3-5.js';
import em_1_1 from './em-1-1.js';
import em_2_2 from './em-2-2.js';
import em_3_3 from './em-3-3.js';
import em_3_4 from './em-3-4.js';

// 물리 단원 모듈 목록 (교육과정 순서). 각 모듈은 defaults / meta / controls(p) / render(p, t)를 가집니다.
// 새 단원을 더하려면 같은 모양의 파일을 만들고 여기에 넣고, curriculum.js에 단원 정보를 적으면 됩니다.
const SIM_MODULES = [
  phys_1_1,
  phys_1_2,
  phys_1_3,
  phys_1_4,
  phys_1_5,
  phys_2_6,
  phys_2_7,
  phys_2_8,
  phys_2_9,
  phys_3_10,
  phys_3_11,
  phys_3_12,
  phys_3_13,
  mech_1_1,
  mech_1_2,
  mech_1_3,
  mech_2_4,
  mech_3_5,
  em_1_1,
  em_2_2,
  em_3_3,
  em_3_4,
];

export { SIM_MODULES };
