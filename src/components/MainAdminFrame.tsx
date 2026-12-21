import { useId, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useViewportActive } from '../hooks/useViewportActive';

interface MainAdminFrameProps {
  children: ReactNode;
}

interface ImperialPaletteIds {
  royalGoldId: string;
  champagneGoldId: string;
  goldRoseDeepId: string;
  goldRoseOuterId: string;
  goldRoseMidId: string;
  goldRoseWarmId: string;
  goldRoseInnerId: string;
  amethystPetalDeepId: string;
  amethystPetalId: string;
  lavenderPetalId: string;
  lavenderLightId: string;
  amethystGemId: string;
  diamondId: string;
  pearlId: string;
  goldLeafLitId: string;
  goldLeafShadeId: string;
  wingGoldTopId: string;
  wingGoldBottomId: string;
  wingAmethystTopId: string;
  wingAmethystBottomId: string;
  wingDiamondTopId: string;
  wingDiamondBottomId: string;
}

const DRIFTING_PETALS = [
  { posClass: 'top-[3px] left-[23%]', rotate: -20, tone: 'gold' as const, anim: 'animate-petal-float-a', delay: '0s' },
  { posClass: 'top-[4px] right-[22%]', rotate: 24, tone: 'lavender' as const, anim: 'animate-petal-float-b', delay: '1.2s' },
  { posClass: 'top-[28%] left-[1px]', rotate: -32, tone: 'lavender' as const, anim: 'animate-petal-float-c', delay: '0.8s' },
  { posClass: 'top-[71%] right-[1px]', rotate: 22, tone: 'gold' as const, anim: 'animate-petal-float-a', delay: '1.8s' },
  { posClass: 'bottom-[3px] left-[24%]', rotate: 14, tone: 'gold' as const, anim: 'animate-petal-float-b', delay: '2.3s' },
  { posClass: 'bottom-[2px] right-[23%]', rotate: -18, tone: 'lavender' as const, anim: 'animate-petal-float-c', delay: '1.0s' },
] as const;

const DIAMOND_SPARKLES = [
  { posClass: 'top-[2px] left-[16%]', size: 8, color: '#FFFFFF', kind: 'diamond' as const, delay: '0.1s' },
  { posClass: 'top-[4px] right-[16%]', size: 7.5, color: '#FFE9A8', kind: 'diamond' as const, delay: '1.4s' },
  { posClass: 'top-[19%] left-[2px]', size: 7, color: '#D8B8FF', kind: 'star' as const, delay: '0.8s' },
  { posClass: 'top-[49%] left-[2px]', size: 4, color: '#FFE9A8', kind: 'dust' as const, delay: '2.0s' },
  { posClass: 'top-[81%] left-[2px]', size: 8, color: '#FFFFFF', kind: 'diamond' as const, delay: '2.4s' },
  { posClass: 'top-[20%] right-[2px]', size: 7, color: '#FFE9A8', kind: 'star' as const, delay: '1.6s' },
  { posClass: 'top-[53%] right-[2px]', size: 4, color: '#D8B8FF', kind: 'dust' as const, delay: '0.5s' },
  { posClass: 'top-[80%] right-[2px]', size: 8, color: '#D8B8FF', kind: 'diamond' as const, delay: '0.9s' },
  { posClass: 'bottom-[3px] left-[17%]', size: 7, color: '#FFE9A8', kind: 'star' as const, delay: '2.2s' },
  { posClass: 'bottom-[2px] right-[17%]', size: 8, color: '#FFFFFF', kind: 'diamond' as const, delay: '1.2s' },
] as const;

/**
 * Tiny 4-point diamond micro-glint tucked beside flowers
 */
function FlowerSparkle({
  cx,
  cy,
  scale = 1,
  color = '#FFFFFF',
  delay = '0s',
}: {
  cx: number;
  cy: number;
  scale?: number;
  color?: string;
  delay?: string;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <path
        d="M0 -3.2 L0.7 -0.7 L3.2 0 L0.7 0.7 L0 3.2 L-0.7 0.7 L-3.2 0 L-0.7 -0.7 Z"
        fill={color}
        className="animate-flower-sparkle"
        style={{ animationDelay: delay }}
      />
    </g>
  );
}

/**
 * Exquisite 4-tier 3D Metallic Golden Rose:
 * 22 individually sculpted overlapping petals with alternating metallic tones,
 * curled petal lips, delicate botanical veining, inner rosebud funnel, and diamond dewdrops.
 */
