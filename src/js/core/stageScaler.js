import { STAGE_CONFIG } from '../config/defaults.js';

/**
 * Computes the uniform scale factor so a 1080x1920 stage fits cleanly
 * inside the available viewport container without distortion or cropping.
 */
export function computeStageFit(containerWidth, containerHeight, designWidth = STAGE_CONFIG.width, designHeight = STAGE_CONFIG.height) {
  const safeW = Math.max(1, containerWidth);
  const safeH = Math.max(1, containerHeight);
  const scale = Math.min(safeW / designWidth, safeH / designHeight);
  return {
    scale,
    width: Math.round(designWidth * scale),
    height: Math.round(designHeight * scale),
  };
}

/**
 * Attaches a ResizeObserver to keep the stage shell and inner 1080x1920
 * coordinate canvas crisply scaled on mobile orientation changes and resizes.
 */
export function createStageScaler({ viewportEl, shellEl, stageEl }) {
  if (!viewportEl || !shellEl || !stageEl) {
    throw new Error('Stage scaler requires viewportEl, shellEl, and stageEl.');
  }

  let currentScale = 1;

  function update() {
    const styles = getComputedStyle(viewportEl);
    const padX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
    const padY = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
    const availW = viewportEl.clientWidth - padX;
    const availH = viewportEl.clientHeight - padY;

    const fit = computeStageFit(availW, availH);
    currentScale = fit.scale;

    shellEl.style.width = `${fit.width}px`;
    shellEl.style.height = `${fit.height}px`;
    stageEl.style.transform = `scale(${fit.scale})`;
  }

  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
  if (observer) {
    observer.observe(viewportEl);
  }
  window.addEventListener('resize', update, { passive: true });
  window.addEventListener('orientationchange', update, { passive: true });

  update();

  return {
    update,
    getScale: () => currentScale,
    destroy() {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    },
  };
}
