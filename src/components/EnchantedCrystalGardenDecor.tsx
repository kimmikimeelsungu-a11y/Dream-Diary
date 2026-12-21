import { useId } from 'react';

const ENCHANTED_PARTICLES = [
  { posClass: 'top-[2px] left-[20%]', size: 8, color: '#F5FAFF', kind: 'crystal' as const, delay: '0.1s' },
  { posClass: 'top-[3px] right-[20%]', size: 7, color: '#74E8FF', kind: 'star' as const, delay: '1.2s' },
  { posClass: 'top-[23%] left-[2px]', size: 7, color: '#EB9EFF', kind: 'star' as const, delay: '0.8s' },
  { posClass: 'top-[48%] left-[1px]', size: 4, color: '#F6B9B0', kind: 'dust' as const, delay: '1.9s' },
  { posClass: 'top-[79%] left-[2px]', size: 8, color: '#74E8FF', kind: 'crystal' as const, delay: '2.3s' },
  { posClass: 'top-[22%] right-[2px]', size: 7, color: '#D9BFFF', kind: 'star' as const, delay: '1.5s' },
  { posClass: 'top-[52%] right-[1px]', size: 4, color: '#74E8FF', kind: 'dust' as const, delay: '0.5s' },
  { posClass: 'top-[80%] right-[2px]', size: 8, color: '#EB9EFF', kind: 'crystal' as const, delay: '0.9s' },
  { posClass: 'bottom-[3px] left-[21%]', size: 7, color: '#D9BFFF', kind: 'star' as const, delay: '2.5s' },
  { posClass: 'bottom-[2px] right-[21%]', size: 8, color: '#F5FAFF', kind: 'crystal' as const, delay: '1.1s' },
] as const;

interface CrystalPaletteIds {
  silverId: string;
  roseGoldId: string;
  amethystId: string;
  lilacFlowerId: string;
  crystalPetalId: string;
  crystalLeafId: string;
  cyanGemId: string;
  pearlId: string;
}

/**
 * Multi-layered 3D crystal flower with translucent faceted amethyst-lavender petals,
 * pearl-silver highlights, rose-gold filigree setting, and glowing gemstone heart.
 */
function CrystalBlossom3D({
  cx,
  cy,
  scale = 1,
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  ids: CrystalPaletteIds;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Soft ambient shadow for 3D lift */}
      <circle cx="0.6" cy="1.5" r="13.5" fill="rgba(18, 8, 42, 0.68)" />

      {/* Outer 6 translucent lavender-amethyst faceted petals */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M0 -2 C3.8 -5.2 4.6 -11.4 0 -13.8 C-4.6 -11.4 -3.8 -5.2 0 -2 Z"
            fill={`url(#${ids.lilacFlowerId})`}
            stroke="#F5FAFF"
            strokeWidth="0.52"
            strokeOpacity="0.82"
          />
          <line
            x1="0"
            y1="-3.2"
            x2="0"
            y2="-12"
            stroke="#FFFFFF"
            strokeWidth="0.45"
            strokeOpacity="0.65"
          />
        </g>
      ))}

      {/* Inner offset 6 translucent crystal-cyan & pearl petals */}
      {[30, 90, 150, 210, 270, 330].map((deg) => (
        <path
          key={deg}
          transform={`rotate(${deg})`}
          d="M0 -1.2 C2.6 -3.8 3.1 -8 0 -9.6 C-3.1 -8 -2.6 -3.8 0 -1.2 Z"
          fill={`url(#${ids.crystalPetalId})`}
          stroke="#74E8FF"
          strokeWidth="0.48"
          strokeOpacity="0.85"
        />
      ))}

      {/* Rose-gold setting ring & faceted amethyst-cyan gem center */}
      <circle cx="0" cy="0" r="3" fill={`url(#${ids.roseGoldId})`} stroke="#F5FAFF" strokeWidth="0.45" />
      <circle cx="0" cy="0" r="1.9" fill={`url(#${ids.cyanGemId})`} />
      <circle cx="-0.5" cy="-0.6" r="0.7" fill="#FFFFFF" fillOpacity="0.92" />
    </g>
  );
}

/**
 * Translucent faceted crystal leaf blade with silver rib vein
 */
function CrystalLeaf({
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
  ids: CrystalPaletteIds;
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0 0 C4.5 -3.2 5.2 -10.5 0 -14.5 C-5.2 -10.5 -4.5 -3.2 0 0 Z"
        fill={`url(#${ids.crystalLeafId})`}
        stroke="#F5FAFF"
        strokeWidth="0.55"
        strokeOpacity="0.85"
      />
      <line x1="0" y1="-1" x2="0" y2="-13" stroke="#FFFFFF" strokeWidth="0.45" strokeOpacity="0.75" />
    </g>
  );
}

