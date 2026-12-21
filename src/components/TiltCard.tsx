import { useEffect, useRef } from 'react';
import type { ReactNode, PointerEvent, CSSProperties } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  borderColor?: string;
  conicGradient?: string;
  maxTilt?: number;
}

export function TiltCard({
  children,
  className = '',
  glowColor = 'rgba(72, 229, 255, 0.22)',
  borderColor = 'rgba(112, 224, 255, 0.28)',
  conicGradient,
  maxTilt = 6.5,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const topRimRef = useRef<HTMLDivElement | null>(null);

  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const reducedMotionRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    const invalidate = () => {
      rectRef.current = null;
    };
    mq.addEventListener('change', onChange);
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    return () => {
      cancelAnimationFrame(rafRef.current);
      mq.removeEventListener('change', onChange);
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
    };
  }, []);

  const applyTiltFrame = () => {
    rafRef.current = 0;
    const el = cardRef.current;
    if (!el) return;

    const rect = rectRef.current ?? (rectRef.current = el.getBoundingClientRect());
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const localX = Math.max(0, Math.min(w, pointerPosRef.current.x - rect.left));
    const localY = Math.max(0, Math.min(h, pointerPosRef.current.y - rect.top));
    const px = localX / w;
    const py = localY / h;

    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;

    el.style.transform = `perspective(1040px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, -6px, 0)`;

    if (glowRef.current) {
      glowRef.current.style.opacity = '1';
      glowRef.current.style.transform = `translate3d(${localX.toFixed(1)}px, ${localY.toFixed(1)}px, 0)`;
    }

    if (glareRef.current) {
      const angle = 28 + (px - 0.5) * 32;
      const shiftX = (px - 0.5) * 32;
      const shiftY = (py - 0.5) * 20;
      glareRef.current.style.opacity = '0.9';
      glareRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}%, ${shiftY.toFixed(1)}%, 0) rotate(${angle.toFixed(1)}deg)`;
    }

    if (topRimRef.current) {
      topRimRef.current.style.opacity = '1';
      topRimRef.current.style.transform = `translate3d(${localX.toFixed(1)}px, 0, 0)`;
    }
  };

  const handlePointerEnter = () => {
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
    if (glowRef.current) glowRef.current.style.willChange = 'transform, opacity';
    if (glareRef.current) glareRef.current.style.willChange = 'transform, opacity';
    if (topRimRef.current) topRimRef.current.style.willChange = 'transform, opacity';
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || reducedMotionRef.current) return;
    pointerPosRef.current.x = e.clientX;
    pointerPosRef.current.y = e.clientY;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(applyTiltFrame);
    }
  };

  const handlePointerLeave = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    rectRef.current = null;
    const el = cardRef.current;
    if (el) {
      el.style.transform =
        'perspective(1040px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
      glowRef.current.style.willChange = 'auto';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
      glareRef.current.style.willChange = 'auto';
    }
    if (topRimRef.current) {
      topRimRef.current.style.opacity = '0';
      topRimRef.current.style.willChange = 'auto';
    }
  };

  const customStyle: CSSProperties & { '--card-conic'?: string } = {
    borderColor,
    transformStyle: 'preserve-3d',
    backfaceVisibility: 'hidden',
  };
  if (conicGradient) {
    customStyle['--card-conic'] = conicGradient;
  }

  return (
    <div
      ref={cardRef}
      data-interactive="true"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`glow-border-frame relative rounded-2xl transition-transform duration-250 ease-out active:scale-[0.992] sm:active:scale-100 ${className}`}
      style={customStyle}
    >
      {/* Clipped GPU-composited optical-glass reflection layers (zero gradient repaints on pointer move) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
      >
        {/* Dynamic pointer-following subsurface scatter glow */}
        <div
          ref={glowRef}
          className="absolute top-0 left-0 w-[360px] h-[360px] -ml-[180px] -mt-[180px] opacity-0 transition-opacity duration-250 ease-out"
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 72%)`,
          }}
        />

        {/* Dynamic pointer-angled specular glass reflection streak */}
        <div
          ref={glareRef}
          className="absolute -inset-x-[45%] -inset-y-[45%] opacity-0 transition-opacity duration-250 ease-out"
          style={{
            background:
              'linear-gradient(90deg, transparent 36%, rgba(242, 250, 255, 0.115) 49%, rgba(168, 224, 255, 0.048) 54%, transparent 66%)',
          }}
        />

        {/* Top specular bevel rim glint tracking horizontal pointer position */}
        <div
          ref={topRimRef}
          className="absolute top-0 left-0 w-[260px] h-8 -ml-[130px] opacity-0 transition-opacity duration-250 ease-out"
          style={{
            background: `radial-gradient(ellipse 125px 28px at 50% 0%, rgba(255, 250, 240, 0.48), ${glowColor} 52%, transparent 80%)`,
          }}
        />

        {/* Static hairline inner optical depth bevel */}
        <div
          className="absolute inset-0 rounded-[inherit]"
          style={{
            boxShadow:
              'inset 0 1px 0 rgba(245, 250, 255, 0.16), inset 0 -18px 34px -26px rgba(1, 8, 28, 0.85)',
          }}
        />
      </div>

      {children}
    </div>
  );
}
