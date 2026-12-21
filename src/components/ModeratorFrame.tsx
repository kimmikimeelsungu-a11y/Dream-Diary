import { useId, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useViewportActive } from '../hooks/useViewportActive';

interface ModeratorFrameProps {
  children: ReactNode;
}

interface SapphirePaletteIds {
  silverId: string;
  midnightSilverId: string;
  sapphireGemId: string;
  icyPetalId: string;
  crystalCenterId: string;
  icyLeafId: string;
  moonGlowId: string;
  wingSapphireId: string;
  wingCyanId: string;
}

const CELESTIAL_STARS = [
  { posClass: 'top-[2px] left-[19%]', size: 8, color: '#F7FBFF', kind: 'diamond' as const, delay: '0.2s' },
  { posClass: 'top-[3px] right-[19%]', size: 7, color: '#68ECFF', kind: 'star' as const, delay: '1.4s' },
  { posClass: 'top-[24%] left-[2px]', size: 7, color: '#9CF3FF', kind: 'star' as const, delay: '0.9s' },
  { posClass: 'top-[50%] left-[1px]', size: 4, color: '#E5EEF9', kind: 'dust' as const, delay: '2.0s' },
  { posClass: 'top-[78%] left-[2px]', size: 8, color: '#68ECFF', kind: 'diamond' as const, delay: '2.4s' },
  { posClass: 'top-[23%] right-[2px]', size: 7, color: '#E5EEF9', kind: 'star' as const, delay: '1.7s' },
  { posClass: 'top-[52%] right-[1px]', size: 4, color: '#68ECFF', kind: 'dust' as const, delay: '0.6s' },
  { posClass: 'top-[79%] right-[2px]', size: 8, color: '#9CF3FF', kind: 'diamond' as const, delay: '1.1s' },
  { posClass: 'bottom-[3px] left-[22%]', size: 7, color: '#E5EEF9', kind: 'star' as const, delay: '2.6s' },
  { posClass: 'bottom-[2px] right-[22%]', size: 8, color: '#F7FBFF', kind: 'diamond' as const, delay: '1.3s' },
] as const;

/**
 * 3D Royal Sapphire Gemstone with precision emerald/marquise facets,
 * metallic silver prong setting, and crisp crystal-white specular glint.
 */
function SapphireGem3D({
  cx,
  cy,
  scale = 1,
  shape = 'diamond',
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  shape?: 'diamond' | 'octagonal' | 'teardrop';
  ids: SapphirePaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle cx="0.6" cy="1.4" r="7.2" fill="rgba(2, 8, 28, 0.72)" />
      {shape === 'octagonal' ? (
        <>
          <polygon
            points="-4.2,-6.4 4.2,-6.4 6.4,-3.8 6.4,3.8 4.2,6.4 -4.2,6.4 -6.4,3.8 -6.4,-3.8"
            fill={`url(#${ids.sapphireGemId})`}
            stroke={`url(#${ids.silverId})`}
            strokeWidth="1.05"
          />
          <polygon
            points="-2.3,-3.6 2.3,-3.6 3.5,-2 3.5,2 2.3,3.6 -2.3,3.6 -3.5,2 -3.5,-2"
            fill="#68ECFF"
            fillOpacity="0.28"
            stroke="#F7FBFF"
            strokeWidth="0.45"
            strokeOpacity="0.78"
          />
          <line x1="-6" y1="-3.5" x2="-3.4" y2="-2" stroke="#F7FBFF" strokeWidth="0.45" strokeOpacity="0.72" />
          <line x1="6" y1="-3.5" x2="3.4" y2="-2" stroke="#F7FBFF" strokeWidth="0.45" strokeOpacity="0.72" />
          <circle cx="-1.6" cy="-2.2" r="1" fill="#FFFFFF" fillOpacity="0.92" />
        </>
      ) : shape === 'teardrop' ? (
        <>
          <path
            d="M0 -6.8 C2.4 -3.2 4.6 0.2 4.6 2.6 C4.6 5.2 2.6 7 0 7 C-2.6 7 -4.6 5.2 -4.6 2.6 C-4.6 0.2 -2.4 -3.2 0 -6.8 Z"
            fill={`url(#${ids.sapphireGemId})`}
            stroke={`url(#${ids.silverId})`}
            strokeWidth="0.95"
          />
          <path
            d="M0 -4 C1.5 -1.6 2.5 0.5 2.5 2.2 C2.5 3.7 1.4 4.8 0 4.8 C-1.4 4.8 -2.5 3.7 -2.5 2.2 C-2.5 0.5 -1.5 -1.6 0 -4 Z"
            fill="#9CF3FF"
            fillOpacity="0.3"
          />
          <circle cx="-1" cy="0.8" r="0.85" fill="#FFFFFF" fillOpacity="0.9" />
        </>
      ) : (
        <>
          <polygon
            points="0,-6.6 5,0 0,6.6 -5,0"
            fill={`url(#${ids.sapphireGemId})`}
            stroke={`url(#${ids.silverId})`}
            strokeWidth="0.95"
          />
          <polygon points="0,-3.6 2.6,0 0,3.6 -2.6,0" fill="#9CF3FF" fillOpacity="0.35" />
          <line x1="-4.6" y1="0" x2="4.6" y2="0" stroke="#F7FBFF" strokeWidth="0.4" strokeOpacity="0.78" />
          <circle cx="-1" cy="-1.4" r="0.8" fill="#FFFFFF" fillOpacity="0.92" />
        </>
      )}
    </g>
  );
}

