import { type CSSProperties, useEffect, useState } from 'react';

interface TouchBurst {
  id: number;
  x: number;
  y: number;
  color: string;
}

const BURST_COLORS = ['#48E5FF', '#FFD466', '#D8B4FF', '#FF8AD6'];

/**
 * Lightweight touch-responsive starlight burst for mobile & tablet visitors.
 * Zero idle animation loop — spawns GPU-composited transform/opacity rings &
 * 4-point star sparkles solely on tap and automatically prunes each burst.
 */
export function TouchStarlightBurst() {
  const [bursts, setBursts] = useState<TouchBurst[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let nextId = 1;
    const timeouts: number[] = [];

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const target = e.target;
      if (target instanceof Element && target.closest('input, textarea, select')) return;
      const id = nextId++;
      const color = BURST_COLORS[id % BURST_COLORS.length];
      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY, color }]);

      const tid = window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 680);
      timeouts.push(tid);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      timeouts.forEach((tid) => window.clearTimeout(tid));
    };
  }, []);

  if (bursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] overflow-hidden"
    >
      {bursts.map((b) => (
        <div
          key={b.id}
          className="fixed -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${b.x}px`, top: `${b.y}px` }}
        >
          {/* Expanding luminous crystal ring */}
          <span
            className="touch-star-ring block w-12 h-12 rounded-full"
            style={{
              border: `1.25px solid ${b.color}`,
              boxShadow: `0 0 12px ${b.color}`,
            }}
          />
          {/* Six radial starlight motes bursting outward */}
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
            <span
              key={deg}
              className="touch-star-mote absolute left-1/2 top-1/2"
              style={
                {
                  '--burst-angle': `${deg}deg`,
                  '--burst-dist': idx % 2 === 0 ? '30px' : '22px',
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 16 16" fill="none" className="w-2.5 h-2.5 -ml-[5px] -mt-[5px]">
                <path
                  d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z"
                  fill={idx % 2 === 0 ? b.color : '#FFF7E0'}
                />
              </svg>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