/**
 * Faceted amethyst / cyan gemstone in rose-gold & silver bezel
 */
function FacetedGemstone({
  cx,
  cy,
  scale = 1,
  tone = 'amethyst',
  ids,
}: {
  cx: number;
  cy: number;
  scale?: number;
  tone?: 'amethyst' | 'cyan';
  ids: CrystalPaletteIds;
}) {
  const fillId = tone === 'amethyst' ? ids.amethystId : ids.cyanGemId;
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <polygon
        points="0,-6.2 4.6,0 0,6.2 -4.6,0"
        fill={`url(#${fillId})`}
        stroke={`url(#${ids.roseGoldId})`}
        strokeWidth="0.85"
      />
      <polygon points="0,-3.4 2.4,0 0,3.4 -2.4,0" fill="#FFFFFF" fillOpacity="0.45" />
      <line x1="-4.2" y1="0" x2="4.2" y2="0" stroke="#F5FAFF" strokeWidth="0.38" strokeOpacity="0.8" />
    </g>
  );
}

/**
 * Small glowing fantasy crystal butterfly hovering strictly outside the outer corners
 */
function CrystalButterfly({
  wingAId,
  wingBId,
  flightClass,
  posClass,
  delay,
}: {
  wingAId: string;
  wingBId: string;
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
            'radial-gradient(circle, rgba(180,130,255,0.46) 0%, rgba(116,232,255,0.24) 48%, transparent 74%)',
        }}
      />
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="relative w-full h-full">
        {/* Left translucent crystal wings */}
        <g className="butterfly-wing-left" style={{ ['--flap-duration' as string]: '1.25s' }}>
          <path
            d="M20 19 C15 9 4 7 4 15 C4 20 12 22 20 20 Z"
            fill={`url(#${wingAId})`}
            stroke="#F5FAFF"
            strokeWidth="0.65"
            strokeOpacity="0.88"
          />
          <path
            d="M20 21 C14 23 8 28 11 32 C14 35 19 29 20 22 Z"
            fill={`url(#${wingBId})`}
            stroke="#EB9EFF"
            strokeWidth="0.55"
            strokeOpacity="0.82"
          />
        </g>

        {/* Right translucent crystal wings */}
        <g className="butterfly-wing-right" style={{ ['--flap-duration' as string]: '1.25s' }}>
          <path
            d="M20 19 C25 9 36 7 36 15 C36 20 28 22 20 20 Z"
            fill={`url(#${wingAId})`}
            stroke="#F5FAFF"
            strokeWidth="0.65"
            strokeOpacity="0.88"
          />
          <path
            d="M20 21 C26 23 32 28 29 32 C26 35 21 29 20 22 Z"
            fill={`url(#${wingBId})`}
            stroke="#EB9EFF"
            strokeWidth="0.55"
            strokeOpacity="0.82"
          />
        </g>

        {/* Pearl silver body & delicate antennae */}
        <ellipse cx="20" cy="21.5" rx="1.15" ry="5.5" fill="#F5FAFF" />
        <path d="M19.6 16.5 C18 13.5 16.5 12.5 15.5 12.8" stroke="#F6B9B0" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M20.4 16.5 C22 13.5 23.5 12.5 24.5 12.8" stroke="#F6B9B0" strokeWidth="0.7" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function CornerCrystalBouquet({
  corner,
  ids,
  delay,
}: {
  corner: 'tl' | 'tr' | 'br' | 'bl';
  ids: CrystalPaletteIds;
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
      className={`pointer-events-none absolute w-[58px] h-[58px] sm:w-[70px] sm:h-[70px] ${placementClass[corner]}`}
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
        className="w-full h-full animate-floral-sway"
        style={{ animationDelay: delay }}
      >
        {/* Dual silver & rose-gold enchanted vines wrapping outer corner */}
        <path
          d="M12 66 C10 46 13 28 25 18 C36 9 50 10 66 12"
          stroke={`url(#${ids.silverId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M16 58 C16 38 25 21 58 16"
          stroke={`url(#${ids.roseGoldId})`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Delicate silver & rose-gold fantasy curls */}
        <path
          d="M8.5 42 C3 38 3.5 29 9.5 28 C14 27 14 32 10.5 34"
          stroke={`url(#${ids.silverId})`}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M42 8.5 C38 3 29 3.5 28 9.5 C27 14 32 14 34 10.5"
          stroke={`url(#${ids.silverId})`}
          strokeWidth="1.35"
          strokeLinecap="round"
        />

        {/* Translucent crystal leaves pointing gracefully along outer edges */}
        <CrystalLeaf x={11} y={36} rotate={-42} scale={0.95} ids={ids} />
        <CrystalLeaf x={36} y={11} rotate={48} scale={0.95} ids={ids} />
        <CrystalLeaf x={12} y={54} rotate={-62} scale={0.78} ids={ids} />
        <CrystalLeaf x={54} y={12} rotate={28} scale={0.78} ids={ids} />

        {/* Secondary lavender-crystal blooms along the silver vine */}
        <CrystalBlossom3D cx={13} cy={60} scale={0.44} ids={ids} />
        <CrystalBlossom3D cx={60} cy={13} scale={0.44} ids={ids} />

        {/* Main 3D layered Crystal Flower centerpiece at corner */}
        <CrystalBlossom3D cx={20} cy={20} scale={0.96} ids={ids} />

        {/* Faceted Amethyst & Cyan Gemstones + Pearl-Silver dew highlights */}
        <FacetedGemstone cx={7.5} cy={7.5} scale={0.72} tone="amethyst" ids={ids} />
        <circle cx="5.5" cy="21" r="1.7" fill={`url(#${ids.pearlId})`} />
        <circle cx="21" cy="5.5" r="1.7" fill={`url(#${ids.pearlId})`} />
        <circle cx="38" cy="18" r="1.3" fill="#74E8FF" />
        <circle cx="18" cy="38" r="1.3" fill="#74E8FF" />
      </svg>
    </div>
  );
}

export function EnchantedCrystalGardenDecor() {
  const rawId = useId().replace(/:/g, '');
  const ids: CrystalPaletteIds = {
    silverId: `ec-silv-${rawId}`,
    roseGoldId: `ec-rgold-${rawId}`,
    amethystId: `ec-ameth-${rawId}`,
    lilacFlowerId: `ec-lilac-${rawId}`,
    crystalPetalId: `ec-crystp-${rawId}`,
    crystalLeafId: `ec-crystl-${rawId}`,
    cyanGemId: `ec-cyan-${rawId}`,
    pearlId: `ec-pearl-${rawId}`,
  };
  const wingAId = `ec-wing-a-${rawId}`;
  const wingBId = `ec-wing-b-${rawId}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[20] overflow-visible transition-transform duration-500 ease-out group-hover:scale-[1.015]"
    >
      {/* Scoped crystalline, amethyst, rose-gold & pearl-silver SVG gradients */}
      <svg className="absolute w-0 h-0 overflow-hidden" aria-hidden="true">
        <defs>
          <linearGradient id={ids.silverId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#D6E4F5" />
            <stop offset="100%" stopColor="#859BB8" />
          </linearGradient>
          <linearGradient id={ids.roseGoldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFECE8" />
            <stop offset="48%" stopColor="#F6B9B0" />
            <stop offset="100%" stopColor="#B8766E" />
          </linearGradient>
          <radialGradient id={ids.amethystId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#F2CEFF" />
            <stop offset="50%" stopColor="#8F4CE8" />
            <stop offset="100%" stopColor="#3B1078" />
          </radialGradient>
          <radialGradient id={ids.lilacFlowerId} cx="35%" cy="28%" r="76%">
            <stop offset="0%" stopColor="#FDF6FF" stopOpacity="0.96" />
            <stop offset="48%" stopColor="#EB9EFF" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#6E30CF" stopOpacity="0.88" />
          </radialGradient>
          <linearGradient id={ids.crystalPetalId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="50%" stopColor="#D9BFFF" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#74E8FF" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={ids.crystalLeafId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5FAFF" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#74E8FF" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#7A3CE6" stopOpacity="0.78" />
          </linearGradient>
          <radialGradient id={ids.cyanGemId} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#74E8FF" />
            <stop offset="100%" stopColor="#3E3DC8" />
          </radialGradient>
          <radialGradient id={ids.pearlId} cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#EAF2FA" />
            <stop offset="100%" stopColor="#A9BCD4" />
          </radialGradient>
          <linearGradient id={wingAId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5FAFF" stopOpacity="0.94" />
            <stop offset="50%" stopColor="#74E8FF" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#8F4CE8" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id={wingBId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EB9EFF" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#D9BFFF" stopOpacity="0.84" />
            <stop offset="100%" stopColor="#5C28B8" stopOpacity="0.88" />
          </linearGradient>
        </defs>
      </svg>

      {/* Wrapping silver & rose-gold fantasy filigree border arches hugging outside the bezel */}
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
          stroke={`url(#${ids.silverId})`}
          strokeWidth="1.45"
          strokeDasharray="12 4 3 4"
        />
        <rect
          x="10"
          y="10"
          width="280"
          height="280"
          rx="23"
          stroke={`url(#${ids.roseGoldId})`}
          strokeWidth="0.9"
          strokeOpacity="0.72"
        />
      </svg>

      {/* Top Center Enchanted Crystal Crescent Arch & Gemstone Lotus */}
      <div className="absolute -top-[3px] sm:-top-[2px] left-1/2 -translate-x-1/2 w-32 sm:w-36 h-10 sm:h-12">
        <svg
          viewBox="0 0 156 50"
          fill="none"
          aria-hidden="true"
          className="w-full h-full animate-floral-sway"
        >
          {/* Silver & rose-gold fantasy crescent arches */}
          <path
            d="M10 31 C24 31 33 21 46 19 C56 18 61 24 67 25"
            stroke={`url(#${ids.silverId})`}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M146 31 C132 31 123 21 110 19 C100 18 95 24 89 25"
            stroke={`url(#${ids.silverId})`}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M24 25 C31 14 44 12 55 17"
            stroke={`url(#${ids.roseGoldId})`}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M132 25 C125 14 112 12 101 17"
            stroke={`url(#${ids.roseGoldId})`}
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Crystal crescent crown spikes */}
          <path
            d="M62 23 L68 10 L78 5 L88 10 L94 23"
            stroke={`url(#${ids.silverId})`}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <FacetedGemstone cx={78} cy={7.5} scale={0.78} tone="amethyst" ids={ids} />
          <CrystalLeaf x={57} y={24} rotate={-58} scale={0.85} ids={ids} />
          <CrystalLeaf x={99} y={24} rotate={58} scale={0.85} ids={ids} />

          {/* Centerpiece 3D Crystal Blossom & flanking lavender gems */}
          <CrystalBlossom3D cx={78} cy={24} scale={0.84} ids={ids} />
          <CrystalBlossom3D cx={51} cy={22} scale={0.5} ids={ids} />
          <CrystalBlossom3D cx={105} cy={22} scale={0.5} ids={ids} />
          <circle cx="29" cy="23.5" r="1.7" fill={`url(#${ids.pearlId})`} />
          <circle cx="127" cy="23.5" r="1.7" fill={`url(#${ids.pearlId})`} />
        </svg>
      </div>

      {/* Bottom Center Enchanted Crystal Pendant & Rose-Gold Finial */}
      <div className="absolute -bottom-[3px] sm:-bottom-[2px] left-1/2 -translate-x-1/2 w-28 sm:w-32 h-9 sm:h-10">
        <svg
          viewBox="0 0 132 42"
          fill="none"
          aria-hidden="true"
          className="w-full h-full"
        >
          <path
            d="M14 13 C30 14 43 22 66 22 C89 22 102 14 118 13"
            stroke={`url(#${ids.silverId})`}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M40 17 C48 26 57 29 66 31 C75 29 84 26 92 17"
            stroke={`url(#${ids.roseGoldId})`}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <CrystalLeaf x={48} y={20} rotate={-118} scale={0.72} ids={ids} />
          <CrystalLeaf x={84} y={20} rotate={118} scale={0.72} ids={ids} />
          <CrystalBlossom3D cx={66} cy={20} scale={0.62} ids={ids} />
          <FacetedGemstone cx={66} cy={34} scale={0.68} tone="cyan" ids={ids} />
          <circle cx="30" cy="15.5" r="1.5" fill={`url(#${ids.pearlId})`} />
          <circle cx="102" cy="15.5" r="1.5" fill={`url(#${ids.pearlId})`} />
        </svg>
      </div>

      {/* Left & Right Side Silver/Rose-Gold Vine Branches & Crystal Leaves */}
      <div className="absolute -left-[1px] top-1/2 -translate-y-1/2 w-8 sm:w-9 h-28 sm:h-32">
        <svg viewBox="0 0 36 128" fill="none" aria-hidden="true" className="w-full h-full animate-floral-sway" style={{ animationDelay: '0.7s' }}>
          <path
            d="M24 10 C12 28 11 46 18 64 C11 82 12 100 24 118"
            stroke={`url(#${ids.silverId})`}
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <path
            d="M19 26 C12 36 13 52 17 64 C13 76 12 92 19 102"
            stroke={`url(#${ids.roseGoldId})`}
            strokeWidth="1"
            strokeLinecap="round"
          />
          <CrystalLeaf x={15} y={46} rotate={-45} scale={0.78} ids={ids} />
          <CrystalLeaf x={15} y={82} rotate={-135} scale={0.78} ids={ids} />
          <CrystalBlossom3D cx={16.5} cy={64} scale={0.58} ids={ids} />
          <FacetedGemstone cx={13.5} cy={31} scale={0.54} tone="cyan" ids={ids} />
          <FacetedGemstone cx={13.5} cy={97} scale={0.54} tone="amethyst" ids={ids} />
        </svg>
      </div>

      <div className="absolute -right-[1px] top-1/2 -translate-y-1/2 w-8 sm:w-9 h-28 sm:h-32 -scale-x-100">
        <svg viewBox="0 0 36 128" fill="none" aria-hidden="true" className="w-full h-full animate-floral-sway" style={{ animationDelay: '1.8s' }}>
          <path
            d="M24 10 C12 28 11 46 18 64 C11 82 12 100 24 118"
            stroke={`url(#${ids.silverId})`}
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <path
            d="M19 26 C12 36 13 52 17 64 C13 76 12 92 19 102"
            stroke={`url(#${ids.roseGoldId})`}
            strokeWidth="1"
            strokeLinecap="round"
          />
          <CrystalLeaf x={15} y={46} rotate={-45} scale={0.78} ids={ids} />
          <CrystalLeaf x={15} y={82} rotate={-135} scale={0.78} ids={ids} />
          <CrystalBlossom3D cx={16.5} cy={64} scale={0.58} ids={ids} />
          <FacetedGemstone cx={13.5} cy={31} scale={0.54} tone="cyan" ids={ids} />
          <FacetedGemstone cx={13.5} cy={97} scale={0.54} tone="amethyst" ids={ids} />
        </svg>
      </div>

      {/* 4 Enchanted Crystal Corner Bouquets */}
      <CornerCrystalBouquet corner="tl" ids={ids} delay="0s" />
      <CornerCrystalBouquet corner="tr" ids={ids} delay="1.1s" />
      <CornerCrystalBouquet corner="bl" ids={ids} delay="2.0s" />
      <CornerCrystalBouquet corner="br" ids={ids} delay="0.6s" />

      {/* 2 Glowing Crystal Butterflies gently fluttering strictly outside the corners */}
      <CrystalButterfly
        wingAId={wingAId}
        wingBId={wingBId}
        flightClass="animate-crystal-butterfly-a"
        posClass="top-[10%] -right-[5px] sm:-right-[6px]"
        delay="0.2s"
      />
      <CrystalButterfly
        wingAId={wingAId}
        wingBId={wingBId}
        flightClass="animate-crystal-butterfly-b"
        posClass="bottom-[11%] -left-[5px] sm:-left-[6px]"
        delay="1.5s"
      />

      {/* 4 Violet & Cyan Glowing Trail Particles orbiting the exact outer bezel perimeter */}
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
                  ? 'radial-gradient(circle, #FFFFFF 0%, #EB9EFF 55%, rgba(235,158,255,0) 100%)'
                  : 'radial-gradient(circle, #F5FAFF 0%, #74E8FF 58%, rgba(116,232,255,0) 100%)',
              boxShadow:
                idx % 2 === 0
                  ? '0 0 10px #EB9EFF, 0 0 18px rgba(143,76,232,0.85)'
                  : '0 0 10px #74E8FF, 0 0 16px rgba(217,191,255,0.8)',
            }}
          />
        ))}
      </div>

      {/* Crystal Sparkles & Enchanted Violet Dust outside the border */}
      {ENCHANTED_PARTICLES.map((pt, idx) =>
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
              pt.kind === 'crystal' ? 'animate-diamond-glint' : 'animate-frame-twinkle'
            } opacity-72 group-hover:opacity-100 transition-opacity duration-300`}
            style={{
              width: `${pt.size}px`,
              height: `${pt.size}px`,
              animationDelay: pt.delay,
            }}
          >
            <circle cx="8" cy="8" r="6.8" fill={pt.color} fillOpacity="0.22" />
            <circle cx="8" cy="8" r="3.8" fill={pt.color} fillOpacity="0.36" />
            <path
              d="M8 0.5 L9.6 6.4 L15.5 8 L9.6 9.6 L8 15.5 L6.4 9.6 L0.5 8 L6.4 6.4 Z"
              fill={pt.color}
            />
          </svg>
        )
      )}
    </div>
  );
}
