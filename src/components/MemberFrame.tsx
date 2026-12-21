import { useId, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useViewportActive } from '../hooks/useViewportActive';

interface MemberFrameProps {
  children: ReactNode;
}

interface PastelPaletteIds {
  champagneSilverId: string;
  blushPetalId: string;
  peachPetalId: string;
  lavenderPetalId: string;
  mintLeafId: string;
  pearlId: string;
  crystalDropId: string;
  heartJewelId: string;
  wingBlushId: string;
  wingMintLavId: string;
}

const FLOATING_PETALS = [
  { posClass: 'top-[4px] left-[28%]', rotate: -18, tone: 'blush' as const, animClass: 'animate-petal-float-a', delay: '0.1s' },
  { posClass: 'top-[29%] left-[1px]', rotate: 24, tone: 'peach' as const, animClass: 'animate-petal-float-b', delay: '1.1s' },
  { posClass: 'top-[69%] right-[1px]', rotate: -26, tone: 'blush' as const, animClass: 'animate-petal-float-c', delay: '0.6s' },
  { posClass: 'bottom-[4px] left-[30%]', rotate: 14, tone: 'peach' as const, animClass: 'animate-petal-float-a', delay: '1.9s' },
  { posClass: 'top-[32%] right-[2px]', rotate: 38, tone: 'lavender' as const, animClass: 'animate-petal-float-b', delay: '2.3s' },
] as const;

const DREAMLIGHT_SPARKLES = [
  { posClass: 'top-[2px] left-[19%]', size: 8, color: '#FFF9FC', kind: 'star' as const, delay: '0.2s' },
  { posClass: 'top-[3px] right-[19%]', size: 7, color: '#FFB3D1', kind: 'twinkle' as const, delay: '1.3s' },
  { posClass: 'top-[22%] left-[2px]', size: 7, color: '#A6F5DC', kind: 'twinkle' as const, delay: '0.8s' },
  { posClass: 'top-[48%] left-[2px]', size: 4, color: '#FFC7A6', kind: 'dust' as const, delay: '1.8s' },
  { posClass: 'top-[80%] left-[2px]', size: 8, color: '#D9BFFF', kind: 'star' as const, delay: '2.2s' },
  { posClass: 'top-[21%] right-[2px]', size: 7, color: '#FFF9FC', kind: 'twinkle' as const, delay: '1.5s' },
  { posClass: 'top-[52%] right-[2px]', size: 4, color: '#A6F5DC', kind: 'dust' as const, delay: '0.5s' },
  { posClass: 'top-[79%] right-[2px]', size: 8, color: '#FFB3D1', kind: 'star' as const, delay: '1.0s' },
  { posClass: 'bottom-[3px] left-[20%]', size: 7, color: '#FFC7A6', kind: 'twinkle' as const, delay: '2.4s' },
  { posClass: 'bottom-[2px] right-[20%]', size: 8, color: '#FFF9FC', kind: 'star' as const, delay: '1.1s' },
] as const;

/**
 * Layered 3D Pastel Cherry/Dream Blossom with soft blush/peach/lavender outer petals,
 * pearl-white inner petals, delicate stamen filaments, and luminous pearl heart.
 */
function PastelBlossom3D({
  cx,
  cy,
  scale = 1,
  tone = 'blush',
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  tone?: 'blush' | 'peach' | 'lavender';
  ids: PastelPaletteIds;
}) {
  const petalFill =
    tone === 'peach'
      ? ids.peachPetalId
      : tone === 'lavender'
        ? ids.lavenderPetalId
        : ids.blushPetalId;

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle cx="0.6" cy="1.4" r="12.5" fill="rgba(22, 10, 34, 0.54)" />

      {/* Outer 5 sculpted cherry blossom notched petals */}
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M0 -1.8 C4.8 -4.2 6.8 -9.5 3.6 -12.6 C1.8 -14 0.7 -12.4 0 -11.4 C-0.7 -12.4 -1.8 -14 -3.6 -12.6 C-6.8 -9.5 -4.8 -4.2 0 -1.8 Z"
            fill={`url(#${petalFill})`}
            stroke="#FFF9FC"
            strokeWidth="0.48"
            strokeOpacity="0.86"
          />
          <line
            x1="0"
            y1="-3"
            x2="0"
            y2="-9.6"
            stroke="#FFF9FC"
            strokeWidth="0.45"
            strokeOpacity="0.62"
          />
        </g>
      ))}

      {/* Inner offset 5 soft pearl-lavender petals */}
      {[36, 108, 180, 252, 324].map((deg) => (
        <path
          key={deg}
          transform={`rotate(${deg})`}
          d="M0 -1 C2.6 -3 3.4 -6.6 0 -8.2 C-3.4 -6.6 -2.6 -3 0 -1 Z"
          fill="#FFF9FC"
          fillOpacity="0.68"
          stroke={`url(#${ids.lavenderPetalId})`}
          strokeWidth="0.4"
        />
      ))}

      {/* Delicate champagne-silver stamen rays & pearl center */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <line x1="0" y1="-1.5" x2="0" y2="-4.2" stroke="#FFE9D6" strokeWidth="0.45" />
          <circle cx="0" cy="-4.5" r="0.65" fill="#FFF9FC" />
        </g>
      ))}
      <circle cx="0" cy="0" r="2.2" fill={`url(#${ids.pearlId})`} />
    </g>
  );
}

