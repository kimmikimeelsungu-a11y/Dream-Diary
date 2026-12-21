import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Compass,
  Crown,
  Flower2,
  Home,
  Orbit,
  ScrollText,
  Shield,
  Sparkles,
  TreePine,
  Users,
  X,
} from 'lucide-react';
import { useViewportActive } from '../hooks/useViewportActive';
import { StarSpark } from './CelestialOrnaments';
import { ButterflySvg } from './ButterflySvg';

interface PortalDestination {
  id: string;
  label: string;
  subtitle: string;
  accent: string;
  glow: string;
  icon: typeof Home;
}

const PORTAL_DESTINATIONS: PortalDestination[] = [
  { id: 'home', label: 'Home', subtitle: 'Dream Diary Universe', accent: '#48E5FF', glow: 'rgba(72,229,255,0.45)', icon: Home },
  { id: 'about', label: 'Welcome', subtitle: 'Our Story & Vision', accent: '#FFD466', glow: 'rgba(255,212,102,0.42)', icon: Compass },
  { id: 'admins', label: 'Admin Team', subtitle: 'Main Admins & Leaders', accent: '#FFE08A', glow: 'rgba(255,212,102,0.45)', icon: Crown },
  { id: 'moderators', label: 'Moderators', subtitle: 'Sapphire Guardians', accent: '#6BAEFF', glow: 'rgba(107,174,255,0.45)', icon: Shield },
  { id: 'members', label: 'Members', subtitle: 'Heart of Our World', accent: '#2CF2DC', glow: 'rgba(44,242,220,0.42)', icon: Users },
  { id: 'sectors', label: 'Sector Rules', subtitle: 'All 9 Creative Realms', accent: '#C8A6FF', glow: 'rgba(157,107,255,0.45)', icon: ScrollText },
  { id: 'memories', label: 'Memory Garden', subtitle: 'Community Photographs', accent: '#FF8AD6', glow: 'rgba(255,138,214,0.45)', icon: Flower2 },
  { id: 'wishes', label: 'Wish Tree', subtitle: 'Glowing Wishes Canopy', accent: '#76F2FF', glow: 'rgba(118,242,255,0.45)', icon: TreePine },
  { id: 'join', label: 'Join Us', subtitle: 'Royal Dream Gateway', accent: '#D8B4FF', glow: 'rgba(216,180,255,0.45)', icon: Sparkles },
];

/**
 * High-DPI Canvas swirling galaxy depth vortex drawn inside the circular portal bezel.
 * Uses zero WebGL context slots and pauses automatically when offscreen.
 */