/**
 * Translucent Icy-Blue Crystal Blossom with frosted silver petal rims and glowing sapphire heart
 */
function IcyCrystalFlower({
  cx,
  cy,
  scale = 1,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  ids: SapphirePaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle cx="0.5" cy="1.4" r="12.5" fill="rgba(2, 8, 30, 0.7)" />

      {/* Outer 6 frosted icy-sapphire crystal petals */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M0 -1.8 C3.6 -4.8 4.4 -10.8 0 -13.2 C-4.4 -10.8 -3.6 -4.8 0 -1.8 Z"
            fill={`url(#${ids.icyPetalId})`}
            stroke="#F7FBFF"
            strokeWidth="0.52"
            strokeOpacity="0.85"
          />
          <line
            x1="0"
            y1="-3"
            x2="0"
            y2="-11.4"
            stroke="#FFFFFF"
            strokeWidth="0.45"
            strokeOpacity="0.72"
          />
        </g>
      ))}

      {/* Inner offset 6 crisp crystal-white petals */}
      {[30, 90, 150, 210, 270, 330].map((deg) => (
        <path
          key={deg}
          transform={`rotate(${deg})`}
          d="M0 -1.2 C2.2 -3.4 2.7 -7.4 0 -9 C-2.7 -7.4 -2.2 -3.4 0 -1.2 Z"
          fill="#F7FBFF"
          fillOpacity="0.58"
          stroke="#68ECFF"
          strokeWidth="0.45"
          strokeOpacity="0.85"
        />
      ))}

      {/* Metallic silver filigree calyx & glowing sapphire-cyan center */}
      <circle cx="0" cy="0" r="2.8" fill={`url(#${ids.silverId})`} stroke="#F7FBFF" strokeWidth="0.4" />
      <circle cx="0" cy="0" r="1.85" fill={`url(#${ids.crystalCenterId})`} />
      <circle cx="-0.55" cy="-0.55" r="0.65" fill="#FFFFFF" fillOpacity="0.95" />
    </g>
  );
}

/**
 * Silver & Icy-Cyan Guardian Leaf Blade
 */
function SilverGuardianLeaf({
  x,
  y,
  rotate = 0,
  scale = 1,
  ids,
}: {
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
  ids: SapphirePaletteIds;
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0 0 C4.2 -3.2 4.8 -10.2 0 -14 C-4.8 -10.2 -4.2 -3.2 0 0 Z"
        fill={`url(#${ids.icyLeafId})`}
        stroke={`url(#${ids.silverId})`}
        strokeWidth="0.58"
      />
      <line x1="0" y1="-1" x2="0" y2="-12.5" stroke="#F7FBFF" strokeWidth="0.45" strokeOpacity="0.78" />
    </g>
  );
}

/**
 * Celestial Silver Crescent Moon & 4-point Star Ornament
 */
