import './styles.css';
import { startLabApp } from '../lab-kit/app.js';
import { BIO_UNITS, BIO_SUBJECTS } from './curriculum.js';
import { SIM_MODULES } from './sims/index.js';

// K-Bio Lab: 단원 목록(curriculum.js) + 단원 모듈(sims/)을 공통 실험실 앱에 넘깁니다.
startLabApp({
  units: BIO_UNITS,
  modules: SIM_MODULES,
  subjects: BIO_SUBJECTS,
  storagePrefix: 'kbio_v1',
  accent: 'emerald',
});