function PortalVortexCanvas({ accelerating }: { accelerating: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { ref: wrapRef, active } = useViewportActive<HTMLDivElement>('160px 0px');
  const accelRef = useRef(accelerating);
  accelRef.current = accelerating;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const stars = Array.from({ length: 68 }, (_, i) => ({
      angle: (i / 68) * Math.PI * 2 + (i % 5) * 0.4,
      radius: 16 + ((i * 37) % 108),
      speed: 0.32 + (i % 7) * 0.08,
      size: 0.8 + (i % 4) * 0.55,
      color: ['#48E5FF', '#D8B4FF', '#FFE6A3', '#FF9AD8', '#F5FAFF'][i % 5],
    }));

    let rafId = 0;
    let phase = 0;
    let lastTs = performance.now();

    const draw = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      const mult = accelRef.current ? 4.2 : 1.0;
      if (!reducedMotion) phase += dt * mult;

      ctx.clearRect(0, 0, size, size);

      // Deep cosmic background core
      const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 134);
      bg.addColorStop(0, accelRef.current ? '#FFF8E6' : '#58E4FF');
      bg.addColorStop(0.14, '#7E4BFF');
      bg.addColorStop(0.42, '#1A1C6B');
      bg.addColorStop(0.76, '#050C2B');
      bg.addColorStop(1, '#02071A');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, 134, 0, Math.PI * 2);
      ctx.fill();

      // 4 Logarithmic swirling galaxy spiral arms
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(phase * 0.36);
      for (let arm = 0; arm < 4; arm++) {
        ctx.save();
        ctx.rotate((arm * Math.PI) / 2);
        const grad = ctx.createLinearGradient(10, 0, 118, 56);
        grad.addColorStop(0, arm % 2 === 0 ? 'rgba(130, 240, 255, 0.72)' : 'rgba(216, 178, 255, 0.65)');
        grad.addColorStop(0.55, arm % 2 === 0 ? 'rgba(122, 82, 255, 0.42)' : 'rgba(255, 138, 214, 0.35)');
        grad.addColorStop(1, 'rgba(2, 11, 37, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = arm % 2 === 0 ? 11 : 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let t = 0; t <= 1; t += 0.05) {
          const r = 10 + t * 112;
          const a = t * 2.45;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (t === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Circulating stardust particles
      for (const s of stars) {
        const a = s.angle + phase * s.speed * (1 + (130 - s.radius) / 170);
        const pulse = 0.55 + 0.45 * Math.sin(phase * 2.2 + s.angle * 3);
        const x = cx + Math.cos(a) * s.radius;
        const y = cy + Math.sin(a) * s.radius;
        ctx.globalAlpha = pulse * (accelRef.current ? 1 : 0.85);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  return (
    <div ref={wrapRef} className="w-full h-full rounded-full overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

interface GalaxyPortalNavProps {
  onInteractiveHover?: () => void;
}

export function GalaxyPortalNav({ onInteractiveHover }: GalaxyPortalNavProps) {
  const [open, setOpen] = useState(false);
  const [openingAnim, setOpeningAnim] = useState(false);
  const [warpingTo, setWarpingTo] = useState<string | null>(null);

  const openPortal = useCallback(() => {
    setOpeningAnim(true);
    window.setTimeout(() => {
      setOpen(true);
      setOpeningAnim(false);
    }, 340);
  }, []);

  const navigateTo = useCallback((id: string) => {
    setWarpingTo(id);
    window.setTimeout(() => {
      setOpen(false);
      setWarpingTo(null);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 280);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      {/* Centerpiece Interactive 3D Galaxy Portal Section */}
      <section
        id="portal"
        aria-labelledby="portal-heading"
        className="relative z-10 py-14 sm:py-24 px-4 sm:px-8 scroll-mt-16 overflow-x-clip"
      >
        <div className="max-w-[960px] mx-auto text-center">
          <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium tracking-[0.2em] text-[#98E2FF] mb-2.5 uppercase">
            <StarSpark className="w-2.5 h-2.5" color="#FFD466" />
            <span>Interactive Realm Gateway</span>
            <StarSpark className="w-2.5 h-2.5" color="#FFD466" />
          </p>
          <h2
            id="portal-heading"
            className="font-display font-extrabold text-[clamp(1.42rem,5.5vw,2.65rem)] tracking-[0.06em] dream-heading-gradient text-balance"
          >
            GALAXY PORTAL
          </h2>
          <p className="font-serif-poetic italic text-[1.06rem] sm:text-xl text-[#D4ECFF] mt-2 max-w-xl mx-auto">
            Click the swirling portal to travel effortlessly to any realm inside Dream Diary.
          </p>

          {/* Interactive 3D Portal Ring Assembly */}
          <div className="relative flex items-center justify-center mt-8 sm:mt-11">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute left-4 lg:left-16 top-6 animate-float-a opacity-80"
            >
              <ButterflySvg size={38} variant="cyan" flapDuration="0.9s" className="-rotate-12" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute right-4 lg:right-16 bottom-6 animate-float-b opacity-80"
            >
              <ButterflySvg size={36} variant="gold" flapDuration="0.86s" className="rotate-12" />
            </div>

            <button
              type="button"
              onClick={openPortal}
              onMouseEnter={onInteractiveHover}
              aria-label="Open Galaxy Portal destinations"
              className={`group relative w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#48E5FF] transition-transform duration-500 ease-out ${
                openingAnim ? 'scale-110' : 'hover:scale-[1.04] active:scale-[0.98]'
              }`}
            >
              {/* Soft outer galaxy corona */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(72,229,255,0.22)_0%,rgba(157,107,255,0.18)_42%,transparent_72%)] group-hover:opacity-100 opacity-80 transition-opacity duration-300"
              />

              {/* Outer rotating energy ring */}
              <span
                aria-hidden="true"
                className="portal-ring-spin pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background:
                    'conic-gradient(from 0deg, #48E5FF, #7C4DFF, #FF7AC6, #FFD466, #0A84FF, #48E5FF)',
                  padding: '4px',
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
              />

              {/* Counter-rotating celestial rune & symbol ring */}
              <svg
                viewBox="0 0 300 300"
                fill="none"
                aria-hidden="true"
                className="portal-ring-spin-reverse pointer-events-none absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)]"
              >
                <circle
                  cx="150"
                  cy="150"
                  r="134"
                  stroke="rgba(182, 232, 255, 0.45)"
                  strokeWidth="1"
                  strokeDasharray="6 10"
                />
                <circle
                  cx="150"
                  cy="150"
                  r="122"
                  stroke="rgba(255, 212, 102, 0.42)"
                  strokeWidth="0.9"
                />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
                  <g key={deg} transform={`rotate(${deg} 150 150)`}>
                    {idx % 2 === 0 ? (
                      <polygon
                        points="150,4 157,16 150,28 143,16"
                        fill={idx % 4 === 0 ? '#FFD466' : '#48E5FF'}
                        stroke="#F5FAFF"
                        strokeWidth="0.8"
                      />
                    ) : (
                      <circle cx="150" cy="18" r="3.6" fill="#D8B4FF" stroke="#FFF" strokeWidth="0.7" />
                    )}
                  </g>
                ))}
              </svg>

              {/* Swirling Galaxy Depth Core */}
              <span className="block absolute inset-7 sm:inset-8 rounded-full border border-[#8CEEFF]/60 shadow-[inset_0_0_28px_rgba(72,229,255,0.45),0_0_38px_rgba(124,77,255,0.52)] overflow-hidden">
                <PortalVortexCanvas accelerating={openingAnim} />
              </span>

              {/* Center Interactive Label */}
              <span className="relative z-10 flex flex-col items-center justify-center w-full h-full">
                <Orbit className="w-7 h-7 sm:w-8 sm:h-8 text-[#FFF8E6] mb-1.5 drop-shadow-[0_0_10px_rgba(72,229,255,0.8)]" />
                <span className="font-display font-bold text-xs sm:text-sm tracking-[0.22em] text-[#FFFFFF] uppercase drop-shadow-[0_2px_10px_rgba(1,5,20,0.95)]">
                  Enter Portal
                </span>
                <span className="text-[10px] tracking-[0.14em] text-[#B8EDFF] mt-0.5 uppercase">
                  9 Destinations
                </span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Compact Floating Mini-Portal Trigger (Bottom-Left) */}
      <button
        type="button"
        onClick={openPortal}
        onMouseEnter={onInteractiveHover}
        aria-label="Open Galaxy Portal quick navigation"
        className="fixed left-3.5 bottom-[calc(0.9rem+env(safe-area-inset-bottom,0px))] sm:left-5 sm:bottom-5 z-40 group inline-flex items-center gap-2 pl-2.5 pr-3 sm:pr-4 py-2 rounded-full border border-[#48E5FF]/50 bg-[#051132]/88 shadow-[0_8px_28px_rgba(10,16,66,0.75),0_0_18px_rgba(72,229,255,0.28)] hover:border-[#FFD466]/70 hover:scale-[1.04] transition-all cursor-pointer"
      >
        <span className="relative flex items-center justify-center w-6 h-6 rounded-full bg-[conic-gradient(from_0deg,#48E5FF,#9D6BFF,#FFD466,#48E5FF)] p-[1.5px] portal-ring-spin">
          <span className="w-full h-full rounded-full bg-[#040E2B] flex items-center justify-center">
            <Orbit className="w-3.5 h-3.5 text-[#7EEFFF]" />
          </span>
        </span>
        <span className="hidden sm:inline text-[11px] font-bold tracking-[0.14em] uppercase text-[#EAF7FF]">
          Portal
        </span>
      </button>

      {/* Fullscreen Swirling Galaxy Destinations Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Galaxy Portal destinations"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-[#010514]/88 backdrop-blur-md overflow-y-auto"
          >
            {/* Swirling background nebula rings inside dialog */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 overflow-hidden flex items-center justify-center"
            >
              <div
                className={`w-[540px] h-[540px] sm:w-[760px] sm:h-[760px] rounded-full border border-[#48E5FF]/22 transition-transform duration-500 ${
                  warpingTo ? 'scale-150 opacity-0' : 'portal-ring-spin opacity-100'
                }`}
                style={{
                  background:
                    'radial-gradient(circle, rgba(124,77,255,0.2) 0%, rgba(72,229,255,0.08) 42%, transparent 72%)',
                }}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.86, rotate: -4 }}
              animate={{
                opacity: warpingTo ? 0 : 1,
                scale: warpingTo ? 1.18 : 1,
                rotate: 0,
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-[760px] dream-glass rounded-3xl p-5 sm:p-8 border border-[#48E5FF]/45"
            >
              <div className="flex items-start justify-between gap-4 mb-5 sm:mb-6">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10.5px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#FFE08A] mb-1">
                    <StarSpark className="w-2.5 h-2.5" color="#FFD466" />
                    <span>Galaxy Portal Open</span>
                  </p>
                  <h3 className="font-display font-extrabold text-xl sm:text-3xl tracking-[0.06em] dream-heading-gradient">
                    Choose Your Destination
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Galaxy Portal"
                  className="dream-btn-glass w-10 h-10 rounded-full inline-flex items-center justify-center text-[#EAF7FF] shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3.5">
                {PORTAL_DESTINATIONS.map((dest) => {
                  const Icon = dest.icon;
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => navigateTo(dest.id)}
                      onMouseEnter={onInteractiveHover}
                      className="group flex items-center gap-3 p-3.5 rounded-2xl text-left border border-white/12 bg-[#040E2E]/78 hover:bg-[#0A1B4D]/88 hover:border-[#48E5FF]/55 transition-all cursor-pointer"
                    >
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
                        style={{
                          background: `radial-gradient(circle, ${dest.glow} 0%, rgba(10,18,52,0.9) 100%)`,
                          border: `1px solid ${dest.accent}88`,
                        }}
                      >
                        <Icon className="w-4.5 h-4.5" style={{ color: dest.accent }} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display font-bold text-sm text-[#F5FAFF] truncate">
                          {dest.label}
                        </span>
                        <span className="block text-[11px] text-[#B8D8FA] truncate">
                          {dest.subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
