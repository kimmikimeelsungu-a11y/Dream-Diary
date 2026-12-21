import type { ReactNode } from 'react';
import type { AdminProfile, ProfileFrameVariant } from '../data/dreamDiaryData';
import { EnchantedCrystalGardenDecor } from './EnchantedCrystalGardenDecor';
import { MainAdminFrame } from './MainAdminFrame';
import { ModeratorFrame } from './ModeratorFrame';
import { MemberFrame } from './MemberFrame';
import { useViewportActive } from '../hooks/useViewportActive';

interface AnimatedProfileFrameProps {
  variant: ProfileFrameVariant;
  sizeVariant?: 'lead' | 'standard';
  children: ReactNode;
}

interface OuterParticle {
  style: {
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
    width: string;
    height: string;
    animationDelay: string;
  };
  color: string;
  shape: 'dot' | 'star';
  animationClass: 'animate-frame-twinkle' | 'animate-frame-drift';
}

export function resolveProfileFrameVariant(admin: AdminProfile): ProfileFrameVariant {
  if (admin.frameVariant) {
    return admin.frameVariant;
  }
  if (admin.displayRole === 'ADMIN') {
    return 'admin';
  }
  if (admin.isLead || admin.category === 'main-admin') {
    return 'main-admin';
  }
  if (admin.category === 'sector-admin') {
    return 'sector-admin';
  }
  if (admin.category === 'moderator') {
    return 'moderator';
  }
  return 'member';
}

const FRAME_CONFIG: Record<
  ProfileFrameVariant,
  {
    ambientGlowClass: string;
    baseBezelBg: string;
    matteGapBg: string;
    matteInnerBorder: string;
    conicBg: string;
    spinClass: string;
    ringOpacityClass: string;
    outerShadowClass: string;
    cornerColorPrimary: string;
    cornerColorSecondary: string;
    particles: OuterParticle[];
  }
