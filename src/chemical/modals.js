import { CURRICULUM_UNITS } from './data/curriculum.js';

// ---------------------------------------------------------
// 11. 모달 제어 (준비 중 단원 가이드)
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

export {
  closeSyllabusModal,
  openSyllabusModal,
};