function GoldenRose3D({
  cx,
  cy,
  scale = 1,
  bloomDelay = '0s',
  withDiamondDew = false,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  bloomDelay?: string;
  withDiamondDew?: boolean;
  ids: ImperialPaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Soft ambient cushion shadow behind petals for sculptural elevation */}
      <circle cx="0.6" cy="1.6" r="14.6" fill="rgba(12, 3, 22, 0.76)" />

      {/* Tier 1: 6 curved outer guard petals with alternating deep bronze-gold & royal gold shading */}
      {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
        <g key={`t1-${deg}`} transform={`rotate(${deg})`}>
          <path
            d="M0 -2.2 C5.6 -4.4 8.6 -10.4 4.8 -13.6 C2.3 -15.3 0.6 -14.7 0 -14.2 C-0.6 -14.7 -2.3 -15.3 -4.8 -13.6 C-8.6 -10.4 -5.6 -4.4 0 -2.2 Z"
            fill={`url(#${idx % 2 === 0 ? ids.goldRoseDeepId : ids.goldRoseOuterId})`}
            stroke="#FFE9A8"
            strokeWidth="0.52"
            strokeOpacity="0.88"
          />
          {/* Curved folded outer petal lip highlight & soft inner cup veins */}
          <path
            d="M-3.5 -12.1 C-1.4 -13.6 1.4 -13.6 3.5 -12.1"
            stroke="#FFF9E6"
            strokeWidth="0.55"
            strokeOpacity="0.72"
            fill="none"
          />
          <path
            d="M0 -3.5 C0.8 -6.5 1.4 -9.5 1.8 -11.6 M0 -3.5 C-0.8 -6.5 -1.4 -9.5 -1.8 -11.6"
            stroke="#5B3200"
            strokeWidth="0.34"
            strokeOpacity="0.38"
            fill="none"
          />
        </g>
      ))}

      {/* Soft cup under-shadow separating outer ring from mid ring */}
      <circle cx="0" cy="0.3" r="9.8" fill="rgba(48, 22, 0, 0.34)" />

      {/* Tier 2 & 3: Gently breathing overlapping metallic gold rose tiers */}
      <g className="animate-petal-breathe" style={{ animationDelay: bloomDelay }}>
        {/* Tier 2: 5 naturally overlapping mid-ring petals with warm champagne highlights */}
        {[18, 90, 162, 234, 306].map((deg, idx) => (
          <g key={`t2-${deg}`} transform={`rotate(${deg})`}>
            <path
              d="M0 -1.6 C4.3 -3.3 6.5 -7.8 3.6 -10.4 C1.5 -11.7 -1.5 -11.7 -3.6 -10.4 C-6.5 -7.8 -4.3 -3.3 0 -1.6 Z"
              fill={`url(#${idx % 2 === 0 ? ids.goldRoseMidId : ids.goldRoseWarmId})`}
              stroke="#FFF6D6"
              strokeWidth="0.5"
              strokeOpacity="0.92"
            />
            <path
              d="M-2.7 -9.2 C-0.9 -10.4 0.9 -10.4 2.7 -9.2"
              stroke="#FFFFFF"
              strokeWidth="0.48"
              strokeOpacity="0.78"
              fill="none"
            />
          </g>
        ))}

        {/* Deep amber cup shadow before inner rosebud */}
        <circle cx="0" cy="0.2" r="6.4" fill="rgba(64, 30, 0, 0.36)" />

        {/* Tier 3: 5 tightly cupped champagne-gold inner petals */}
        {[54, 126, 198, 270, 342].map((deg) => (
          <g key={`t3-${deg}`} transform={`rotate(${deg})`}>
            <path
              d="M0 -0.9 C2.9 -2.2 4.2 -5.3 2.2 -7.1 C0.9 -8 -0.9 -8 -2.2 -7.1 C-4.2 -5.3 -2.9 -2.2 0 -0.9 Z"
              fill={`url(#${ids.goldRoseInnerId})`}
              stroke="#FFFFFF"
              strokeWidth="0.44"
              strokeOpacity="0.88"
            />
          </g>
        ))}

        {/* Tier 4: Furled inner spiral petals & jewel-like center */}
        <path
          d="M-2.6 -0.8 C-2.4 -3.1 1 -3.6 2.5 -1.8 C3.6 -0.3 2.6 2.4 0.4 2.6 C-1.8 2.8 -2.9 0.8 -1.7 -0.6 C-0.8 -1.6 1.1 -1.2 0.9 0.2"
          fill="rgba(168, 102, 6, 0.32)"
          stroke="#FFF9E6"
          strokeWidth="0.72"
          strokeLinecap="round"
        />
        <circle cx="0" cy="0" r="1.45" fill={`url(#${ids.pearlId})`} />
      </g>

      {/* Optional micro-diamond dewdrop resting gracefully on an outer petal */}
      {withDiamondDew && (
        <g transform="translate(5.2, -7.8)">
          <polygon points="0,-1.7 1.3,0 0,1.7 -1.3,0" fill="#FFFFFF" stroke="#FFE9A8" strokeWidth="0.35" />
        </g>
      )}
    </g>
  );
}

/**
 * Richly Textured 10-Petal Lavender & Amethyst Blossom:
 * Outer deep-amethyst notched petals + inner lavender-pearl petals,
 * delicate botanical veining, golden stamens with pearl pollen tips & jewel core.
 */
function LavenderFlower3D({
  cx,
  cy,
  scale = 1,
  bloomDelay = '0.5s',
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  bloomDelay?: string;
  ids: ImperialPaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle cx="0.5" cy="1.3" r="12.2" fill="rgba(14, 4, 28, 0.62)" />

      {/* Outer 5 broad ruffled amethyst-lavender petals */}
      {[0, 72, 144, 216, 288].map((deg, idx) => (
        <g key={`lo-${deg}`} transform={`rotate(${deg})`}>
          <path
            d="M0 -1.6 C4.7 -3.8 6.6 -9.2 3.5 -12.1 C1.6 -13.5 0.7 -11.9 0 -11 C-0.7 -11.9 -1.6 -13.5 -3.5 -12.1 C-6.6 -9.2 -4.7 -3.8 0 -1.6 Z"
            fill={`url(#${idx % 2 === 0 ? ids.lavenderPetalId : ids.amethystPetalDeepId})`}
            stroke="#FFF9F5"
            strokeWidth="0.48"
            strokeOpacity="0.9"
          />
          {/* Fine radiating botanical petal veins */}
          <path
            d="M0 -2.6 L0 -9.6 M0 -3.6 C1.2 -5.8 2 -7.8 2.4 -9.4 M0 -3.6 C-1.2 -5.8 -2 -7.8 -2.4 -9.4"
            stroke="#FFFFFF"
            strokeWidth="0.36"
            strokeOpacity="0.56"
            fill="none"
          />
        </g>
      ))}

      {/* Soft violet throat shadow */}
      <circle cx="0" cy="0.2" r="6.4" fill="rgba(42, 10, 88, 0.42)" />

      {/* Inner 5 softly breathing lavender-pearl petals */}
      <g className="animate-petal-breathe" style={{ animationDelay: bloomDelay }}>
        {[36, 108, 180, 252, 324].map((deg) => (
          <g key={`li-${deg}`} transform={`rotate(${deg})`}>
            <path
              d="M0 -1 C2.7 -2.8 3.5 -6.5 0 -8 C-3.5 -6.5 -2.7 -2.8 0 -1 Z"
              fill={`url(#${ids.lavenderLightId})`}
              stroke="#FFFFFF"
              strokeWidth="0.44"
              strokeOpacity="0.88"
            />
          </g>
        ))}

        {/* Golden filaments with pearl pollen beads & faceted amethyst-pearl heart */}
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <g key={`ls-${deg}`} transform={`rotate(${deg})`}>
            <line x1="0" y1="-1.5" x2="0" y2="-4.3" stroke="#FFE9A8" strokeWidth="0.48" />
            <circle cx="0" cy="-4.6" r="0.62" fill="#FFF9F5" />
          </g>
        ))}
        <circle cx="0" cy="0" r="2.1" fill={`url(#${ids.pearlId})`} stroke={`url(#${ids.royalGoldId})`} strokeWidth="0.48" />
      </g>
    </g>
  );
}

/**
 * Gemstone-Cut Amethyst Crystal Flower:
 * Transparent faceted crystal petals with distinct lit & shaded refraction planes,
 * razor-thin diamond edge catchlights, gold bezel calyx, and faceted amethyst center.
 */
