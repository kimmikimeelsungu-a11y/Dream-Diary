/**
 * Lightweight delegated pointer-origin light ripple for all glossy Dream Diary buttons.
 * Uses pure GPU-composited transform + opacity animation and respects reduced motion.
 */
const BUTTON_SELECTOR =
  '.dream-btn-primary, .dream-btn-secondary, .dream-btn-glass, .sector-cta-btn';

export function attachGlossyButtonRipples(): () => void {
  if (typeof document === 'undefined') return () => {};

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = reducedMotionQuery.matches;
  const onMotionChange = (e: MediaQueryListEvent) => {
    isReducedMotion = e.matches;
  };
  reducedMotionQuery.addEventListener('change', onMotionChange);

  const handlePointerDown = (event: PointerEvent) => {
    if (isReducedMotion) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLElement>(BUTTON_SELECTOR);
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.9;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const ripple = document.createElement('span');
    ripple.className = 'dream-btn-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2}px;top:${y - size / 2}px;`;

    btn.appendChild(ripple);
    window.setTimeout(() => {
      ripple.remove();
    }, 620);
  };

  document.addEventListener('pointerdown', handlePointerDown, { passive: true });
  return () => {
    document.removeEventListener('pointerdown', handlePointerDown);
    reducedMotionQuery.removeEventListener('change', onMotionChange);
  };
}