> = {
  'main-admin': {
    ambientGlowClass:
      'bg-[radial-gradient(circle_at_30%_25%,rgba(128,58,214,0.38)_0%,rgba(164,22,74,0.32)_44%,rgba(255,212,102,0.26)_72%,transparent_86%)] opacity-68 group-hover:opacity-100',
    baseBezelBg:
      'linear-gradient(145deg, #4A1038 0%, #1A092B 48%, #58102C 100%)',
    matteGapBg: '#090412',
    matteInnerBorder: 'rgba(255, 232, 174, 0.46)',
    conicBg:
      'conic-gradient(from 0deg, rgba(142,26,68,0.78) 0deg, rgba(255,248,224,1) 30deg, rgba(255,212,102,0.98) 64deg, rgba(114,52,184,0.74) 120deg, rgba(102,16,46,0.78) 180deg, rgba(255,244,206,1) 212deg, rgba(226,162,48,0.96) 246deg, rgba(124,50,190,0.74) 306deg, rgba(142,26,68,0.78) 360deg)',
    spinClass: 'animate-frame-spin-slow',
    ringOpacityClass: 'opacity-95 group-hover:opacity-100',
    outerShadowClass:
      'shadow-[0_20px_46px_rgba(8,2,18,0.94),0_0_28px_rgba(156,36,92,0.32),0_0_0_1px_rgba(255,222,138,0.58)] group-hover:shadow-[0_24px_56px_rgba(8,2,18,0.96),0_0_38px_rgba(255,212,102,0.52),0_0_58px_rgba(142,68,216,0.4),0_0_0_1px_rgba(255,244,206,0.92)]',
    cornerColorPrimary: '#FFD466',
    cornerColorSecondary: '#FFF1BD',
    particles: [],
  },
  admin: {
    ambientGlowClass:
      'bg-[radial-gradient(circle,rgba(0,168,255,0.28)_0%,rgba(200,224,248,0.14)_52%,transparent_76%)] opacity-42 group-hover:opacity-88',
    baseBezelBg:
      'linear-gradient(145deg, #102446 0%, #07122B 52%, #192B4A 100%)',
    matteGapBg: '#040B1F',
    matteInnerBorder: 'rgba(182, 218, 248, 0.28)',
    conicBg:
      'conic-gradient(from 0deg, rgba(140,174,214,0.34) 0deg, rgba(234,244,255,0.92) 44deg, rgba(0,168,255,0.88) 92deg, rgba(130,168,210,0.32) 156deg, rgba(140,174,214,0.34) 204deg, rgba(72,229,255,0.92) 252deg, rgba(226,240,255,0.88) 296deg, rgba(130,168,210,0.32) 340deg, rgba(140,174,214,0.34) 360deg)',
    spinClass: 'animate-frame-spin-slow',
    ringOpacityClass: 'opacity-78 group-hover:opacity-100',
    outerShadowClass:
      'shadow-[0_14px_34px_rgba(1,6,22,0.86),0_0_0_1px_rgba(168,212,250,0.4)] group-hover:shadow-[0_18px_42px_rgba(1,6,22,0.9),0_0_26px_rgba(0,168,255,0.42),0_0_0_1px_rgba(220,242,255,0.8)]',
    cornerColorPrimary: '#48E5FF',
    cornerColorSecondary: '#DCE8F5',
    particles: [
      {
        style: { top: '2px', left: '25%', width: '4px', height: '4px', animationDelay: '0.2s' },
        color: '#48E5FF',
        shape: 'dot',
        animationClass: 'animate-frame-twinkle',
      },
      {
        style: { top: '42%', right: '1px', width: '5px', height: '5px', animationDelay: '1.3s' },
        color: '#DCE8F5',
        shape: 'star',
        animationClass: 'animate-frame-twinkle',
      },
      {
        style: { top: '54%', left: '1px', width: '4px', height: '4px', animationDelay: '0.8s' },
        color: '#00A8FF',
        shape: 'dot',
        animationClass: 'animate-frame-drift',
      },
      {
        style: { bottom: '2px', right: '26%', width: '4.5px', height: '4.5px', animationDelay: '1.9s' },
        color: '#DCE8F5',
        shape: 'star',
        animationClass: 'animate-frame-twinkle',
      },
    ],
  },
  'sector-admin': {
    ambientGlowClass:
      'bg-[radial-gradient(circle_at_28%_24%,rgba(143,76,232,0.38)_0%,rgba(92,40,184,0.28)_38%,rgba(116,232,255,0.16)_58%,transparent_78%)] opacity-72 group-hover:opacity-100',
    baseBezelBg:
      'linear-gradient(145deg, #34166E 0%, #12082B 48%, #3F166A 100%)',
    matteGapBg: '#070518',
    matteInnerBorder: 'rgba(217, 191, 255, 0.44)',
    conicBg:
      'conic-gradient(from 0deg, rgba(92,40,184,0.82) 0deg, rgba(245,250,255,0.98) 32deg, rgba(235,158,255,0.96) 68deg, rgba(116,232,255,0.9) 118deg, rgba(65,22,122,0.8) 176deg, rgba(246,185,176,0.92) 216deg, rgba(143,76,232,0.96) 258deg, rgba(116,232,255,0.88) 310deg, rgba(92,40,184,0.82) 360deg)',
    spinClass: 'animate-frame-spin-slow',
    ringOpacityClass: 'opacity-94 group-hover:opacity-100',
    outerShadowClass:
      'shadow-[0_18px_42px_rgba(6,3,22,0.92),0_0_26px_rgba(143,76,232,0.36),0_0_0_1px_rgba(217,191,255,0.56)] group-hover:shadow-[0_22px_52px_rgba(6,3,22,0.96),0_0_36px_rgba(183,146,255,0.52),0_0_54px_rgba(116,232,255,0.32),0_0_0_1px_rgba(245,250,255,0.92)]',
    cornerColorPrimary: '#D9BFFF',
    cornerColorSecondary: '#74E8FF',
    particles: [],
  },
  moderator: {
    ambientGlowClass:
      'bg-[radial-gradient(circle,rgba(44,242,220,0.28)_0%,rgba(0,212,255,0.14)_54%,transparent_76%)] opacity-42 group-hover:opacity-88',
    baseBezelBg:
      'linear-gradient(145deg, #092C3B 0%, #051629 52%, #0A2E3D 100%)',
    matteGapBg: '#030E1D',
    matteInnerBorder: 'rgba(44, 242, 220, 0.28)',
    conicBg:
      'conic-gradient(from 45deg, rgba(24,168,184,0.42) 0deg, rgba(44,242,220,0.95) 68deg, rgba(0,212,255,0.88) 140deg, rgba(24,168,184,0.4) 210deg, rgba(44,242,220,0.92) 278deg, rgba(130,248,255,0.88) 326deg, rgba(24,168,184,0.42) 360deg)',
    spinClass: 'animate-frame-spin-slow',
    ringOpacityClass: 'opacity-82 group-hover:opacity-100',
    outerShadowClass:
      'shadow-[0_12px_30px_rgba(2,10,24,0.84),0_0_0_1px_rgba(44,242,220,0.42)] group-hover:shadow-[0_16px_38px_rgba(2,10,24,0.88),0_0_26px_rgba(44,242,220,0.44),0_0_0_1px_rgba(128,255,244,0.82)]',
    cornerColorPrimary: '#2CF2DC',
    cornerColorSecondary: '#86ECFF',
    particles: [
      {
        style: { top: '2px', left: '50%', width: '4.5px', height: '4.5px', animationDelay: '0s' },
        color: '#2CF2DC',
        shape: 'star',
        animationClass: 'animate-frame-twinkle',
      },
      {
        style: { top: '50%', left: '1px', width: '4px', height: '4px', animationDelay: '1.1s' },
        color: '#00D4FF',
        shape: 'dot',
        animationClass: 'animate-frame-twinkle',
      },
      {
        style: { top: '50%', right: '1px', width: '4px', height: '4px', animationDelay: '2.2s' },
        color: '#2CF2DC',
        shape: 'dot',
        animationClass: 'animate-frame-twinkle',
      },
      {
        style: { bottom: '2px', left: '50%', width: '4.5px', height: '4.5px', animationDelay: '0.6s' },
        color: '#86ECFF',
        shape: 'star',
        animationClass: 'animate-frame-twinkle',
      },
    ],
  },
  member: {
    ambientGlowClass:
      'bg-[radial-gradient(circle,rgba(156,216,255,0.24)_0%,rgba(255,181,223,0.18)_52%,transparent_76%)] opacity-40 group-hover:opacity-84',
    baseBezelBg:
      'linear-gradient(145deg, #1E2C4D 0%, #151E38 52%, #292244 100%)',
    matteGapBg: '#040B20',
    matteInnerBorder: 'rgba(234, 242, 250, 0.28)',
    conicBg:
      'conic-gradient(from 0deg, rgba(156,216,255,0.45) 0deg, rgba(255,181,223,0.92) 64deg, rgba(234,242,250,0.95) 128deg, rgba(156,216,255,0.88) 198deg, rgba(255,181,223,0.86) 268deg, rgba(234,242,250,0.92) 320deg, rgba(156,216,255,0.45) 360deg)',
    spinClass: 'animate-frame-spin-gentle',
    ringOpacityClass: 'opacity-82 group-hover:opacity-100',
    outerShadowClass:
      'shadow-[0_12px_28px_rgba(2,8,24,0.82),0_0_0_1px_rgba(202,228,250,0.42)] group-hover:shadow-[0_16px_36px_rgba(2,8,24,0.88),0_0_24px_rgba(255,181,223,0.34),0_0_0_1px_rgba(234,244,255,0.78)]',
    cornerColorPrimary: '#9CD8FF',
    cornerColorSecondary: '#FFB5DF',
    particles: [
      {
        style: { top: '2px', left: '24%', width: '4.5px', height: '4.5px', animationDelay: '0s' },
        color: '#9CD8FF',
        shape: 'star',
        animationClass: 'animate-frame-twinkle',
      },
      {
        style: { top: '2px', right: '24%', width: '4.5px', height: '4.5px', animationDelay: '1.2s' },
        color: '#FFB5DF',
        shape: 'star',
        animationClass: 'animate-frame-twinkle',
      },
      {
        style: { top: '38%', left: '1px', width: '3.5px', height: '3.5px', animationDelay: '0.6s' },
        color: '#EAF2FA',
        shape: 'dot',
        animationClass: 'animate-frame-drift',
      },
      {
        style: { top: '58%', right: '1px', width: '3.5px', height: '3.5px', animationDelay: '1.8s' },
        color: '#9CD8FF',
        shape: 'dot',
        animationClass: 'animate-frame-drift',
      },
      {
        style: { bottom: '2px', left: '26%', width: '4.5px', height: '4.5px', animationDelay: '0.9s' },
        color: '#FFB5DF',
        shape: 'star',
        animationClass: 'animate-frame-twinkle',
      },
      {
        style: { bottom: '2px', right: '26%', width: '4px', height: '4px', animationDelay: '2.1s' },
        color: '#EAF2FA',
        shape: 'dot',
        animationClass: 'animate-frame-twinkle',
      },
    ],
  },
};