function AmethystCrystalFlower3D({
  cx,
  cy,
  scale = 1,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  ids: ImperialPaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle cx="0.6" cy="1.3" r="12.2" fill="rgba(12, 3, 26, 0.65)" />

      {/* Outer 6 faceted crystal-amethyst petals with split left/right refraction planes */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <g key={`co-${deg}`} transform={`rotate(${deg})`}>
          <path
            d="M0 -1.8 C3.8 -4.4 4.8 -10.2 0 -12.8 C-4.8 -10.2 -3.8 -4.4 0 -1.8 Z"
            fill={`url(#${ids.amethystPetalId})`}
            stroke="#FFF9F5"
            strokeWidth="0.48"
            strokeOpacity="0.88"
          />
          {/* Left lit crystal facet & right shaded refraction facet */}
          <path
            d="M0 -2.2 C-2.6 -4.6 -3.2 -9 0 -12 L0 -2.2 Z"
            fill="#FFFFFF"
            fillOpacity="0.24"
          />
          <path
            d="M0 -2.2 C2.6 -4.6 3.2 -9 0 -12 L0 -2.2 Z"
            fill="#2E086B"
            fillOpacity="0.22"
          />
          <line x1="0" y1="-2.6" x2="0" y2="-11.6" stroke="#FFFFFF" strokeWidth="0.48" strokeOpacity="0.84" />
        </g>
      ))}

      {/* Inner 6 translucent diamond-lavender crystal petals */}
      {[30, 90, 150, 210, 270, 330].map((deg) => (
        <g key={`ci-${deg}`} transform={`rotate(${deg})`}>
          <path
            d="M0 -1.1 C2.2 -3.1 2.8 -6.9 0 -8.4 C-2.8 -6.9 -2.2 -3.1 0 -1.1 Z"
            fill={`url(#${ids.diamondId})`}
            fillOpacity="0.72"
            stroke="#FFFFFF"
            strokeWidth="0.45"
          />
          <line x1="0" y1="-1.6" x2="0" y2="-7.6" stroke="#FFFFFF" strokeWidth="0.38" strokeOpacity="0.85" />
        </g>
      ))}

      {/* Royal gold claw setting + micro-faceted amethyst crystal core */}
      <circle cx="0" cy="0" r="2.7" fill={`url(#${ids.royalGoldId})`} stroke="#FFF9F5" strokeWidth="0.42" />
      <polygon points="0,-1.85 1.65,0 0,1.85 -1.65,0" fill={`url(#${ids.amethystGemId})`} stroke="#FFFFFF" strokeWidth="0.32" />
      <circle cx="-0.45" cy="-0.55" r="0.55" fill="#FFFFFF" />
    </g>
  );
}

/**
 * Detailed 5-petal golden wildflower blossom with inner petal folds & pearl heart
 */
function SmallGoldenBlossom({
  cx,
  cy,
  scale = 1,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  ids: ImperialPaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle cx="0.4" cy="0.9" r="7.5" fill="rgba(14, 4, 24, 0.55)" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M0 -1.1 C3 -2.7 3.9 -6.2 0 -7.8 C-3.9 -6.2 -3 -2.7 0 -1.1 Z"
            fill={`url(#${ids.goldRoseInnerId})`}
            stroke="#FFF9E6"
            strokeWidth="0.42"
          />
          <line x1="0" y1="-1.8" x2="0" y2="-6.4" stroke="#B97908" strokeWidth="0.34" strokeOpacity="0.48" />
        </g>
      ))}
      <circle cx="0" cy="0" r="1.6" fill={`url(#${ids.pearlId})`} stroke={`url(#${ids.royalGoldId})`} strokeWidth="0.38" />
    </g>
  );
}

/**
 * Dimensional Dual-Tone Metallic Golden Botanical Leaf:
 * Lit champagne-gold left blade + rich shaded bronze-gold right blade along a sculpted midrib,
 * delicate lateral leaf veins, and subtle golden stem petiole.
 */
