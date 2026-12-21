// ---------------------------------------------------------
// 2. 단일 글로벌 AnimationManager (루프 중첩 및 0x0 캔버스 방지)
// ---------------------------------------------------------
const AnimationManager = {
  rafId: null,
  activeId: null,
  callback: null,
  lastTime: 0,

  start(simId, drawFn) {
    this.stop();
    this.activeId = simId;
    this.callback = drawFn;
    this.lastTime = performance.now();
    const loop = (now) => {
      if (this.activeId !== simId || !this.callback) return;
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      try {
        this.callback(dt, now / 1000);
      } catch (err) {
        // DOM 전환 중 일시적 참조 오류 방지
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  },

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.activeId = null;
    this.callback = null;
  }
};

// 고해상도 DPR 캔버스 크기 동기화 헬퍼
function setupHiDPICanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const parent = canvas.parentElement;
  if (!parent) return null;
  const rect = parent.getBoundingClientRect();
  const width = Math.max(280, Math.floor(rect.width));
  const height = Math.max(240, Math.floor(rect.height));
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

export { AnimationManager, setupHiDPICanvas };