function CrescentMoonCrest({
  cx,
  cy,
  scale = 1,
  rotate = 0,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  rotate?: number;
  ids: SapphirePaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M-7 -5.5 C-2 -8 5.5 -6.5 8 0 C5.5 6.5 -2 8 -7 5.5 C-2.2 4.8 1.2 2.4 1.2 0 C1.2 -2.4 -2.2 -4.8 -7 -5.5 Z"
        fill={`url(#${ids.moonGlowId})`}
        stroke="#F7FBFF"
        strokeWidth="0.5"
        strokeOpacity="0.88"
      />
      <path
        d="M-3.5 -2 L-2.7 -0.4 L-1 0.2 L-2.7 0.8 L-3.5 2.5 L-4.3 0.8 L-6 0.2 L-4.3 -0.4 Z"
        fill="#68ECFF"
      />
    </g>
  );
}

/**
 * Tiny glowing midnight-sapphire & icy-cyan celestial butterfly gently flying near outer corners
 */
function CelestialButterfly({
  wingSapphireId,
  wingCyanId,
  flightClass,
  posClass,
  delay,
}: {
  wingSapphireId: string;
  wingCyanId: string;
  flightClass: string;
  posClass: string;
  delay: string;
}) {
  return (
    <div
      className={`pointer-events-none absolute w-7 h-7 sm:w-8 sm:h-8 ${posClass} ${flightClass}`}
      style={{ animationDelay: delay }}
    >
      <span
        aria-hidden="true"
        className="absolute -inset-2 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(56,139,255,0.46) 0%, rgba(104,236,255,0.26) 48%, transparent 74%)',
        }}
      />
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="relative w-full h-full">
        {/* Left glowing sapphire & icy-cyan wings */}
        <g className="butterfly-wing-left" style={{ ['--flap-duration' as string]: '1.35s' }}>
          <path
            d="M20 19 C15 9 4 7 4 15 C4 20 12 22 20 20 Z"
            fill={`url(#${wingSapphireId})`}
            stroke="#E5EEF9"
            strokeWidth="0.65"
            strokeOpacity="0.9"
          />
          <path
            d="M20 21 C14 23 8 28 11 32 C14 35 19 29 20 22 Z"
            fill={`url(#${wingCyanId})`}
            stroke="#68ECFF"
            strokeWidth="0.55"
            strokeOpacity="0.84"
          />
        </g>

        {/* Right glowing sapphire & icy-cyan wings */}
        <g className="butterfly-wing-right" style={{ ['--flap-duration' as string]: '1.35s' }}>
          <path
            d="M20 19 C25 9 36 7 36 15 C36 20 28 22 20 20 Z"
            fill={`url(#${wingSapphireId})`}
            stroke="#E5EEF9"
            strokeWidth="0.65"
            strokeOpacity="0.9"
          />
          <path
            d="M20 21 C26 23 32 28 29 32 C26 35 21 29 20 22 Z"
            fill={`url(#${wingCyanId})`}
            stroke="#68ECFF"
            strokeWidth="0.55"
            strokeOpacity="0.84"
          />
        </g>

        {/* Silver body & antennae */}
        <ellipse cx="20" cy="21.5" rx="1.1" ry="5.4" fill="#F7FBFF" />
        <path d="M19.6 16.5 C18 13.6 16.5 12.6 15.5 12.9" stroke="#C4D2E6" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M20.4 16.5 C22 13.6 23.5 12.6 24.5 12.9" stroke="#C4D2E6" strokeWidth="0.7" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function CornerSapphireOrnament({
  corner,
  ids,
  delay,
}: {
  corner: 'tl' | 'tr' | 'bl' | 'br';
  ids: SapphirePaletteIds;
  delay: string;
}) {
  const placementClass: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
    tl: 'top-0 left-0',
    tr: 'top-0 right-0 -scale-x-100',
    bl: 'bottom-0 left-0 -scale-y-100',
    br: 'bottom-0 right-0 -scale-x-100 -scale-y-100',
  };

  return (
    <div
      className={`pointer-events-none absolute w-[58px] h-[58px] sm:w-[70px] sm:h-[70px] ${placementClass[corner]}`}
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
        className="w-full h-full animate-floral-sway"
        style={{ animationDelay: delay }}
      >
        {/* Metallic silver royal guardian filigree vines */}
        <path
          d="M12 66 C10 46 13 28 24 18 C36 9 50 10 66 12"
          stroke={`url(#${ids.silverId})`}
          strokeWidth="2.15"
          strokeLinecap="round"
        />
        <path
          d="M16.5 58 C17 37 26 21 58 16.5"
          stroke={`url(#${ids.midnightSilverId})`}
          strokeWidth="1.15"
          strokeLinecap="round"
        />

        {/* Scrollwork silver guardian flourishes */}
        <path
          d="M9 42 C3 37.5 3.8 28.5 9.8 27.8 C14 27.3 14.2 32.5 10.6 34.2"
          stroke={`url(#${ids.silverId})`}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M42 9 C37.5 3 28.5 3.8 27.8 9.8 C27.3 14 32.5 14.2 34.2 10.6"
          stroke={`url(#${ids.silverId})`}
          strokeWidth="1.35"
          strokeLinecap="round"
        />

        {/* Silver & icy-cyan guardian leaves */}
        <SilverGuardianLeaf x={11} y={36} rotate={-42} scale={0.92} ids={ids} />
        <SilverGuardianLeaf x={36} y={11} rotate={48} scale={0.92} ids={ids} />
        <SilverGuardianLeaf x={12} y={54} rotate={-62} scale={0.76} ids={ids} />
        <SilverGuardianLeaf x={54} y={12} rotate={28} scale={0.76} ids={ids} />

        {/* Flanking icy-blue crystal blooms */}
        <IcyCrystalFlower cx={13} cy={60} scale={0.44} ids={ids} />
        <IcyCrystalFlower cx={60} cy={13} scale={0.44} ids={ids} />

        {/* Corner centerpiece: Icy-blue crystal blossom + 3D sapphire diamond */}
        <IcyCrystalFlower cx={20.5} cy={20.5} scale={0.94} ids={ids} />
        <SapphireGem3D cx={7.5} cy={7.5} scale={0.74} shape="diamond" ids={ids} />

        {/* Crystal-white diamond facets & silver dew beads */}
        <circle cx="5.5" cy="21" r="1.55" fill="#F7FBFF" />
        <circle cx="21" cy="5.5" r="1.55" fill="#F7FBFF" />
        <circle cx="38" cy="17.5" r="1.25" fill="#68ECFF" />
        <circle cx="17.5" cy="38" r="1.25" fill="#68ECFF" />
      </svg>
    </div>
  );
}