/**
 * Pastel Mint translucent blossom leaf with champagne-silver vein
 */
function PastelMintLeaf({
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
  ids: PastelPaletteIds;
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0 0 C4.5 -3 5.2 -10 0 -13.8 C-5.2 -10 -4.5 -3 0 0 Z"
        fill={`url(#${ids.mintLeafId})`}
        stroke="#FFF9FC"
        strokeWidth="0.52"
        strokeOpacity="0.82"
      />
      <line x1="0" y1="-1" x2="0" y2="-12" stroke="#FFF9FC" strokeWidth="0.45" strokeOpacity="0.72" />
    </g>
  );
}

/**
 * Delicate Pastel Heart Jewel framed in Champagne Silver
 */
function PastelHeartCharm({
  cx,
  cy,
  scale = 1,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  ids: PastelPaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <path
        d="M0 6.2 C-0.5 5.8 -6.2 1.8 -6.2 -2.2 C-6.2 -4.8 -4.1 -6.6 -1.8 -6.6 C-0.6 -6.6 0.1 -5.8 0 -4.8 C-0.1 -5.8 0.6 -6.6 1.8 -6.6 C4.1 -6.6 6.2 -4.8 6.2 -2.2 C6.2 1.8 0.5 5.8 0 6.2 Z"
        fill={`url(#${ids.heartJewelId})`}
        stroke={`url(#${ids.champagneSilverId})`}
        strokeWidth="0.95"
      />
      <circle cx="-2.2" cy="-3.1" r="1" fill="#FFFFFF" fillOpacity="0.88" />
    </g>
  );
}

/**
 * Small glistening crystal droplet suspended from blossom branches
 */
function CrystalDroplet({
  cx,
  cy,
  scale = 1,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  ids: PastelPaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <path
        d="M0 -4.8 C1.8 -2 3.2 0.2 3.2 2 C3.2 3.9 1.8 5.2 0 5.2 C-1.8 5.2 -3.2 3.9 -3.2 2 C-3.2 0.2 -1.8 -2 0 -4.8 Z"
        fill={`url(#${ids.crystalDropId})`}
        stroke="#FFF9FC"
        strokeWidth="0.55"
      />
      <circle cx="-0.8" cy="1" r="0.7" fill="#FFFFFF" fillOpacity="0.92" />
    </g>
  );
}

/**
 * Tiny butterfly with translucent pastel blush-peach & lavender-mint wings
 */
