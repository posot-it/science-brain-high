import { CURRICULUM_UNITS } from './data/curriculum.js';
import { SafeStorage } from './storage.js';
import { appState } from './state.js';

// ---------------------------------------------------------
// 11. 모달 제어 (준비 중 단원 가이드 & 포털 경로)
// ---------------------------------------------------------
function openSyllabusModal(id) {
  const u = CURRICULUM_UNITS.find(x => x.id === id);
  if (!u) return;
  document.getElementById('modal-syl-code').textContent = u.code;
  document.getElementById('modal-syl-title').textContent = u.title;
  document.getElementById('modal-syl-goal').textContent = u.goal;
  document.getElementById('modal-syl-plan').textContent = u.plan;
  document.getElementById('syllabus-modal').classList.remove('hidden');
}

function closeSyllabusModal() {
  document.getElementById('syllabus-modal').classList.add('hidden');
}

function openRoutesModal() {
  document.getElementById('routes-saved-msg').classList.add('hidden');
  document.getElementById('routes-modal').classList.remove('hidden');
}

function closeRoutesModal() {
  document.getElementById('routes-modal').classList.add('hidden');
}

function syncRoutesInputs() {
  document.getElementById('inp-route-hub').value = appState.routes.hub;
  document.getElementById('inp-route-phys').value = appState.routes.phys;
  document.getElementById('inp-route-bio').value = appState.routes.bio;
  document.getElementById('link-open-hub').href = appState.routes.hub;
}

function saveRoutesData() {
  appState.routes = {
    hub: document.getElementById('inp-route-hub').value.trim() || '../K-science/index.html',
    phys: document.getElementById('inp-route-phys').value.trim() || '../K-Phys/index.html',
    bio: document.getElementById('inp-route-bio').value.trim() || '../K-Bio/index.html'
  };
  SafeStorage.set('kchem_routes_v2', appState.routes);
  document.getElementById('link-open-hub').href = appState.routes.hub;
  document.getElementById('routes-saved-msg').classList.remove('hidden');
}

export {
  syncRoutesInputs,
  openRoutesModal,
  closeSyllabusModal,
  closeRoutesModal,
  saveRoutesData,
  openSyllabusModal,
};