function OuterCornerOrnament({
  variant,
  position,
  primary,
  secondary,
}: {
  variant: ProfileFrameVariant;
  position: 'tl' | 'tr' | 'bl' | 'br';
  primary: string;
  secondary: string;
}) {
  const posClasses: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
    tl: 'top-[4px] left-[4px] sm:top-[5px] sm:left-[5px]',
    tr: 'top-[4px] right-[4px] sm:top-[5px] sm:right-[5px] rotate-90',
    br: 'bottom-[4px] right-[4px] sm:bottom-[5px] sm:right-[5px] rotate-180',
    bl: 'bottom-[4px] left-[4px] sm:bottom-[5px] sm:left-[5px] -rotate-90',
  };

  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute w-5 h-5 sm:w-6 sm:h-6 opacity-80 group-hover:opacity-100 transition-opacity duration-300 ${posClasses[position]}`}
    >
      {variant === 'main-admin' && (
        <>
          <path
            d="M3 20 C3 10.2 10.2 3 20 3"
            stroke={primary}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M6.5 14.5 C6.5 9.8 9.8 6.5 14.5 6.5"
            stroke={secondary}
            strokeWidth="1"
            strokeOpacity="0.72"
            strokeLinecap="round"
          />
          <path
            d="M5.2 2.2 L6.3 4.5 L8.6 5.6 L6.3 6.7 L5.2 9 L4.1 6.7 L1.8 5.6 L4.1 4.5 Z"
            fill={secondary}
          />
        </>
      )}

      {variant === 'admin' && (
        <>
          <path
            d="M3 18 L3 8.5 Q3 3 8.5 3 L18 3"
            stroke={secondary}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M6.5 13 L6.5 8 Q6.5 6.5 8 6.5 L13 6.5"
            stroke={primary}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <circle cx="4.5" cy="4.5" r="1.4" fill={primary} />
        </>
      )}

      {variant === 'sector-admin' && (
        <>
          <path
            d="M3.5 18.5 C3.5 10 10 3.5 18.5 3.5"
            stroke={primary}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M5.4 2 L6.5 4.4 L8.9 5.5 L6.5 6.6 L5.4 9 L4.3 6.6 L1.9 5.5 L4.3 4.4 Z"
            fill={secondary}
          />
          <circle cx="13.5" cy="5.5" r="1.1" fill={primary} />
        </>
      )}

      {variant === 'moderator' && (
        <>
          <path
            d="M2.5 17 L2.5 9.5 L9.5 2.5 L17 2.5"
            stroke={primary}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.2 13.5 L6.2 9.2 L9.2 6.2 L13.5 6.2"
            stroke={secondary}
            strokeWidth="1"
            strokeOpacity="0.72"
            strokeLinecap="round"
          />
        </>
      )}

      {variant === 'member' && (
        <>
          <path
            d="M4 16 C4 9.2 9.2 4 16 4"
            stroke={primary}
            strokeWidth="1.35"
            strokeOpacity="0.82"
            strokeLinecap="round"
          />
          <path
            d="M5.5 2.4 L6.4 4.4 L8.4 5.3 L6.4 6.2 L5.5 8.2 L4.6 6.2 L2.6 5.3 L4.6 4.4 Z"
            fill={secondary}
          />
          <circle cx="11.5" cy="5" r="1" fill="#EAF2FA" />
        </>
      )}
    </svg>
  );
}

export function AnimatedProfileFrame({
  variant,
  sizeVariant = 'standard',
  children,
}: AnimatedProfileFrameProps) {
  if (variant === 'main-admin') {
    return <MainAdminFrame>{children}</MainAdminFrame>;
  }
  if (variant === 'moderator') {
    return <ModeratorFrame>{children}</ModeratorFrame>;
  }
  if (variant === 'member') {
    return <MemberFrame>{children}</MemberFrame>;
  }
  return (
    <StandardProfileFrame variant={variant} sizeVariant={sizeVariant}>
      {children}
    </StandardProfileFrame>
  );
}

function StandardProfileFrame({
  variant,
  sizeVariant = 'standard',
  children,
}: AnimatedProfileFrameProps) {
  const { ref: viewportRef, active: inViewport } = useViewportActive<HTMLDivElement>();
  const cfg = FRAME_CONFIG[variant];
  const isSectorAdmin = variant === 'sector-admin';
  const sizeClass = isSectorAdmin
    ? 'w-full max-w-[244px] sm:max-w-[280px] aspect-square'
    : sizeVariant === 'lead'
      ? 'w-full max-w-[218px] sm:max-w-[284px] aspect-square'
      : 'w-full max-w-[198px] sm:max-w-[248px] aspect-square';
  const outerPadClass = isSectorAdmin ? 'p-[20px] sm:p-[24px]' : 'p-[10px] sm:p-[12px]';

  return (
    <div
      ref={viewportRef}
      className={`relative ${sizeClass} mx-auto shrink-0 ${outerPadClass} overflow-visible${
        inViewport ? '' : ' offscreen-paused'
      }`}
    >
      {/* Layer 1 (Back): Soft outer ambient halo strictly outside the frame boundary */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-4 rounded-[2.6rem] transition-opacity duration-300 ${cfg.ambientGlowClass}`}
      />

      {/* Layer 3 (Outer Ornamentation): Enchanted Crystal Garden for Sector Admin, or crisp role accents */}
      {isSectorAdmin ? (
        <EnchantedCrystalGardenDecor />
      ) : (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[15]">
          <OuterCornerOrnament
            variant={variant}
            position="tl"
            primary={cfg.cornerColorPrimary}
            secondary={cfg.cornerColorSecondary}
          />
          <OuterCornerOrnament
            variant={variant}
            position="tr"
            primary={cfg.cornerColorPrimary}
            secondary={cfg.cornerColorSecondary}
          />
          <OuterCornerOrnament
            variant={variant}
            position="br"
            primary={cfg.cornerColorPrimary}
            secondary={cfg.cornerColorSecondary}
          />
          <OuterCornerOrnament
            variant={variant}
            position="bl"
            primary={cfg.cornerColorPrimary}
            secondary={cfg.cornerColorSecondary}
          />

          {cfg.particles.map((pt, idx) =>
            pt.shape === 'star' ? (
              <svg
                key={idx}
                viewBox="0 0 12 12"
                fill="none"
                className={`absolute ${pt.animationClass} opacity-65 group-hover:opacity-100 transition-opacity duration-300`}
                style={{
                  ...pt.style,
                  width: `${parseFloat(pt.style.width) + 2}px`,
                  height: `${parseFloat(pt.style.height) + 2}px`,
                }}
              >
                <circle cx="6" cy="6" r="5.4" fill={pt.color} fillOpacity="0.22" />
                <circle cx="6" cy="6" r="3" fill={pt.color} fillOpacity="0.34" />
                <path
                  d="M6 0.5 L7.2 4.8 L11.5 6 L7.2 7.2 L6 11.5 L4.8 7.2 L0.5 6 L4.8 4.8 Z"
                  fill={pt.color}
                />
              </svg>
            ) : (
              <span
                key={idx}
                className={`absolute rounded-full ${pt.animationClass} opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
                style={{
                  ...pt.style,
                  backgroundColor: pt.color,
                  boxShadow: `0 0 8px ${pt.color}`,
                }}
              />
            )
          )}
        </div>
      )}

      {/* Layer 2 (Animated Border + Balanced Dark Matte Separation): 100% isolated from inner photo */}
      <div
        className={`relative z-10 w-full h-full rounded-[22px] ${
          isSectorAdmin ? 'p-[9px] sm:p-[11px]' : 'p-[8.5px] sm:p-[10.5px]'
        } transition-shadow duration-300 ${cfg.outerShadowClass}`}
        style={{ backgroundImage: cfg.baseBezelBg }}
      >
        {/* Masked rotating conic light ring constrained exclusively to the outer border */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[22px] ${
            isSectorAdmin ? 'p-[3px] sm:p-[3.5px]' : 'p-[2.5px] sm:p-[3px]'
          } profile-frame-ring-mask overflow-hidden transition-opacity duration-300 ${cfg.ringOpacityClass}`}
        >
          <div
            className={`absolute -inset-[65%] ${cfg.spinClass}`}
            style={{ backgroundImage: cfg.conicBg }}
          />
          {isSectorAdmin && (
            <div
              className="absolute -inset-[40%] animate-gold-wave"
              style={{
                background:
                  'linear-gradient(90deg, transparent 26%, rgba(245,250,255,0.92) 48%, rgba(116,232,255,0.52) 55%, transparent 74%)',
              }}
            />
          )}
        </div>

        {/* Admin continuous electric blue & silver SVG perimeter energy trace */}
        {variant === 'admin' && (
          <svg
            viewBox="0 0 240 240"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-85 group-hover:opacity-100 transition-opacity duration-300"
          >
            <rect
              x="1.8"
              y="1.8"
              width="236.4"
              height="236.4"
              rx="20.5"
              pathLength={400}
              stroke="#48E5FF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeDasharray="62 138"
              className="animate-frame-energy"
            />
            <rect
              x="1.8"
              y="1.8"
              width="236.4"
              height="236.4"
              rx="20.5"
              pathLength={400}
              stroke="#EAF4FF"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeDasharray="24 176"
              className="animate-frame-energy"
            />
          </svg>
        )}

        {/* Sector Admin soft violet & cyan glowing light trails around outer crystal border */}
        {isSectorAdmin && (
          <svg
            viewBox="0 0 240 240"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-85 group-hover:opacity-100 transition-opacity duration-300"
          >
            <rect
              x="2"
              y="2"
              width="236"
              height="236"
              rx="20"
              pathLength={400}
              stroke="#D9BFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="74 126"
              className="animate-frame-energy"
            />
            <rect
              x="2"
              y="2"
              width="236"
              height="236"
              rx="20"
              pathLength={400}
              stroke="#74E8FF"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeDasharray="28 172"
              className="animate-frame-energy"
            />
          </svg>
        )}

        {/* Balanced Dark Matte Gap separating the outer frame cleanly from the untouched photograph (z-30 guarantees zero overlap) */}
        <div
          className="relative z-30 w-full h-full rounded-[15px] p-[3px] sm:p-[3.5px]"
          style={{
            backgroundColor: cfg.matteGapBg,
            boxShadow: `inset 0 0 0 1px ${cfg.matteInnerBorder}`,
          }}
        >
          {/* Layer 4 (Front): Completely untouched, static, unobstructed original photo surface */}
          <div className="relative z-30 w-full h-full rounded-[12px] overflow-hidden bg-[#030B22]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
