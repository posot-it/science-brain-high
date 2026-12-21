// ---------------------------------------------------------
// 1. 안전한 localStorage 유틸리티
// ---------------------------------------------------------
const SafeStorage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // 스토리지 제한 환경 무시
    }
  }
};

export { SafeStorage };
