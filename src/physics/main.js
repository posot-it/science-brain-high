import './styles.css';
import { startLabApp } from '../lab-kit/app.js';
import { PHYS_UNITS, PHYS_SUBJECTS } from './curriculum.js';
import { SIM_MODULES } from './sims/index.js';

// K-Phys Lab: 단원 목록(curriculum.js) + 단원 모듈(sims/)을 공통 실험실 앱에 넘깁니다.
startLabApp({
  units: PHYS_UNITS,
  modules: SIM_MODULES,
  subjects: PHYS_SUBJECTS,
  storagePrefix: 'kphys_v1',
});
