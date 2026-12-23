import {
  ACESFilmicToneMapping,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
  type Camera,
} from "three";

export interface Stage {
  scene: Scene;
  renderer: WebGLRenderer;
  reducedMotion: boolean;
  /** 動きを減らす設定の時など、ループが止まっている間に描き直す */
  invalidate: () => void;
  dispose: () => void;
}

interface StageOptions {
  container: HTMLElement;
  camera: Camera;
  onFrame: (dt: number, time: number) => void;
  onResize: (width: number, height: number) => void;
}

/** 目標値へ滑らかに近づける。dt が大きいと即座に到達する */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return target + (current - target) * Math.exp(-lambda * dt);
}

/**
 * WebGLの下準備。画面外・タブ非表示の間は描画を止め、電池を使わない。
 * WebGLが使えない端末では null を返す。
 */
export function createStage({ container, camera, onFrame, onResize }: StageOptions): Stage | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new Scene();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = false;
  let disposed = false;

  const draw = (dt: number) => {
    onFrame(dt, time);
    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    time += dt;
    draw(dt);
    raf = requestAnimationFrame(loop);
  };

  const sync = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (!disposed && !reducedMotion && onScreen && !document.hidden) {
      raf = requestAnimationFrame(loop);
    }
  };

  const invalidate = () => {
    // dt を大きく渡し、途中の動きを省いて最終状態を1枚だけ描く
    if (!disposed && reducedMotion) draw(100);
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h);
    onResize(w, h);
    if (reducedMotion) invalidate();
    else draw(0);
  });
  resize.observe(container);

  const intersection = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  intersection.observe(container);
  document.addEventListener("visibilitychange", sync);

  return {
    scene,
    renderer,
    reducedMotion,
    invalidate,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", sync);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