function PastelButterfly({
  wingBlushId,
  wingMintLavId,
  flightClass,
  posClass,
  delay,
}: {
  wingBlushId: string;
  wingMintLavId: string;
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
            'radial-gradient(circle, rgba(255,179,209,0.46) 0%, rgba(166,245,220,0.24) 48%, transparent 74%)',
        }}
      />
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="relative w-full h-full">
        <g className="butterfly-wing-left" style={{ ['--flap-duration' as string]: '1.2s' }}>
          <path
            d="M20 19 C15 9 4 7 4 15 C4 20 12 22 20 20 Z"
            fill={`url(#${wingBlushId})`}
            stroke="#FFF9FC"
            strokeWidth="0.65"
            strokeOpacity="0.9"
          />
          <path
            d="M20 21 C14 23 8 28 11 32 C14 35 19 29 20 22 Z"
            fill={`url(#${wingMintLavId})`}
            stroke="#FFF9FC"
            strokeWidth="0.55"
            strokeOpacity="0.82"
          />
        </g>

        <g className="butterfly-wing-right" style={{ ['--flap-duration' as string]: '1.2s' }}>
          <path
            d="M20 19 C25 9 36 7 36 15 C36 20 28 22 20 20 Z"
            fill={`url(#${wingBlushId})`}
            stroke="#FFF9FC"
            strokeWidth="0.65"
            strokeOpacity="0.9"
          />
          <path
            d="M20 21 C26 23 32 28 29 32 C26 35 21 29 20 22 Z"
            fill={`url(#${wingMintLavId})`}
            stroke="#FFF9FC"
            strokeWidth="0.55"
            strokeOpacity="0.82"
          />
        </g>

        <ellipse cx="20" cy="21.5" rx="1.1" ry="5.3" fill="#FFF9FC" />
        <path d="M19.6 16.5 C18 13.6 16.5 12.6 15.5 12.9" stroke="#EFEAE6" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M20.4 16.5 C22 13.6 23.5 12.6 24.5 12.9" stroke="#EFEAE6" strokeWidth="0.7" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function CornerBlossomBouquet({
  corner,
  ids,
  delay,
}: {
  corner: 'tl' | 'tr' | 'br' | 'bl';
  ids: PastelPaletteIds;
  delay: string;
}) {
  const placementClass: Record<'tl' | 'tr' | 'br' | 'bl', string> = {
    tl: 'top-0 left-0',
    tr: 'top-0 right-0 -scale-x-100',
    bl: 'bottom-0 left-0 -scale-y-100',
    br: 'bottom-0 right-0 -scale-x-100 -scale-y-100',
  };

  return (
    <div
      className={`pointer-events-none absolute w-[60px] h-[60px] sm:w-[72px] sm:h-[72px] ${placementClass[corner]}`}
    >
      <svg
        viewBox="0 0 82 82"
        fill="none"
        aria-hidden="true"
        className="w-full h-full animate-blossom-bloom"
        style={{ animationDelay: delay }}
      >
        {/* Delicate champagne-silver cherry blossom branches curving around the corner */}
        <path
          d="M12 68 C10 47 13 28 24 18 C36 9 50 10 68 12"
          stroke={`url(#${ids.champagneSilverId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M16 58 C17 38 25 22 58 16"
          stroke={`url(#${ids.champagneSilverId})`}
          strokeWidth="1.15"
          strokeOpacity="0.82"
          strokeLinecap="round"
        />

        {/* Delicate curved branch twigs & pearl buds */}
        <path
          d="M9 42 C3.5 38 4 29 10 28 C14 27.5 14 32.5 10.5 34"
          stroke={`url(#${ids.champagneSilverId})`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M42 9 C38 3.5 29 4 28 10 C27.5 14 32.5 14 34 10.5"
          stroke={`url(#${ids.champagneSilverId})`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Pastel Mint leaves */}
        <PastelMintLeaf x={11} y={36} rotate={-42} scale={0.95} ids={ids} />
        <PastelMintLeaf x={36} y={11} rotate={48} scale={0.95} ids={ids} />
        <PastelMintLeaf x={12} y={55} rotate={-62} scale={0.78} ids={ids} />
        <PastelMintLeaf x={55} y={12} rotate={28} scale={0.78} ids={ids} />

        {/* Rich Corner Trio of 3D Pastel Blossoms (Blush Pink, Peach & Lavender) */}
        <PastelBlossom3D cx={13.5} cy={59} scale={0.48} tone="peach" ids={ids} />
        <PastelBlossom3D cx={59} cy={13.5} scale={0.48} tone="lavender" ids={ids} />
        <PastelBlossom3D cx={20.5} cy={20.5} scale={0.96} tone="blush" ids={ids} />
        <PastelBlossom3D cx={35} cy={17} scale={0.54} tone="peach" ids={ids} />

        {/* Delicate Pearl Ornaments & Crystal Droplet */}
        <circle cx="6.5" cy="7.5" r="2.5" fill={`url(#${ids.pearlId})`} />
        <circle cx="5.5" cy="22" r="1.75" fill={`url(#${ids.pearlId})`} />
        <circle cx="22" cy="5.5" r="1.75" fill={`url(#${ids.pearlId})`} />
        <CrystalDroplet cx={15} cy={32} scale={0.72} ids={ids} />
      </svg>
    </div>
  );
}

/**
 * Reusable MemberFrame — ENCHANTED BLOSSOM: DREAMLIGHT FRAME
 * Exclusively surrounds General Members' profile photographs with pastel cherry blossoms,
 * translucent butterflies, floating petals, pearls, crystal droplets, and delicate hearts
 * strictly outside an opaque dark separation matte border.
 */
export function MemberFrame({ children }: MemberFrameProps) {
  const rawId = useId().replace(/:/g, '');
  const ids: PastelPaletteIds = {
    champagneSilverId: `eb-csilv-${rawId}`,
    blushPetalId: `eb-blush-${rawId}`,
    peachPetalId: `eb-peach-${rawId}`,
    lavenderPetalId: `eb-lav-${rawId}`,
    mintLeafId: `eb-mint-${rawId}`,
    pearlId: `eb-pearl-${rawId}`,
    crystalDropId: `eb-cdrop-${rawId}`,
    heartJewelId: `eb-heart-${rawId}`,
    wingBlushId: `eb-wblush-${rawId}`,
    wingMintLavId: `eb-wmint-${rawId}`,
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
      {/* Layer 1 (Back): Soft pastel dreamlight halo strictly outside the frame boundary */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2.6rem] transition-opacity duration-300 bg-[radial-gradient(circle_at_28%_24%,rgba(255,179,209,0.34)_0%,rgba(217,191,255,0.26)_38%,rgba(166,245,220,0.16)_58%,transparent_78%)] opacity-74 group-hover:opacity-100"
      />

      {/* Layer 3 (Outer Ornamentation): Pastel Blossoms, Cherry Branches, Hearts, Pearls, Butterflies & Floating Petals */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[20] overflow-visible transition-transform duration-500 ease-out group-hover:scale-[1.015]"
      >
        {/* Scoped pastel floral, pearl & champagne-silver gradients */}
        <svg className="absolute w-0 h-0 overflow-hidden" aria-hidden="true">
          <defs>
            <linearGradient id={ids.champagneSilverId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9FC" />
              <stop offset="45%" stopColor="#EFEAE6" />
              <stop offset="80%" stopColor="#C9C3D1" />
              <stop offset="100%" stopColor="#9E97A8" />
            </linearGradient>
            <radialGradient id={ids.blushPetalId} cx="35%" cy="28%" r="76%">
              <stop offset="0%" stopColor="#FFF9FC" />
              <stop offset="46%" stopColor="#FFB3D1" />
              <stop offset="100%" stopColor="#F272A8" />
            </radialGradient>
            <radialGradient id={ids.peachPetalId} cx="35%" cy="28%" r="76%">
              <stop offset="0%" stopColor="#FFF9F4" />
              <stop offset="48%" stopColor="#FFC7A6" />
              <stop offset="100%" stopColor="#F28C66" />
            </radialGradient>
            <radialGradient id={ids.lavenderPetalId} cx="35%" cy="28%" r="76%">
              <stop offset="0%" stopColor="#FFF9FC" />
              <stop offset="48%" stopColor="#D9BFFF" />
              <stop offset="100%" stopColor="#A67CEB" />
            </radialGradient>
            <linearGradient id={ids.mintLeafId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5FFFB" stopOpacity="0.94" />
              <stop offset="50%" stopColor="#A6F5DC" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#58C9A8" stopOpacity="0.88" />
            </linearGradient>
            <radialGradient id={ids.pearlId} cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="58%" stopColor="#FFF5FA" />
              <stop offset="100%" stopColor="#CEC5D8" />
            </radialGradient>
            <radialGradient id={ids.crystalDropId} cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="52%" stopColor="#A6F5DC" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#D9BFFF" stopOpacity="0.85" />
            </radialGradient>
            <radialGradient id={ids.heartJewelId} cx="34%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#FFF9FC" />
              <stop offset="42%" stopColor="#FFB3D1" />
              <stop offset="100%" stopColor="#E6699F" />
            </radialGradient>
            <linearGradient id={ids.wingBlushId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9FC" stopOpacity="0.94" />
              <stop offset="50%" stopColor="#FFB3D1" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#FFC7A6" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id={ids.wingMintLavId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A6F5DC" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#D9BFFF" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#B897F2" stopOpacity="0.9" />
            </linearGradient>
          </defs>
        </svg>

        {/* Delicate champagne-silver filigree border rails */}
        <svg
          viewBox="0 0 300 300"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-[10px] sm:inset-[13px] w-[calc(100%-20px)] h-[calc(100%-20px)] sm:w-[calc(100%-26px)] sm:h-[calc(100%-26px)] opacity-90 group-hover:opacity-100 transition-opacity duration-300"
        >
          <rect
            x="6"
            y="6"
            width="288"
            height="288"
            rx="26"
            stroke={`url(#${ids.champagneSilverId})`}
            strokeWidth="1.45"
            strokeDasharray="10 4 3 4"
          />
          <rect
            x="10"
            y="10"
            width="280"
            height="280"
            rx="23"
            stroke="#FFB3D1"
            strokeWidth="0.85"
            strokeOpacity="0.62"
          />
        </svg>

        {/* Top Centerpiece: Cherry Blossom Arch, Pastel Heart Crest & Dreamlight Blossoms */}
        <div className="absolute -top-[3px] sm:-top-[2px] left-1/2 -translate-x-1/2 w-36 sm:w-40 h-11 sm:h-12">
          <svg
            viewBox="0 0 164 52"
            fill="none"
            aria-hidden="true"
            className="w-full h-full animate-blossom-bloom"
          >
            {/* Champagne-silver cherry blossom branches */}
            <path
              d="M12 31 C28 31 37 21 51 19 C60 18 65 24 72 25"
              stroke={`url(#${ids.champagneSilverId})`}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M152 31 C136 31 127 21 113 19 C104 18 99 24 92 25"
              stroke={`url(#${ids.champagneSilverId})`}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M27 25 C34 15 47 13 58 17"
              stroke="#FFB3D1"
              strokeWidth="1.15"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />
            <path
              d="M137 25 C130 15 117 13 106 17"
              stroke="#A6F5DC"
              strokeWidth="1.15"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />

            <PastelMintLeaf x={59} y={24} rotate={-58} scale={0.86} ids={ids} />
            <PastelMintLeaf x={105} y={24} rotate={58} scale={0.86} ids={ids} />

            {/* Delicate pastel heart charm & flanking cherry blossoms */}
            <PastelHeartCharm cx={82} cy={9.5} scale={0.86} ids={ids} />
            <PastelBlossom3D cx={82} cy={23} scale={0.88} tone="blush" ids={ids} />
            <PastelBlossom3D cx={54} cy={22} scale={0.56} tone="peach" ids={ids} />
            <PastelBlossom3D cx={110} cy={22} scale={0.56} tone="lavender" ids={ids} />

            {/* Pearl beads & tiny glowing mint/blush buds */}
            <circle cx="30" cy="24" r="1.9" fill={`url(#${ids.pearlId})`} />
            <circle cx="134" cy="24" r="1.9" fill={`url(#${ids.pearlId})`} />
            <CrystalDroplet cx={40} cy={22} scale={0.62} ids={ids} />
            <CrystalDroplet cx={124} cy={22} scale={0.62} ids={ids} />
          </svg>
        </div>

        {/* Bottom Centerpiece: Friendship Heart Charm, Crystal Drop & Pastel Blossom Garland */}
        <div className="absolute -bottom-[3px] sm:-bottom-[2px] left-1/2 -translate-x-1/2 w-32 sm:w-36 h-9 sm:h-10">
          <svg
            viewBox="0 0 140 44"
            fill="none"
            aria-hidden="true"
            className="w-full h-full"
          >
            <path
              d="M16 13 C33 14 47 22 70 22 C93 22 107 14 124 13"
              stroke={`url(#${ids.champagneSilverId})`}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M44 17 C52 26 61 29 70 31 C79 29 88 26 96 17"
              stroke="#FFB3D1"
              strokeWidth="1.15"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />
            <PastelMintLeaf x={51} y={20} rotate={-118} scale={0.72} ids={ids} />
            <PastelMintLeaf x={89} y={20} rotate={118} scale={0.72} ids={ids} />
            <PastelBlossom3D cx={56} cy={19} scale={0.44} tone="lavender" ids={ids} />
            <PastelBlossom3D cx={84} cy={19} scale={0.44} tone="peach" ids={ids} />
            <PastelBlossom3D cx={70} cy={19} scale={0.62} tone="blush" ids={ids} />
            <PastelHeartCharm cx={70} cy={34.5} scale={0.76} ids={ids} />
            <circle cx="32" cy="15.5" r="1.7" fill={`url(#${ids.pearlId})`} />
            <circle cx="108" cy="15.5" r="1.7" fill={`url(#${ids.pearlId})`} />
          </svg>
        </div>

        {/* Left & Right Balanced Pastel Blossom Side Branches */}
        <div className="absolute -left-[1px] top-1/2 -translate-y-1/2 w-8 sm:w-9 h-28 sm:h-32">
          <svg
            viewBox="0 0 36 128"
            fill="none"
            aria-hidden="true"
            className="w-full h-full animate-floral-sway"
            style={{ animationDelay: '0.6s' }}
          >
            <path
              d="M24 12 C13 30 12 46 18 64 C12 82 13 98 24 116"
              stroke={`url(#${ids.champagneSilverId})`}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <PastelMintLeaf x={15} y={46} rotate={-45} scale={0.75} ids={ids} />
            <PastelMintLeaf x={15} y={82} rotate={-135} scale={0.75} ids={ids} />
            <PastelBlossom3D cx={16.5} cy={64} scale={0.58} tone="lavender" ids={ids} />
            <circle cx="14.5" cy="31" r="1.7" fill={`url(#${ids.pearlId})`} />
            <CrystalDroplet cx={14.5} cy={97} scale={0.68} ids={ids} />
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
              d="M24 12 C13 30 12 46 18 64 C12 82 13 98 24 116"
              stroke={`url(#${ids.champagneSilverId})`}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <PastelMintLeaf x={15} y={46} rotate={-45} scale={0.75} ids={ids} />
            <PastelMintLeaf x={15} y={82} rotate={-135} scale={0.75} ids={ids} />
            <PastelBlossom3D cx={16.5} cy={64} scale={0.58} tone="peach" ids={ids} />
            <circle cx="14.5" cy="31" r="1.7" fill={`url(#${ids.pearlId})`} />
            <CrystalDroplet cx={14.5} cy={97} scale={0.68} ids={ids} />
          </svg>
        </div>

        {/* 4 Rich Pastel Blossom Corner Bouquets */}
        <CornerBlossomBouquet corner="tl" ids={ids} delay="0s" />
        <CornerBlossomBouquet corner="tr" ids={ids} delay="1.2s" />
        <CornerBlossomBouquet corner="bl" ids={ids} delay="2.1s" />
        <CornerBlossomBouquet corner="br" ids={ids} delay="0.7s" />

        {/* 2 Tiny Butterflies with Translucent Pastel Wings flying outside corners */}
        <PastelButterfly
          wingBlushId={ids.wingBlushId}
          wingMintLavId={ids.wingMintLavId}
          flightClass="animate-crystal-butterfly-a"
          posClass="top-[9%] -right-[3px] sm:-right-[5px]"
          delay="0.2s"
        />
        <PastelButterfly
          wingBlushId={ids.wingBlushId}
          wingMintLavId={ids.wingMintLavId}
          flightClass="animate-crystal-butterfly-b"
          posClass="bottom-[10%] -left-[3px] sm:-left-[5px]"
          delay="1.5s"
        />

        {/* Floating Cherry Blossom Petals drifting outside the border */}
        {FLOATING_PETALS.map((pt, idx) => (
          <svg
            key={idx}
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className={`absolute w-3.5 h-3.5 ${pt.posClass} ${pt.animClass} opacity-75 group-hover:opacity-100`}
            style={{ animationDelay: pt.delay }}
          >
            <g transform={`rotate(${pt.rotate} 9 9)`}>
              <path
                d="M9 1.8 C12.8 4.4 13.8 11.2 9 15.8 C4.2 11.2 5.2 4.4 9 1.8 Z"
                fill={`url(#${
                  pt.tone === 'peach'
                    ? ids.peachPetalId
                    : pt.tone === 'lavender'
                      ? ids.lavenderPetalId
                      : ids.blushPetalId
                })`}
                stroke="#FFF9FC"
                strokeWidth="0.45"
                strokeOpacity="0.82"
              />
            </g>
          </svg>
        ))}

        {/* 4 Pastel Dreamlight Orbs smoothly travelling along the outer border */}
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
                  idx === 0
                    ? 'radial-gradient(circle, #FFF9FC 0%, #FFB3D1 58%, rgba(255,179,209,0) 100%)'
                    : idx === 1
                      ? 'radial-gradient(circle, #FFF9FC 0%, #A6F5DC 58%, rgba(166,245,220,0) 100%)'
                      : idx === 2
                        ? 'radial-gradient(circle, #FFF9FC 0%, #FFC7A6 58%, rgba(255,199,166,0) 100%)'
                        : 'radial-gradient(circle, #FFF9FC 0%, #D9BFFF 58%, rgba(217,191,255,0) 100%)',
                boxShadow:
                  idx % 2 === 0
                    ? '0 0 9px #FFB3D1, 0 0 15px rgba(255,199,166,0.75)'
                    : '0 0 9px #A6F5DC, 0 0 15px rgba(217,191,255,0.75)',
              }}
            />
          ))}
        </div>

        {/* Soft Glowing Stars, Pearl Highlights & Magical Sparkles outside the border */}
        {DREAMLIGHT_SPARKLES.map((pt, idx) =>
          pt.kind === 'dust' ? (
            <span
              key={idx}
              className={`absolute ${pt.posClass} rounded-full animate-frame-twinkle opacity-65 group-hover:opacity-100 transition-opacity duration-300`}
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
                pt.kind === 'star' ? 'animate-diamond-glint' : 'animate-frame-twinkle'
              } opacity-72 group-hover:opacity-100 transition-opacity duration-300`}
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

      {/* Layer 2 (Animated Pastel & Champagne-Silver Bezel): 100% isolated from inner photo */}
      <div
        className="relative z-10 w-full h-full rounded-[22px] p-[9px] sm:p-[11px] transition-shadow duration-300 shadow-[0_18px_40px_rgba(12,6,26,0.9),0_0_24px_rgba(255,179,209,0.28),0_0_0_1px_rgba(239,234,230,0.52)] group-hover:shadow-[0_22px_50px_rgba(12,6,26,0.94),0_0_32px_rgba(255,179,209,0.44),0_0_48px_rgba(166,245,220,0.28),0_0_0_1px_rgba(255,249,252,0.92)]"
        style={{
          backgroundImage:
            'linear-gradient(145deg, #3A1F42 0%, #19132E 50%, #243342 100%)',
        }}
      >
        {/* Masked rotating pastel dreamlight conic ring strictly along outer border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[22px] p-[3px] sm:p-[3.5px] profile-frame-ring-mask overflow-hidden opacity-92 group-hover:opacity-100 transition-opacity duration-300"
        >
          <div
            className="absolute -inset-[65%] animate-frame-spin-gentle"
            style={{
              backgroundImage:
                'conic-gradient(from 0deg, rgba(255,179,209,0.88) 0deg, rgba(255,249,252,0.98) 38deg, rgba(255,199,166,0.94) 84deg, rgba(166,245,220,0.92) 144deg, rgba(217,191,255,0.94) 208deg, rgba(239,234,230,0.96) 264deg, rgba(255,179,209,0.92) 320deg, rgba(255,179,209,0.88) 360deg)',
            }}
          />
          <div
            className="absolute -inset-[40%] animate-gold-wave"
            style={{
              background:
                'linear-gradient(90deg, transparent 26%, rgba(255,249,252,0.94) 48%, rgba(255,199,166,0.48) 55%, transparent 74%)',
            }}
          />
        </div>

        {/* Soft pastel blush & mint light gently travelling around the champagne border */}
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
            stroke="#FFB3D1"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray="70 130"
            className="animate-frame-energy"
          />
          <rect
            x="2"
            y="2"
            width="236"
            height="236"
            rx="20"
            pathLength={400}
            stroke="#A6F5DC"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeDasharray="28 172"
            className="animate-frame-energy"
          />
        </svg>

        {/* Layer 4 Matte Separation (z-30): Opaque twilight separation border protects photo 100% */}
        <div
          className="relative z-30 w-full h-full rounded-[15px] p-[3px] sm:p-[3.5px]"
          style={{
            backgroundColor: '#0A0618',
            boxShadow: 'inset 0 0 0 1px rgba(255, 224, 236, 0.44)',
          }}
        >
          {/* Untouched, static, unobstructed original member photograph surface */}
          <div className="relative z-30 w-full h-full rounded-[12px] overflow-hidden bg-[#030B22]">
            {children}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