/**
 * Reusable ModeratorFrame — MIDNIGHT SAPPHIRE: CELESTIAL GUARDIAN
 * Exclusively surrounds Moderator profile photos with a multi-layered exterior sapphire,
 * metallic silver, icy-cyan, and crystal-white guardian emblem while leaving the inner
 * portrait 100% untouched behind a deep midnight-navy matte separation border.
 */
export function ModeratorFrame({ children }: ModeratorFrameProps) {
  const rawId = useId().replace(/:/g, '');
  const ids: SapphirePaletteIds = {
    silverId: `ms-silv-${rawId}`,
    midnightSilverId: `ms-msilv-${rawId}`,
    sapphireGemId: `ms-gem-${rawId}`,
    icyPetalId: `ms-ipet-${rawId}`,
    crystalCenterId: `ms-ccen-${rawId}`,
    icyLeafId: `ms-ileaf-${rawId}`,
    moonGlowId: `ms-moon-${rawId}`,
    wingSapphireId: `ms-wings-${rawId}`,
    wingCyanId: `ms-wingc-${rawId}`,
  };

  const { ref: viewportRef, active: inViewport } = useViewportActive<HTMLDivElement>();

  return (
    <motion.div
      ref={viewportRef}
      initial={{ opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
      className={`relative w-full max-w-[244px] sm:max-w-[280px] aspect-square mx-auto shrink-0 p-[20px] sm:p-[24px] overflow-visible${
        inViewport ? '' : ' offscreen-paused'
      }`}
    >
      {/* Layer 1 (Back): Serene midnight-sapphire & icy-cyan ambient aura strictly outside frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2.6rem] transition-opacity duration-300 bg-[radial-gradient(circle_at_30%_24%,rgba(29,108,242,0.4)_0%,rgba(14,70,184,0.28)_38%,rgba(104,236,255,0.16)_58%,transparent_78%)] opacity-74 group-hover:opacity-100"
      />

      {/* Layer 3 (Outer Ornamentation): Midnight Sapphire Celestial Guardian Filigree, Gems, Crescent Moons & Butterflies */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[20] overflow-visible transition-transform duration-500 ease-out group-hover:scale-[1.015]"
      >
        {/* Scoped metallic silver, deep sapphire, icy-cyan & crystal-white gradients */}
        <svg className="absolute w-0 h-0 overflow-hidden" aria-hidden="true">
          <defs>
            <linearGradient id={ids.silverId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="42%" stopColor="#E5EEF9" />
              <stop offset="78%" stopColor="#A9BCD4" />
              <stop offset="100%" stopColor="#6D84A6" />
            </linearGradient>
            <linearGradient id={ids.midnightSilverId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9CF3FF" />
              <stop offset="50%" stopColor="#C4D2E6" />
              <stop offset="100%" stopColor="#3B62A8" />
            </linearGradient>
            <radialGradient id={ids.sapphireGemId} cx="34%" cy="28%" r="76%">
              <stop offset="0%" stopColor="#9CF3FF" />
              <stop offset="32%" stopColor="#2A7BFF" />
              <stop offset="72%" stopColor="#0C38A0" />
              <stop offset="100%" stopColor="#041242" />
            </radialGradient>
            <radialGradient id={ids.icyPetalId} cx="35%" cy="28%" r="76%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="46%" stopColor="#9CF3FF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#1D6CF2" stopOpacity="0.84" />
            </radialGradient>
            <radialGradient id={ids.crystalCenterId} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#68ECFF" />
              <stop offset="100%" stopColor="#0B3B9C" />
            </radialGradient>
            <linearGradient id={ids.icyLeafId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F7FBFF" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#68ECFF" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#0E46B8" stopOpacity="0.82" />
            </linearGradient>
            <linearGradient id={ids.moonGlowId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#E5EEF9" />
              <stop offset="100%" stopColor="#8DA3C0" />
            </linearGradient>
            <linearGradient id={ids.wingSapphireId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F7FBFF" stopOpacity="0.94" />
              <stop offset="48%" stopColor="#68ECFF" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#0E46B8" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id={ids.wingCyanId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9CF3FF" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#388BFF" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#081C54" stopOpacity="0.9" />
            </linearGradient>
          </defs>
        </svg>

        {/* Delicate metallic silver & icy-cyan filigree outer border rails */}
        <svg
          viewBox="0 0 300 300"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-[10px] sm:inset-[13px] w-[calc(100%-20px)] h-[calc(100%-20px)] sm:w-[calc(100%-26px)] sm:h-[calc(100%-26px)] opacity-92 group-hover:opacity-100 transition-opacity duration-300"
        >
          <rect
            x="6"
            y="6"
            width="288"
            height="288"
            rx="26"
            stroke={`url(#${ids.silverId})`}
            strokeWidth="1.5"
            strokeDasharray="14 4 3 4"
          />
          <rect
            x="10"
            y="10"
            width="280"
            height="280"
            rx="23"
            stroke={`url(#${ids.midnightSilverId})`}
            strokeWidth="0.95"
            strokeOpacity="0.78"
          />
        </svg>

        {/* Top Center Celestial Guardian Emblem: Crescent Moon, Royal Sapphire Crest & Icy Flowers */}
        <div className="absolute -top-[3px] sm:-top-[2px] left-1/2 -translate-x-1/2 w-36 sm:w-40 h-11 sm:h-12">
          <svg
            viewBox="0 0 164 52"
            fill="none"
            aria-hidden="true"
            className="w-full h-full animate-floral-sway"
          >
            {/* Silver royal guardian winged filigree */}
            <path
              d="M10 32 C25 32 35 21 49 19 C59 18 65 24 71 25"
              stroke={`url(#${ids.silverId})`}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M154 32 C139 32 129 21 115 19 C105 18 99 24 93 25"
              stroke={`url(#${ids.silverId})`}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M24 25 C32 14 46 12 58 17"
              stroke={`url(#${ids.midnightSilverId})`}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M140 25 C132 14 118 12 106 17"
              stroke={`url(#${ids.midnightSilverId})`}
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Guardian tiara arch & celestial crescent moons */}
            <path
              d="M65 23 L72 10 L82 4.5 L92 10 L99 23"
              stroke={`url(#${ids.silverId})`}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <CrescentMoonCrest cx={43} cy={21} scale={0.76} rotate={-22} ids={ids} />
            <CrescentMoonCrest cx={121} cy={21} scale={0.76} rotate={202} ids={ids} />

            {/* Silver guardian leaves */}
            <SilverGuardianLeaf x={59} y={24} rotate={-58} scale={0.85} ids={ids} />
            <SilverGuardianLeaf x={105} y={24} rotate={58} scale={0.85} ids={ids} />

            {/* Centerpiece 3D Octagonal Sapphire Gemstone & flanking Icy Crystal Blooms */}
            <SapphireGem3D cx={82} cy={21} scale={1.18} shape="octagonal" ids={ids} />
            <SapphireGem3D cx={82} cy={7.5} scale={0.62} shape="diamond" ids={ids} />
            <IcyCrystalFlower cx={55} cy={23} scale={0.54} ids={ids} />
            <IcyCrystalFlower cx={109} cy={23} scale={0.54} ids={ids} />

            {/* Crystal-white & icy-cyan celestial stars */}
            <path d="M29 19.5 L30.2 22.8 L33.5 24 L30.2 25.2 L29 28.5 L27.8 25.2 L24.5 24 L27.8 22.8 Z" fill="#F7FBFF" />
            <path d="M135 19.5 L136.2 22.8 L139.5 24 L136.2 25.2 L135 28.5 L133.8 25.2 L130.5 24 L133.8 22.8 Z" fill="#F7FBFF" />
          </svg>
        </div>

        {/* Bottom Center Guardian Sapphire Pendant & Silver Star Finial */}
        <div className="absolute -bottom-[3px] sm:-bottom-[2px] left-1/2 -translate-x-1/2 w-32 sm:w-36 h-9 sm:h-10">
          <svg
            viewBox="0 0 140 44"
            fill="none"
            aria-hidden="true"
            className="w-full h-full"
          >
            <path
              d="M14 13 C32 14 46 22 70 22 C94 22 108 14 126 13"
              stroke={`url(#${ids.silverId})`}
              strokeWidth="1.95"
              strokeLinecap="round"
            />
            <path
              d="M42 17 C50 26 60 29 70 31 C80 29 90 26 98 17"
              stroke={`url(#${ids.midnightSilverId})`}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <SilverGuardianLeaf x={50} y={20} rotate={-118} scale={0.72} ids={ids} />
            <SilverGuardianLeaf x={90} y={20} rotate={118} scale={0.72} ids={ids} />
            <IcyCrystalFlower cx={70} cy={19} scale={0.62} ids={ids} />
            <SapphireGem3D cx={70} cy={34} scale={0.82} shape="teardrop" ids={ids} />
            <circle cx="31" cy="15.5" r="1.5" fill="#F7FBFF" />
            <circle cx="109" cy="15.5" r="1.5" fill="#F7FBFF" />
          </svg>
        </div>

        {/* Left & Right Side Silver Floral Vines, Crescent Accents & Sapphire Teardrops */}
        <div className="absolute -left-[1px] top-1/2 -translate-y-1/2 w-8 sm:w-9 h-28 sm:h-32">
          <svg
            viewBox="0 0 36 128"
            fill="none"
            aria-hidden="true"
            className="w-full h-full animate-floral-sway"
            style={{ animationDelay: '0.6s' }}
          >
            <path
              d="M24 10 C12 28 11 46 18 64 C11 82 12 100 24 118"
              stroke={`url(#${ids.silverId})`}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M19 26 C12 36 13 52 17 64 C13 76 12 92 19 102"
              stroke={`url(#${ids.midnightSilverId})`}
              strokeWidth="1.05"
              strokeLinecap="round"
            />
            <SilverGuardianLeaf x={15} y={46} rotate={-45} scale={0.78} ids={ids} />
            <SilverGuardianLeaf x={15} y={82} rotate={-135} scale={0.78} ids={ids} />
            <IcyCrystalFlower cx={16.5} cy={64} scale={0.58} ids={ids} />
            <SapphireGem3D cx={13.5} cy={30} scale={0.58} shape="teardrop" ids={ids} />
            <SapphireGem3D cx={13.5} cy={98} scale={0.58} shape="diamond" ids={ids} />
          </svg>
        </div>

        <div className="absolute -right-[1px] top-1/2 -translate-y-1/2 w-8 sm:w-9 h-28 sm:h-32 -scale-x-100">
          <svg
            viewBox="0 0 36 128"
            fill="none"
            aria-hidden="true"
            className="w-full h-full animate-floral-sway"
            style={{ animationDelay: '1.7s' }}
          >
            <path
              d="M24 10 C12 28 11 46 18 64 C11 82 12 100 24 118"
              stroke={`url(#${ids.silverId})`}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M19 26 C12 36 13 52 17 64 C13 76 12 92 19 102"
              stroke={`url(#${ids.midnightSilverId})`}
              strokeWidth="1.05"
              strokeLinecap="round"
            />
            <SilverGuardianLeaf x={15} y={46} rotate={-45} scale={0.78} ids={ids} />
            <SilverGuardianLeaf x={15} y={82} rotate={-135} scale={0.78} ids={ids} />
            <IcyCrystalFlower cx={16.5} cy={64} scale={0.58} ids={ids} />
            <SapphireGem3D cx={13.5} cy={30} scale={0.58} shape="teardrop" ids={ids} />
            <SapphireGem3D cx={13.5} cy={98} scale={0.58} shape="diamond" ids={ids} />
          </svg>
        </div>

        {/* 4 Corner Sapphire & Silver Filigree Ornaments */}
        <CornerSapphireOrnament corner="tl" ids={ids} delay="0s" />
        <CornerSapphireOrnament corner="tr" ids={ids} delay="1.1s" />
        <CornerSapphireOrnament corner="bl" ids={ids} delay="2.1s" />
        <CornerSapphireOrnament corner="br" ids={ids} delay="0.7s" />

        {/* 2 Tiny Glowing Celestial Butterflies slowly flying around exterior corners */}
        <CelestialButterfly
          wingSapphireId={ids.wingSapphireId}
          wingCyanId={ids.wingCyanId}
          flightClass="animate-crystal-butterfly-a"
          posClass="top-[9%] -left-[3px] sm:-left-[5px]"
          delay="0.3s"
        />
        <CelestialButterfly
          wingSapphireId={ids.wingSapphireId}
          wingCyanId={ids.wingCyanId}
          flightClass="animate-crystal-butterfly-b"
          posClass="bottom-[10%] -right-[3px] sm:-right-[5px]"
          delay="1.6s"
        />

        {/* 4 Subtle Icy-Cyan & Crystal-White Celestial Particles orbiting the silver frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[18px] sm:inset-[22px] rounded-[24px]"
        >
          {[0, -2.6, -5.2, -7.8].map((delaySec, idx) => (
            <span
              key={idx}
              className="absolute top-0 left-0 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full animate-frame-orbit"
              style={{
                animationDelay: `${delaySec}s`,
                background:
                  idx % 2 === 0
                    ? 'radial-gradient(circle, #FFFFFF 0%, #68ECFF 58%, rgba(104,236,255,0) 100%)'
                    : 'radial-gradient(circle, #F7FBFF 0%, #388BFF 60%, rgba(56,139,255,0) 100%)',
                boxShadow:
                  idx % 2 === 0
                    ? '0 0 9px #68ECFF, 0 0 16px rgba(56,139,255,0.75)'
                    : '0 0 9px #E5EEF9, 0 0 15px rgba(104,236,255,0.68)',
              }}
            />
          ))}
        </div>

        {/* Celestial Stars & Diamond Specular Sparkles strictly outside the frame */}
        {CELESTIAL_STARS.map((pt, idx) =>
          pt.kind === 'dust' ? (
            <span
              key={idx}
              className={`absolute ${pt.posClass} rounded-full animate-frame-twinkle opacity-60 group-hover:opacity-95 transition-opacity duration-300`}
              style={{
                width: `${pt.size}px`,
                height: `${pt.size}px`,
                animationDelay: pt.delay,
                backgroundColor: pt.color,
                boxShadow: `0 0 8px ${pt.color}`,
              }}
            />
          ) : (
            <svg
              key={idx}
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className={`absolute ${pt.posClass} ${
                pt.kind === 'diamond' ? 'animate-diamond-glint' : 'animate-frame-twinkle'
              } opacity-70 group-hover:opacity-100 transition-opacity duration-300`}
              style={{
                width: `${pt.size}px`,
                height: `${pt.size}px`,
                animationDelay: pt.delay,
              }}
            >
              <circle cx="8" cy="8" r="6.8" fill={pt.color} fillOpacity="0.2" />
              <circle cx="8" cy="8" r="3.8" fill={pt.color} fillOpacity="0.34" />
              <path
                d="M8 0.5 L9.6 6.4 L15.5 8 L9.6 9.6 L8 15.5 L6.4 9.6 L0.5 8 L6.4 6.4 Z"
                fill={pt.color}
              />
            </svg>
          )
        )}
      </div>

      {/* Layer 2 (Animated Sapphire & Metallic Silver Bezel): Isolated 100% from inner photo */}
      <div
        className="relative z-10 w-full h-full rounded-[22px] p-[9px] sm:p-[11px] transition-shadow duration-300 shadow-[0_18px_42px_rgba(2,6,24,0.92),0_0_24px_rgba(29,108,242,0.32),0_0_0_1px_rgba(196,210,230,0.52)] group-hover:shadow-[0_22px_52px_rgba(2,6,24,0.96),0_0_34px_rgba(56,139,255,0.46),0_0_52px_rgba(104,236,255,0.28),0_0_0_1px_rgba(247,251,255,0.9)]"
        style={{
          backgroundImage:
            'linear-gradient(145deg, #0D2C7A 0%, #050F30 50%, #103284 100%)',
        }}
      >
        {/* Masked rotating sapphire crystal shimmer ring constrained to outer border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[22px] p-[3px] sm:p-[3.5px] profile-frame-ring-mask overflow-hidden opacity-92 group-hover:opacity-100 transition-opacity duration-300"
        >
          <div
            className="absolute -inset-[65%] animate-frame-spin-slow"
            style={{
              backgroundImage:
                'conic-gradient(from 0deg, rgba(14,70,184,0.82) 0deg, rgba(247,251,255,0.98) 32deg, rgba(104,236,255,0.92) 72deg, rgba(29,108,242,0.88) 124deg, rgba(8,23,68,0.84) 178deg, rgba(229,238,249,0.95) 218deg, rgba(56,139,255,0.92) 264deg, rgba(104,236,255,0.86) 314deg, rgba(14,70,184,0.82) 360deg)',
            }}
          />
          <div
            className="absolute -inset-[40%] animate-gold-wave"
            style={{
              background:
                'linear-gradient(90deg, transparent 26%, rgba(247,251,255,0.92) 48%, rgba(104,236,255,0.5) 55%, transparent 74%)',
            }}
          />
        </div>

        {/* Soft sapphire blue & metallic silver light travelling smoothly along the border */}
        <svg
          viewBox="0 0 240 240"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-84 group-hover:opacity-100 transition-opacity duration-300"
        >
          <rect
            x="2"
            y="2"
            width="236"
            height="236"
            rx="20"
            pathLength={400}
            stroke="#68ECFF"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray="72 128"
            className="animate-frame-energy"
          />
          <rect
            x="2"
            y="2"
            width="236"
            height="236"
            rx="20"
            pathLength={400}
            stroke="#E5EEF9"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeDasharray="26 174"
            className="animate-frame-energy"
          />
        </svg>

        {/* Layer 4 Matte Separation (z-30): Opaque Deep Midnight Navy gap protects photo 100% */}
        <div
          className="relative z-30 w-full h-full rounded-[15px] p-[3px] sm:p-[3.5px]"
          style={{
            backgroundColor: '#030A20',
            boxShadow: 'inset 0 0 0 1px rgba(196, 210, 230, 0.44)',
          }}
        >
          {/* Untouched, static, unobstructed original profile photograph container */}
          <div className="relative z-30 w-full h-full rounded-[12px] overflow-hidden bg-[#030B22]">
            {children}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