function BotanicalGoldLeaf({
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
  ids: ImperialPaletteIds;
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0 0.8 C-0.3 1.8 -0.4 2.8 -0.2 3.6"
        stroke={`url(#${ids.royalGoldId})`}
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      {/* Left sunlit champagne-gold leaf blade */}
      <path
        d="M0 0 C-4.6 -3.1 -5.2 -10.3 0 -14.4 L0 0 Z"
        fill={`url(#${ids.goldLeafLitId})`}
      />
      {/* Right shaded royal antique-gold leaf blade */}
      <path
        d="M0 0 C4.6 -3.1 5.2 -10.3 0 -14.4 L0 0 Z"
        fill={`url(#${ids.goldLeafShadeId})`}
      />
      {/* Crisp leaf perimeter & central midrib + lateral botanical veins */}
      <path
        d="M0 0 C4.6 -3.1 5.2 -10.3 0 -14.4 C-5.2 -10.3 -4.6 -3.1 0 0 Z"
        fill="none"
        stroke="#FFE9A8"
        strokeWidth="0.48"
      />
      <line x1="0" y1="-0.6" x2="0" y2="-13.2" stroke="#FFF9E6" strokeWidth="0.48" strokeOpacity="0.88" />
      <path
        d="M0 -3.5 L-2.2 -5.5 M0 -6.4 L-2.6 -8.6 M0 -9.4 L-1.8 -11.1 M0 -4.2 L2.2 -6.2 M0 -7.2 L2.5 -9.3"
        stroke="#FFF6D6"
        strokeWidth="0.32"
        strokeOpacity="0.62"
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Faceted Diamond & Amethyst Jewel Accent nestled between flowers
 */
function JewelAccent({
  cx,
  cy,
  scale = 1,
  kind,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  kind: 'diamond' | 'amethyst';
  ids: ImperialPaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <polygon
        points="0,-5.4 4.2,0 0,5.4 -4.2,0"
        fill={`url(#${kind === 'diamond' ? ids.diamondId : ids.amethystGemId})`}
        stroke={`url(#${ids.royalGoldId})`}
        strokeWidth="0.9"
      />
      <polygon points="0,-2.8 2.2,0 0,2.8 -2.2,0" fill="#FFFFFF" fillOpacity="0.6" />
      <line x1="-3.6" y1="0" x2="3.6" y2="0" stroke="#FFFFFF" strokeWidth="0.36" strokeOpacity="0.82" />
      <circle cx="-0.9" cy="-1.2" r="0.7" fill="#FFFFFF" />
    </g>
  );
}

/**
 * Realistic 3D Butterfly with gold-edged scalloped wings, delicate veins, diamond highlights,
 * natural wing-flapping animation, and a subtle trailing sparkle.
 */
function RoyalButterfly({
  variant,
  flightClass,
  posClass,
  delay,
  flapDuration,
  ids,
}: {
  variant: 'gold' | 'amethyst' | 'diamond';
  flightClass: string;
  posClass: string;
  delay: string;
  flapDuration: string;
  ids: ImperialPaletteIds;
}) {
  const topFill =
    variant === 'gold'
      ? ids.wingGoldTopId
      : variant === 'amethyst'
        ? ids.wingAmethystTopId
        : ids.wingDiamondTopId;
  const bottomFill =
    variant === 'gold'
      ? ids.wingGoldBottomId
      : variant === 'amethyst'
        ? ids.wingAmethystBottomId
        : ids.wingDiamondBottomId;
  const auraBg =
    variant === 'gold'
      ? 'radial-gradient(circle, rgba(255,204,71,0.44) 0%, rgba(255,244,200,0.22) 45%, transparent 74%)'
      : variant === 'amethyst'
        ? 'radial-gradient(circle, rgba(176,112,255,0.46) 0%, rgba(255,212,102,0.2) 45%, transparent 74%)'
        : 'radial-gradient(circle, rgba(255,255,255,0.46) 0%, rgba(216,184,255,0.26) 45%, transparent 74%)';

  return (
    <div
      className={`pointer-events-none absolute w-7 h-7 sm:w-8 sm:h-8 ${posClass} ${flightClass}`}
      style={{ animationDelay: delay }}
    >
      <span
        aria-hidden="true"
        className="absolute -inset-2 rounded-full pointer-events-none"
        style={{ background: auraBg }}
      />
      <span
        className="absolute -bottom-0.5 -left-0.5 w-1.5 h-1.5 rounded-full animate-frame-twinkle"
        style={{
          backgroundColor: variant === 'amethyst' ? '#D8B8FF' : '#FFF9E6',
          boxShadow: '0 0 7px #FFE9A8',
        }}
      />
      <svg viewBox="0 0 42 42" fill="none" aria-hidden="true" className="relative w-full h-full">
        <g className="butterfly-wing-left" style={{ ['--flap-duration' as string]: flapDuration }}>
          <path
            d="M21 20 C16 9 4 6.5 3.5 14.5 C3.2 20 11.5 22.5 21 21 Z"
            fill={`url(#${topFill})`}
            stroke={`url(#${ids.champagneGoldId})`}
            strokeWidth="0.78"
          />
          <path
            d="M21 22 C14.5 23.5 8 29 11 33.5 C14.2 36.8 19.5 30.5 21 23 Z"
            fill={`url(#${bottomFill})`}
            stroke={`url(#${ids.champagneGoldId})`}
            strokeWidth="0.68"
          />
          <path d="M18.5 19.5 C14 15.5 9.5 14 7 14.5" stroke="#FFF9E6" strokeWidth="0.45" strokeOpacity="0.72" />
          <circle cx="9.5" cy="14" r="1.05" fill="#FFFFFF" fillOpacity="0.88" />
          <circle cx="14.2" cy="29.5" r="0.85" fill="#FFE9A8" fillOpacity="0.9" />
        </g>

        <g className="butterfly-wing-right" style={{ ['--flap-duration' as string]: flapDuration }}>
          <path
            d="M21 20 C26 9 38 6.5 38.5 14.5 C38.8 20 30.5 22.5 21 21 Z"
            fill={`url(#${topFill})`}
            stroke={`url(#${ids.champagneGoldId})`}
            strokeWidth="0.78"
          />
          <path
            d="M21 22 C27.5 23.5 34 29 31 33.5 C27.8 36.8 22.5 30.5 21 23 Z"
            fill={`url(#${bottomFill})`}
            stroke={`url(#${ids.champagneGoldId})`}
            strokeWidth="0.68"
          />
          <path d="M23.5 19.5 C28 15.5 32.5 14 35 14.5" stroke="#FFF9E6" strokeWidth="0.45" strokeOpacity="0.72" />
          <circle cx="32.5" cy="14" r="1.05" fill="#FFFFFF" fillOpacity="0.88" />
          <circle cx="27.8" cy="29.5" r="0.85" fill="#FFE9A8" fillOpacity="0.9" />
        </g>

        <ellipse cx="21" cy="22.2" rx="1.15" ry="5.6" fill={`url(#${ids.champagneGoldId})`} />
        <path d="M20.5 17 C18.8 13.8 17.2 12.8 16 13.2" stroke="#FFE9A8" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M21.5 17 C23.2 13.8 24.8 12.8 26 13.2" stroke="#FFE9A8" strokeWidth="0.7" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function CornerFlowerArrangement({
  corner,
  ids,
  delay,
  bloomDelay,
}: {
  corner: 'tl' | 'tr' | 'br' | 'bl';
  ids: ImperialPaletteIds;
  delay: string;
  bloomDelay: string;
}) {
  const placementClass: Record<'tl' | 'tr' | 'br' | 'bl', string> = {
    tl: 'top-0 left-0',
    tr: 'top-0 right-0 -scale-x-100',
    bl: 'bottom-0 left-0 -scale-y-100',
    br: 'bottom-0 right-0 -scale-x-100 -scale-y-100',
  };

  return (
    <div
      className={`pointer-events-none absolute w-[66px] h-[66px] sm:w-[80px] sm:h-[80px] ${placementClass[corner]}`}
    >
      <svg
        viewBox="0 0 88 88"
        fill="none"
        aria-hidden="true"
        className="w-full h-full animate-blossom-bloom"
        style={{ animationDelay: delay }}
      >
        {/* Layered organic golden floral branches & delicate curling stems */}
        <path
          d="M12 74 C10 51 13 30 26 19 C38 9 54 10 74 12"
          stroke={`url(#${ids.royalGoldId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M17 64 C18 41 27 23 64 17"
          stroke={`url(#${ids.champagneGoldId})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M15 48 C8.5 44 8 36 13 33 M48 15 C44 8.5 36 8 33 13"
          stroke={`url(#${ids.champagneGoldId})`}
          strokeWidth="0.95"
          strokeLinecap="round"
          strokeOpacity="0.82"
        />

        {/* Layered dimensional golden botanical leaves */}
        <BotanicalGoldLeaf x={11} y={40} rotate={-42} scale={0.94} ids={ids} />
        <BotanicalGoldLeaf x={40} y={11} rotate={48} scale={0.94} ids={ids} />
        <BotanicalGoldLeaf x={12} y={58} rotate={-62} scale={0.8} ids={ids} />
        <BotanicalGoldLeaf x={58} y={12} rotate={28} scale={0.8} ids={ids} />

        {/* Unmistakable 3D Flowers: Sculpted Golden Rose + Lavender & Amethyst Crystal Flowers */}
        <AmethystCrystalFlower3D cx={14.5} cy={63} scale={0.56} ids={ids} />
        <AmethystCrystalFlower3D cx={63} cy={14.5} scale={0.56} ids={ids} />
        <LavenderFlower3D cx={17} cy={43} scale={0.6} bloomDelay={bloomDelay} ids={ids} />
        <LavenderFlower3D cx={43} cy={17} scale={0.6} bloomDelay={bloomDelay} ids={ids} />
        <SmallGoldenBlossom cx={34} cy={18} scale={0.58} ids={ids} />

        {/* Corner centerpiece: 4-tier 3D Sculpted Golden Rose with micro-diamond dew */}
        <GoldenRose3D cx={21} cy={21} scale={0.98} bloomDelay={bloomDelay} withDiamondDew ids={ids} />

        {/* Tiny diamond jewel, pearls & occasional flower micro-sparkles */}
        <JewelAccent cx={7.5} cy={7.5} scale={0.72} kind="diamond" ids={ids} />
        <circle cx="5.5" cy="24" r="1.75" fill={`url(#${ids.pearlId})`} />
        <circle cx="24" cy="5.5" r="1.75" fill={`url(#${ids.pearlId})`} />
        <circle cx="52" cy="14" r="1.45" fill={`url(#${ids.pearlId})`} />
        <circle cx="14" cy="52" r="1.45" fill={`url(#${ids.pearlId})`} />
        <FlowerSparkle cx={30} cy={8} scale={0.95} color="#FFFFFF" delay={delay} />
        <FlowerSparkle cx={8} cy={31} scale={0.85} color="#FFE9A8" delay={bloomDelay} />
      </svg>
    </div>
  );
}

/**
 * Reusable MainAdminFrame — IMPERIAL AMETHYST: ULTRA-DETAILED 3D GOLD FLOWERS & BUTTERFLIES
 * Applied identically to EVERY profile inside the MAIN ADMINS section.
 * Keeps every flower, leaf, stem, butterfly, sparkle, and border beam strictly outside
 * an opaque deep-imperial separation gap so each original photo stays 100% untouched.
 */
export function MainAdminFrame({ children }: MainAdminFrameProps) {
  const rawId = useId().replace(/:/g, '');
  const ids: ImperialPaletteIds = {
    royalGoldId: `mf-rgold-${rawId}`,
    champagneGoldId: `mf-cgold-${rawId}`,
    goldRoseDeepId: `mf-grd-${rawId}`,
    goldRoseOuterId: `mf-gr1-${rawId}`,
    goldRoseMidId: `mf-gr2-${rawId}`,
    goldRoseWarmId: `mf-grw-${rawId}`,
    goldRoseInnerId: `mf-gr3-${rawId}`,
    amethystPetalDeepId: `mf-apetd-${rawId}`,
    amethystPetalId: `mf-apet-${rawId}`,
    lavenderPetalId: `mf-lpet-${rawId}`,
    lavenderLightId: `mf-llit-${rawId}`,
    amethystGemId: `mf-agem-${rawId}`,
    diamondId: `mf-diam-${rawId}`,
    pearlId: `mf-pearl-${rawId}`,
    goldLeafLitId: `mf-gll-${rawId}`,
    goldLeafShadeId: `mf-gls-${rawId}`,
    wingGoldTopId: `mf-wgt-${rawId}`,
    wingGoldBottomId: `mf-wgb-${rawId}`,
    wingAmethystTopId: `mf-wat-${rawId}`,
    wingAmethystBottomId: `mf-wab-${rawId}`,
    wingDiamondTopId: `mf-wdt-${rawId}`,
    wingDiamondBottomId: `mf-wdb-${rawId}`,
  };

  const { ref: viewportRef, active: inViewport } = useViewportActive<HTMLDivElement>();

  return (
    <motion.div
      ref={viewportRef}
      initial={{ opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      className={`relative w-full max-w-[244px] sm:max-w-[304px] aspect-square mx-auto shrink-0 p-[20px] sm:p-[28px] overflow-visible${
        inViewport ? '' : ' offscreen-paused'
      }`}
    >
      {/* Layer 1 (Back): Balanced golden-amethyst ambient glow strictly outside frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2.6rem] transition-opacity duration-300 bg-[radial-gradient(circle_at_30%_24%,rgba(159,91,255,0.34)_0%,rgba(110,40,217,0.24)_38%,rgba(255,204,71,0.16)_58%,transparent_78%)] opacity-72 group-hover:opacity-100"
      />

      {/* Layer 3 (Outer Ornamentation): Sculpted 3D Flowers, Leaves, Branches, Petals & 3 Flying Butterflies */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[20] overflow-visible transition-transform duration-500 ease-out group-hover:scale-[1.015]"
      >
        <svg className="absolute w-0 h-0 overflow-hidden" aria-hidden="true">
          <defs>
            <linearGradient id={ids.royalGoldId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF6D6" />
              <stop offset="32%" stopColor="#FFCC47" />
              <stop offset="68%" stopColor="#D99B16" />
              <stop offset="100%" stopColor="#8C5804" />
            </linearGradient>
            <linearGradient id={ids.champagneGoldId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#FFE9A8" />
              <stop offset="100%" stopColor="#CFA144" />
            </linearGradient>
            {/* Multi-tone golden rose petal gradients for natural color variation & depth */}
            <radialGradient id={ids.goldRoseDeepId} cx="36%" cy="26%" r="76%">
              <stop offset="0%" stopColor="#F5BD3D" />
              <stop offset="56%" stopColor="#A66A04" />
              <stop offset="100%" stopColor="#5B3200" />
            </radialGradient>
            <radialGradient id={ids.goldRoseOuterId} cx="42%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#FFCC47" />
              <stop offset="56%" stopColor="#C4830C" />
              <stop offset="100%" stopColor="#6D4102" />
            </radialGradient>
            <radialGradient id={ids.goldRoseMidId} cx="42%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#FFE9A8" />
              <stop offset="55%" stopColor="#EAA822" />
              <stop offset="100%" stopColor="#9C6406" />
            </radialGradient>
            <radialGradient id={ids.goldRoseWarmId} cx="40%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#FFF4CC" />
              <stop offset="54%" stopColor="#F0B434" />
              <stop offset="100%" stopColor="#AD7208" />
            </radialGradient>
            <radialGradient id={ids.goldRoseInnerId} cx="42%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#FFF2C2" />
              <stop offset="100%" stopColor="#F5BD3D" />
            </radialGradient>
            {/* Rich amethyst & lavender floral gradients */}
            <radialGradient id={ids.amethystPetalDeepId} cx="35%" cy="26%" r="76%">
              <stop offset="0%" stopColor="#E6CCFF" stopOpacity="0.96" />
              <stop offset="50%" stopColor="#9E56F2" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#4F149E" stopOpacity="0.94" />
            </radialGradient>
            <radialGradient id={ids.amethystPetalId} cx="35%" cy="28%" r="76%">
              <stop offset="0%" stopColor="#FFF9F5" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#C88CFF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#5E20BA" stopOpacity="0.9" />
            </radialGradient>
            <radialGradient id={ids.lavenderPetalId} cx="35%" cy="28%" r="76%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="50%" stopColor="#D8B8FF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8A52E2" stopOpacity="0.92" />
            </radialGradient>
            <radialGradient id={ids.lavenderLightId} cx="38%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="55%" stopColor="#EFE0FF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#B88CFF" stopOpacity="0.88" />
            </radialGradient>
            <radialGradient id={ids.amethystGemId} cx="34%" cy="28%" r="76%">
              <stop offset="0%" stopColor="#F0D4FF" />
              <stop offset="36%" stopColor="#9F5BFF" />
              <stop offset="72%" stopColor="#5D1EC2" />
              <stop offset="100%" stopColor="#270654" />
            </radialGradient>
            <linearGradient id={ids.diamondId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#F5FAFF" />
              <stop offset="100%" stopColor="#D8B8FF" />
            </linearGradient>
            <radialGradient id={ids.pearlId} cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="58%" stopColor="#FFF9F5" />
              <stop offset="100%" stopColor="#CFC2DF" />
            </radialGradient>
            {/* Two-tone metallic leaf gradients for crisp midrib shading */}
            <linearGradient id={ids.goldLeafLitId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9E6" />
              <stop offset="48%" stopColor="#FFE084" />
              <stop offset="100%" stopColor="#C98D14" />
            </linearGradient>
            <linearGradient id={ids.goldLeafShadeId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6AC28" />
              <stop offset="55%" stopColor="#A66D07" />
              <stop offset="100%" stopColor="#633A02" />
            </linearGradient>
            {/* Butterfly wing gradients */}
            <linearGradient id={ids.wingGoldTopId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#FFE9A8" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#D99B16" stopOpacity="0.94" />
            </linearGradient>
            <linearGradient id={ids.wingGoldBottomId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE9A8" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#FFCC47" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#A66D07" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id={ids.wingAmethystTopId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9F5" stopOpacity="0.94" />
              <stop offset="48%" stopColor="#D8B8FF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#6E28D9" stopOpacity="0.94" />
            </linearGradient>
            <linearGradient id={ids.wingAmethystBottomId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C88CFF" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#9F5BFF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#4B129E" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id={ids.wingDiamondTopId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="55%" stopColor="#F5FAFF" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#D8B8FF" stopOpacity="0.82" />
            </linearGradient>
            <linearGradient id={ids.wingDiamondBottomId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9F5" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#FFE9A8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#D8B8FF" stopOpacity="0.85" />
            </linearGradient>
          </defs>
        </svg>

        {/* Subtle golden filigree border lines strictly framing the outer perimeter */}
        <svg
          viewBox="0 0 300 300"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-[12px] sm:inset-[16px] w-[calc(100%-24px)] h-[calc(100%-24px)] sm:w-[calc(100%-32px)] sm:h-[calc(100%-32px)] opacity-90 group-hover:opacity-100 transition-opacity duration-300"
        >
          <rect
            x="6"
            y="6"
            width="288"
            height="288"
            rx="26"
            stroke={`url(#${ids.royalGoldId})`}
            strokeWidth="1.5"
            strokeDasharray="12 4 3 4"
          />
          <rect
            x="10.5"
            y="10.5"
            width="279"
            height="279"
            rx="23"
            stroke={`url(#${ids.champagneGoldId})`}
            strokeWidth="0.9"
            strokeOpacity="0.75"
          />
        </svg>

        {/* Top Floral Crown Arch: Smooth curved golden branches bearing 3D Golden Roses & Amethyst/Lavender Flowers */}
        <div className="absolute -top-[4px] sm:-top-[2px] left-1/2 -translate-x-1/2 w-40 sm:w-44 h-12 sm:h-14">
          <svg
            viewBox="0 0 176 56"
            fill="none"
            aria-hidden="true"
            className="w-full h-full animate-blossom-bloom"
          >
            <path
              d="M14 34 C30 34 40 21 56 19 C68 18 76 23 88 23 C100 23 108 18 120 19 C136 21 146 34 162 34"
              stroke={`url(#${ids.royalGoldId})`}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M28 28 C44 13 66 11 88 15 C110 11 132 13 148 28"
              stroke={`url(#${ids.champagneGoldId})`}
              strokeWidth="1.15"
              strokeLinecap="round"
            />

            <BotanicalGoldLeaf x={64} y={24} rotate={-58} scale={0.86} ids={ids} />
            <BotanicalGoldLeaf x={112} y={24} rotate={58} scale={0.86} ids={ids} />
            <BotanicalGoldLeaf x={48} y={23} rotate={-72} scale={0.7} ids={ids} />
            <BotanicalGoldLeaf x={128} y={23} rotate={72} scale={0.7} ids={ids} />

            <AmethystCrystalFlower3D cx={38} cy={25} scale={0.55} ids={ids} />
            <AmethystCrystalFlower3D cx={138} cy={25} scale={0.55} ids={ids} />
            <LavenderFlower3D cx={60} cy={22} scale={0.62} bloomDelay="0.3s" ids={ids} />
            <LavenderFlower3D cx={116} cy={22} scale={0.62} bloomDelay="1.5s" ids={ids} />
            <SmallGoldenBlossom cx={74} cy={13} scale={0.52} ids={ids} />
            <SmallGoldenBlossom cx={102} cy={13} scale={0.52} ids={ids} />
            <GoldenRose3D cx={88} cy={21} scale={0.88} bloomDelay="0.7s" withDiamondDew ids={ids} />

            <JewelAccent cx={88} cy={7.5} scale={0.62} kind="diamond" ids={ids} />
            <circle cx="24" cy="28" r="1.75" fill={`url(#${ids.pearlId})`} />
            <circle cx="152" cy="28" r="1.75" fill={`url(#${ids.pearlId})`} />
            <FlowerSparkle cx={66} cy={9} scale={0.9} color="#FFFFFF" delay="0.4s" />
            <FlowerSparkle cx={110} cy={9} scale={0.9} color="#FFE9A8" delay="2.1s" />
          </svg>
        </div>

        {/* Bottom Floral Garland: Central Golden Rose flanked by Amethyst & Lavender Flowers */}
        <div className="absolute -bottom-[4px] sm:-bottom-[2px] left-1/2 -translate-x-1/2 w-36 sm:w-40 h-10 sm:h-11">
          <svg
            viewBox="0 0 156 48"
            fill="none"
            aria-hidden="true"
            className="w-full h-full"
          >
            <path
              d="M16 14 C35 15 51 23 78 23 C105 23 121 15 140 14"
              stroke={`url(#${ids.royalGoldId})`}
              strokeWidth="2.05"
              strokeLinecap="round"
            />
            <path
              d="M44 18 C54 27 65 30 78 32 C91 30 102 27 112 18"
              stroke={`url(#${ids.champagneGoldId})`}
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <BotanicalGoldLeaf x={52} y={21} rotate={-118} scale={0.78} ids={ids} />
            <BotanicalGoldLeaf x={104} y={21} rotate={118} scale={0.78} ids={ids} />
            <LavenderFlower3D cx={58} cy={20} scale={0.54} bloomDelay="0.9s" ids={ids} />
            <LavenderFlower3D cx={98} cy={20} scale={0.54} bloomDelay="2.0s" ids={ids} />
            <GoldenRose3D cx={78} cy={21} scale={0.72} bloomDelay="1.3s" withDiamondDew ids={ids} />
            <JewelAccent cx={78} cy={36} scale={0.66} kind="amethyst" ids={ids} />
            <circle cx="38" cy="17.5" r="1.65" fill={`url(#${ids.pearlId})`} />
            <circle cx="118" cy="17.5" r="1.65" fill={`url(#${ids.pearlId})`} />
            <FlowerSparkle cx={68} cy={32} scale={0.85} color="#FFFFFF" delay="1.2s" />
            <FlowerSparkle cx={88} cy={32} scale={0.85} color="#D8B8FF" delay="3.0s" />
          </svg>
        </div>

        {/* Left & Right Floral Side Branches with Amethyst Crystal Flowers & Small Golden Blossoms */}
        <div className="absolute -left-[2px] top-1/2 -translate-y-1/2 w-8 sm:w-10 h-32 sm:h-36">
          <svg
            viewBox="0 0 38 140"
            fill="none"
            aria-hidden="true"
            className="w-full h-full animate-floral-sway"
            style={{ animationDelay: '0.6s' }}
          >
            <path
              d="M26 10 C13 30 12 50 19 70 C12 90 13 110 26 130"
              stroke={`url(#${ids.royalGoldId})`}
              strokeWidth="1.95"
              strokeLinecap="round"
            />
            <path
              d="M20 42 C12 46 11 54 15 61 M20 98 C12 94 11 86 15 79"
              stroke={`url(#${ids.champagneGoldId})`}
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
            <BotanicalGoldLeaf x={16} y={50} rotate={-45} scale={0.82} ids={ids} />
            <BotanicalGoldLeaf x={16} y={90} rotate={-135} scale={0.82} ids={ids} />
            <AmethystCrystalFlower3D cx={18} cy={70} scale={0.68} ids={ids} />
            <SmallGoldenBlossom cx={15} cy={35} scale={0.54} ids={ids} />
            <SmallGoldenBlossom cx={15} cy={105} scale={0.54} ids={ids} />
            <circle cx="20" cy="52" r="1.4" fill={`url(#${ids.pearlId})`} />
            <circle cx="20" cy="88" r="1.4" fill={`url(#${ids.pearlId})`} />
            <FlowerSparkle cx={10} cy={62} scale={0.8} color="#FFFFFF" delay="1.6s" />
          </svg>
        </div>

        <div className="absolute -right-[2px] top-1/2 -translate-y-1/2 w-8 sm:w-10 h-32 sm:h-36 -scale-x-100">
          <svg
            viewBox="0 0 38 140"
            fill="none"
            aria-hidden="true"
            className="w-full h-full animate-floral-sway"
            style={{ animationDelay: '1.7s' }}
          >
            <path
              d="M26 10 C13 30 12 50 19 70 C12 90 13 110 26 130"
              stroke={`url(#${ids.royalGoldId})`}
              strokeWidth="1.95"
              strokeLinecap="round"
            />
            <path
              d="M20 42 C12 46 11 54 15 61 M20 98 C12 94 11 86 15 79"
              stroke={`url(#${ids.champagneGoldId})`}
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
            <BotanicalGoldLeaf x={16} y={50} rotate={-45} scale={0.82} ids={ids} />
            <BotanicalGoldLeaf x={16} y={90} rotate={-135} scale={0.82} ids={ids} />
            <AmethystCrystalFlower3D cx={18} cy={70} scale={0.68} ids={ids} />
            <SmallGoldenBlossom cx={15} cy={35} scale={0.54} ids={ids} />
            <SmallGoldenBlossom cx={15} cy={105} scale={0.54} ids={ids} />
            <circle cx="20" cy="52" r="1.4" fill={`url(#${ids.pearlId})`} />
            <circle cx="20" cy="88" r="1.4" fill={`url(#${ids.pearlId})`} />
            <FlowerSparkle cx={10} cy={62} scale={0.8} color="#FFE9A8" delay="2.6s" />
          </svg>
        </div>

        {/* 4 Lush Corner Flower Arrangements */}
        <CornerFlowerArrangement corner="tl" ids={ids} delay="0s" bloomDelay="0.2s" />
        <CornerFlowerArrangement corner="tr" ids={ids} delay="1.2s" bloomDelay="1.4s" />
        <CornerFlowerArrangement corner="bl" ids={ids} delay="2.1s" bloomDelay="2.2s" />
        <CornerFlowerArrangement corner="br" ids={ids} delay="0.7s" bloomDelay="0.9s" />

        {/* 3 Gorgeous 3D Flying Butterflies (Gold, Amethyst Purple & Diamond-White Translucent) */}
        <RoyalButterfly
          variant="gold"
          flightClass="animate-crystal-butterfly-a"
          posClass="top-[11%] -right-[5px] sm:-right-[9px]"
          delay="0.2s"
          flapDuration="1.15s"
          ids={ids}
        />
        <RoyalButterfly
          variant="amethyst"
          flightClass="animate-crystal-butterfly-b"
          posClass="bottom-[12%] -left-[5px] sm:-left-[9px]"
          delay="1.4s"
          flapDuration="1.28s"
          ids={ids}
        />
        <RoyalButterfly
          variant="diamond"
          flightClass="animate-imperial-butterfly-c"
          posClass="top-[37%] -left-[6px] sm:-left-[10px]"
          delay="2.1s"
          flapDuration="1.22s"
          ids={ids}
        />

        {/* Tiny Glowing Golden & Lavender Petals slowly drifting outside the border */}
        {DRIFTING_PETALS.map((pt, idx) => (
          <svg
            key={idx}
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className={`absolute w-3.5 h-3.5 ${pt.posClass} ${pt.anim} opacity-78 group-hover:opacity-100`}
            style={{ animationDelay: pt.delay }}
          >
            <g transform={`rotate(${pt.rotate} 9 9)`}>
              <path
                d="M9 1.8 C12.8 4.4 13.8 11.2 9 15.8 C4.2 11.2 5.2 4.4 9 1.8 Z"
                fill={`url(#${pt.tone === 'gold' ? ids.goldRoseMidId : ids.lavenderPetalId})`}
                stroke="#FFF9F5"
                strokeWidth="0.45"
                strokeOpacity="0.82"
              />
            </g>
          </svg>
        ))}

        {/* 4 Amethyst & Royal-Gold Crystal Particles orbiting the outer border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[18px] sm:inset-[25px] rounded-[24px]"
        >
          {[0, -2.6, -5.2, -7.8].map((delaySec, idx) => (
            <span
              key={idx}
              className="absolute top-0 left-0 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full animate-frame-orbit"
              style={{
                animationDelay: `${delaySec}s`,
                background:
                  idx % 2 === 0
                    ? 'radial-gradient(circle, #FFFFFF 0%, #FFE9A8 55%, rgba(255,204,71,0) 100%)'
                    : 'radial-gradient(circle, #FFF9F5 0%, #D8B8FF 58%, rgba(159,91,255,0) 100%)',
                boxShadow:
                  idx % 2 === 0
                    ? '0 0 8px #FFCC47, 0 0 13px rgba(255,233,168,0.68)'
                    : '0 0 8px #D8B8FF, 0 0 13px rgba(159,91,255,0.68)',
              }}
            />
          ))}
        </div>

        {/* Soft Diamond Reflections & Crystal Sparkles strictly outside the frame */}
        {DIAMOND_SPARKLES.map((pt, idx) =>
          pt.kind === 'dust' ? (
            <span
              key={idx}
              className={`absolute ${pt.posClass} rounded-full animate-frame-twinkle opacity-62 group-hover:opacity-95 transition-opacity duration-300`}
              style={{
                width: `${pt.size}px`,
                height: `${pt.size}px`,
                animationDelay: pt.delay,
                backgroundColor: pt.color,
                boxShadow: `0 0 7px ${pt.color}`,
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

      {/* Layer 2 (Animated Royal Gold, Amethyst & Diamond Bezel): 100% isolated from inner photo */}
      <div
        className="relative z-10 w-full h-full rounded-[22px] p-[9.5px] sm:p-[11.5px] transition-shadow duration-300 shadow-[0_20px_46px_rgba(8,2,20,0.94),0_0_24px_rgba(110,40,217,0.3),0_0_0_1px_rgba(255,224,142,0.58)] group-hover:shadow-[0_24px_56px_rgba(8,2,20,0.96),0_0_34px_rgba(255,204,71,0.44),0_0_50px_rgba(159,91,255,0.36),0_0_0_1px_rgba(255,248,220,0.94)]"
        style={{
          backgroundImage:
            'linear-gradient(145deg, #3D127A 0%, #170633 48%, #4F3208 100%)',
        }}
      >
        {/* Masked rotating royal-gold, diamond-white & amethyst crystal shimmer ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[22px] p-[3.5px] sm:p-[4px] profile-frame-ring-mask overflow-hidden opacity-95 group-hover:opacity-100 transition-opacity duration-300"
        >
          <div
            className="absolute -inset-[65%] animate-frame-spin-slow"
            style={{
              backgroundImage:
                'conic-gradient(from 0deg, rgba(110,40,217,0.85) 0deg, rgba(255,255,255,0.98) 28deg, rgba(255,204,71,0.96) 66deg, rgba(216,184,255,0.9) 120deg, rgba(58,14,122,0.84) 178deg, rgba(255,244,206,0.98) 216deg, rgba(217,155,22,0.96) 256deg, rgba(159,91,255,0.88) 308deg, rgba(110,40,217,0.85) 360deg)',
            }}
          />
          <div
            className="absolute -inset-[40%] animate-gold-wave"
            style={{
              background:
                'linear-gradient(90deg, transparent 26%, rgba(255,255,255,0.94) 48%, rgba(255,233,168,0.58) 54%, transparent 74%)',
            }}
          />
        </div>

        {/* Golden & Diamond-White dual light beams travelling along the ornamental border */}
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
            stroke="#FFCC47"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeDasharray="78 122"
            className="animate-frame-energy"
          />
          <rect
            x="2"
            y="2"
            width="236"
            height="236"
            rx="20"
            pathLength={400}
            stroke="#FFFFFF"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeDasharray="26 174"
            className="animate-frame-energy"
          />
        </svg>

        {/* Layer 4 Matte Separation (z-30): Opaque deep imperial plum gap protects photo 100% */}
        <div
          className="relative z-30 w-full h-full rounded-[15px] p-[3.5px] sm:p-[4px]"
          style={{
            backgroundColor: '#090414',
            boxShadow: 'inset 0 0 0 1px rgba(255, 226, 152, 0.5)',
          }}
        >
          {/* Untouched, static, unobstructed original Main Admin photograph surface */}
          <div className="relative z-30 w-full h-full rounded-[12px] overflow-hidden bg-[#030B22]">
            {children}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
