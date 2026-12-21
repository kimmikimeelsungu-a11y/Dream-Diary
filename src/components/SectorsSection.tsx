import { motion } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import {
  DREAM_ASSETS,
  EXACT_COPY,
  EXTERNAL_LINKS,
  SECTORS,
  type SectorMotifKey,
} from '../data/dreamDiaryData';
import { TiltCard } from './TiltCard';
import { ResilientImage } from './ResilientImage';
import { ButterflySvg } from './ButterflySvg';
import { SectorEmblem3D } from './SectorEmblem3D';
import {
  CelestialCornerFiligree,
  SectionStarfieldOverlay,
  StarSpark,
} from './CelestialOrnaments';
import {
  AnimatedTeddyBear,
  FloatingPetalsTrail,
  FloralCornerCluster,
} from './RomanticDecorations';

interface SectorsSectionProps {
  onInteractiveHover?: () => void;
}

interface SectorThemePalette {
  primary: string;
  secondary: string;
  highlight: string;
  glowRgba: string;
  secondaryGlowRgba: string;
  borderRgba: string;
  numberColor: string;
  conic: string;
  buttonBg: string;
  buttonShadow: string;
}

/**
 * Exact dual-tone vibrant color identities for each of the 9 Dream Diary sectors.
 * Keeps `dreamDiaryData.ts` (verbatim Bengali copy, Unicode titles & Facebook URLs) completely untouched.
 */
const SECTOR_PALETTES: Record<string, SectorThemePalette> = {
  writing: {
    // Blue & Cyan
    primary: '#0A84FF',
    secondary: '#48E5FF',
    highlight: '#D9F8FF',
    glowRgba: 'rgba(72, 229, 255, 0.28)',
    secondaryGlowRgba: 'rgba(10, 132, 255, 0.22)',
    borderRgba: 'rgba(72, 229, 255, 0.48)',
    numberColor: '#8AEBFF',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(10,132,255,0.1) 0deg, rgba(168,244,255,0.88) 48deg, rgba(72,229,255,0.72) 115deg, rgba(7,85,217,0.08) 210deg, rgba(10,132,255,0.62) 295deg, rgba(10,132,255,0.1) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(6, 72, 204, 0.92) 0%, rgba(10, 134, 255, 0.85) 52%, rgba(72, 229, 255, 0.72) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(235,252,255,0.62), inset 0 -2.5px 6px rgba(4,16,66,0.52), 0 3px 0 rgba(4,22,82,0.92), 0 12px 28px -8px rgba(72, 229, 255, 0.54)',
  },
  editing: {
    // Violet & Electric Blue
    primary: '#9D6BFF',
    secondary: '#00A8FF',
    highlight: '#EFE6FF',
    glowRgba: 'rgba(157, 107, 255, 0.29)',
    secondaryGlowRgba: 'rgba(0, 168, 255, 0.22)',
    borderRgba: 'rgba(176, 136, 255, 0.62)',
    numberColor: '#C8B0FF',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(157,107,255,0.1) 0deg, rgba(226,204,255,0.88) 48deg, rgba(0,168,255,0.75) 122deg, rgba(14,38,120,0.08) 210deg, rgba(157,107,255,0.68) 296deg, rgba(157,107,255,0.1) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(108, 60, 232, 0.92) 0%, rgba(64, 112, 248, 0.86) 52%, rgba(0, 174, 255, 0.72) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(242,232,255,0.62), inset 0 -2.5px 6px rgba(24,10,72,0.52), 0 3px 0 rgba(28,14,88,0.92), 0 12px 28px -8px rgba(157, 107, 255, 0.56)',
  },
  aesthetic: {
    // Purple & Pink
    primary: '#9E6BFF',
    secondary: '#FF72C6',
    highlight: '#FFE6F6',
    glowRgba: 'rgba(255, 114, 198, 0.27)',
    secondaryGlowRgba: 'rgba(158, 107, 255, 0.24)',
    borderRgba: 'rgba(255, 148, 214, 0.6)',
    numberColor: '#FFB3E2',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(158,107,255,0.1) 0deg, rgba(255,204,236,0.9) 46deg, rgba(255,114,198,0.74) 118deg, rgba(64,24,116,0.08) 208deg, rgba(158,107,255,0.68) 294deg, rgba(158,107,255,0.1) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(112, 56, 216, 0.92) 0%, rgba(188, 70, 192, 0.85) 54%, rgba(255, 114, 198, 0.72) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(255,236,248,0.64), inset 0 -2.5px 6px rgba(48,10,64,0.52), 0 3px 0 rgba(54,14,82,0.92), 0 12px 28px -8px rgba(255, 114, 198, 0.54)',
  },
  kpop: {
    // Magenta & Violet
    primary: '#F048C6',
    secondary: '#8F5BFF',
    highlight: '#FFE0F7',
    glowRgba: 'rgba(240, 72, 198, 0.29)',
    secondaryGlowRgba: 'rgba(143, 91, 255, 0.24)',
    borderRgba: 'rgba(248, 122, 218, 0.62)',
    numberColor: '#FFA4E8',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(240,72,198,0.1) 0deg, rgba(255,198,242,0.9) 44deg, rgba(143,91,255,0.78) 120deg, rgba(58,18,104,0.08) 208deg, rgba(240,72,198,0.72) 292deg, rgba(240,72,198,0.1) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(184, 34, 154, 0.92) 0%, rgba(152, 62, 224, 0.86) 54%, rgba(143, 91, 255, 0.74) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(255,228,248,0.62), inset 0 -2.5px 6px rgba(56,8,64,0.52), 0 3px 0 rgba(62,12,78,0.92), 0 12px 28px -8px rgba(240, 72, 198, 0.56)',
  },
  erudition: {
    // Cyan & Royal Blue
    primary: '#3CE4FF',
    secondary: '#1D66F5',
    highlight: '#E2FAFF',
    glowRgba: 'rgba(60, 228, 255, 0.27)',
    secondaryGlowRgba: 'rgba(29, 102, 245, 0.24)',
    borderRgba: 'rgba(122, 236, 255, 0.6)',
    numberColor: '#88EEFF',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(29,102,245,0.1) 0deg, rgba(196,248,255,0.88) 50deg, rgba(60,228,255,0.72) 122deg, rgba(8,40,126,0.08) 212deg, rgba(29,102,245,0.66) 296deg, rgba(29,102,245,0.1) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(18, 70, 198, 0.92) 0%, rgba(14, 134, 232, 0.86) 54%, rgba(60, 228, 255, 0.7) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(232,252,255,0.62), inset 0 -2.5px 6px rgba(4,20,72,0.52), 0 3px 0 rgba(6,26,88,0.92), 0 12px 28px -8px rgba(60, 228, 255, 0.54)',
  },
  art: {
    // Turquoise & Blue
    primary: '#2CF2DC',
    secondary: '#1196FF',
    highlight: '#E0FFF9',
    glowRgba: 'rgba(44, 242, 220, 0.27)',
    secondaryGlowRgba: 'rgba(17, 150, 255, 0.22)',
    borderRgba: 'rgba(104, 246, 232, 0.6)',
    numberColor: '#7EF8EA',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(44,242,220,0.1) 0deg, rgba(196,255,248,0.88) 46deg, rgba(17,150,255,0.74) 122deg, rgba(4,48,102,0.08) 210deg, rgba(44,242,220,0.7) 295deg, rgba(44,242,220,0.1) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(6, 102, 178, 0.92) 0%, rgba(12, 166, 196, 0.85) 54%, rgba(44, 242, 220, 0.68) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(226,255,250,0.62), inset 0 -2.5px 6px rgba(4,34,62,0.52), 0 3px 0 rgba(4,42,74,0.92), 0 12px 28px -8px rgba(44, 242, 220, 0.52)',
  },
  dramaflix: {
    // Purple & Gold
    primary: '#9B6CFF',
    secondary: '#FFD266',
    highlight: '#FFF4D4',
    glowRgba: 'rgba(255, 210, 102, 0.24)',
    secondaryGlowRgba: 'rgba(155, 108, 255, 0.26)',
    borderRgba: 'rgba(255, 222, 134, 0.6)',
    numberColor: '#FFE08A',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(155,108,255,0.12) 0deg, rgba(255,236,176,0.92) 44deg, rgba(255,210,102,0.74) 114deg, rgba(48,22,108,0.08) 208deg, rgba(155,108,255,0.74) 292deg, rgba(155,108,255,0.12) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(102, 52, 212, 0.92) 0%, rgba(146, 88, 206, 0.86) 52%, rgba(236, 178, 52, 0.72) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(255,246,214,0.66), inset 0 -2.5px 6px rgba(38,14,68,0.52), 0 3px 0 rgba(42,16,80,0.92), 0 12px 28px -8px rgba(255, 210, 102, 0.5)',
  },
  anime: {
    // Electric Purple & Blue
    primary: '#B05CFF',
    secondary: '#2E90FF',
    highlight: '#F2E4FF',
    glowRgba: 'rgba(176, 92, 255, 0.29)',
    secondaryGlowRgba: 'rgba(46, 144, 255, 0.24)',
    borderRgba: 'rgba(196, 132, 255, 0.62)',
    numberColor: '#D6A8FF',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(176,92,255,0.1) 0deg, rgba(232,204,255,0.9) 46deg, rgba(46,144,255,0.76) 122deg, rgba(24,26,112,0.08) 210deg, rgba(176,92,255,0.72) 294deg, rgba(176,92,255,0.1) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(122, 42, 224, 0.92) 0%, rgba(82, 92, 242, 0.86) 54%, rgba(46, 148, 255, 0.74) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(244,232,255,0.62), inset 0 -2.5px 6px rgba(32,10,74,0.52), 0 3px 0 rgba(36,14,88,0.92), 0 12px 28px -8px rgba(176, 92, 255, 0.56)',
  },
  playzone: {
    // Cyan & Vibrant Blue
    primary: '#38F0FF',
    secondary: '#007BFF',
    highlight: '#E4FCFF',
    glowRgba: 'rgba(56, 240, 255, 0.28)',
    secondaryGlowRgba: 'rgba(0, 123, 255, 0.24)',
    borderRgba: 'rgba(116, 242, 255, 0.62)',
    numberColor: '#86F4FF',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(0,123,255,0.1) 0deg, rgba(196,252,255,0.9) 48deg, rgba(56,240,255,0.76) 118deg, rgba(4,36,118,0.08) 210deg, rgba(0,123,255,0.68) 294deg, rgba(0,123,255,0.1) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(0, 82, 212, 0.92) 0%, rgba(0, 146, 242, 0.86) 54%, rgba(56, 240, 255, 0.72) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(232,252,255,0.64), inset 0 -2.5px 6px rgba(4,20,70,0.52), 0 3px 0 rgba(4,26,86,0.92), 0 12px 28px -8px rgba(56, 240, 255, 0.54)',
  },
  communityRules: {
    // Sapphire Cyan & 24K Gold (Official Community Guidelines)
    primary: '#48E5FF',
    secondary: '#FFD466',
    highlight: '#FFF6DC',
    glowRgba: 'rgba(72, 229, 255, 0.28)',
    secondaryGlowRgba: 'rgba(255, 212, 102, 0.24)',
    borderRgba: 'rgba(138, 224, 255, 0.6)',
    numberColor: '#FFE08A',
    conic:
      'conic-gradient(from var(--glow-angle), rgba(72,229,255,0.12) 0deg, rgba(255,234,170,0.92) 46deg, rgba(72,229,255,0.78) 124deg, rgba(157,107,255,0.62) 204deg, rgba(7,85,217,0.08) 275deg, rgba(72,229,255,0.12) 360deg)',
    buttonBg: 'linear-gradient(122deg, rgba(6, 76, 206, 0.92) 0%, rgba(16, 138, 236, 0.86) 54%, rgba(234, 182, 62, 0.76) 100%)',
    buttonShadow: 'inset 0 1.5px 0 rgba(255,248,224,0.68), inset 0 -2.5px 6px rgba(8,22,68,0.52), 0 3px 0 rgba(8,26,82,0.92), 0 12px 28px -8px rgba(72, 229, 255, 0.5)',
  },
};

const EXTRA_CONIC =
  'conic-gradient(from var(--glow-angle), rgba(122,82,255,0.14) 0deg, rgba(255,232,164,0.94) 48deg, rgba(255,212,102,0.78) 106deg, rgba(72,229,255,0.72) 176deg, rgba(44,18,108,0.1) 240deg, rgba(157,107,255,0.8) 308deg, rgba(122,82,255,0.14) 360deg)';

/** Unique subtle geometric SVG ornament so all 9 sector cards have distinct visual identities */
function SectorMotif({
  motif,
  color,
  secondary,
}: {
  motif: SectorMotifKey | 'shieldCrest';
  color: string;
  secondary: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -top-2 -right-2 w-28 h-28 opacity-[0.18] group-hover:opacity-[0.34] transition-all duration-300 group-hover:scale-105"
    >
      {motif === 'quillLines' && (
        <g stroke={color} strokeWidth="1.25">
          <path d="M25 96 C50 66, 75 38, 104 16" />
          <path d="M40 78 L78 72 M52 64 L88 54 M66 48 L96 36" stroke={secondary} />
          <path d="M22 104 H76" strokeDasharray="3 4" />
        </g>
      )}
      {motif === 'prismFrames' && (
        <g stroke={color} strokeWidth="1.25">
          <rect x="28" y="22" width="58" height="44" rx="6" transform="rotate(8 57 44)" />
          <rect
            x="40"
            y="34"
            width="54"
            height="40"
            rx="6"
            transform="rotate(-7 67 54)"
            stroke={secondary}
          />
          <circle cx="88" cy="24" r="3" fill={secondary} />
        </g>
      )}
      {motif === 'crescentMoon' && (
        <g stroke={color} strokeWidth="1.25">
          <path d="M78 22 A30 30 0 1 0 98 70 A22 22 0 1 1 78 22 Z" />
          <circle cx="86" cy="40" r="2.8" fill={secondary} />
          <circle cx="42" cy="84" r="2" fill={secondary} />
        </g>
      )}
      {motif === 'soundWaves' && (
        <g stroke={color} strokeWidth="1.45" strokeLinecap="round">
          <path d="M30 62 V48 M54 84 V28 M78 88 V22 M102 58 V50" />
          <path d="M42 74 V36 M66 70 V40 M90 66 V44" stroke={secondary} />
        </g>
      )}
      {motif === 'starChart' && (
        <g stroke={color} strokeWidth="1.15">
          <circle cx="66" cy="54" r="34" strokeDasharray="4 4" />
          <circle cx="66" cy="54" r="20" stroke={secondary} />
          <path d="M66 12 V96 M24 54 H108" />
          <circle cx="66" cy="54" r="3" fill={secondary} />
        </g>
      )}
      {motif === 'brushArc' && (
        <g stroke={color} strokeWidth="1.5" strokeLinecap="round">
          <path d="M24 84 C44 26, 86 24, 102 62" />
          <path d="M34 94 C54 44, 88 42, 98 78" stroke={secondary} strokeOpacity="0.72" />
          <circle cx="72" cy="30" r="3.5" fill={secondary} />
        </g>
      )}
      {motif === 'cinemaReel' && (
        <g stroke={secondary} strokeWidth="1.25">
          <circle cx="68" cy="52" r="32" stroke={color} />
          <circle cx="68" cy="52" r="9" />
          <circle cx="68" cy="32" r="5" />
          <circle cx="68" cy="72" r="5" />
          <circle cx="48" cy="52" r="5" />
          <circle cx="88" cy="52" r="5" />
        </g>
      )}
      {motif === 'petalBurst' && (
        <g stroke={color} strokeWidth="1.25">
          <path d="M68 18 C78 36, 78 44, 68 54 C58 44, 58 36, 68 18 Z" />
          <path d="M104 54 C86 64, 78 64, 68 54 C78 44, 86 44, 104 54 Z" stroke={secondary} />
          <path d="M68 90 C58 72, 58 64, 68 54 C78 64, 78 72, 68 90 Z" />
          <path d="M32 54 C50 44, 58 44, 68 54 C58 64, 50 64, 32 54 Z" stroke={secondary} />
        </g>
      )}
      {motif === 'pixelGrid' && (
        <g stroke={secondary} strokeWidth="1.2">
          <path d="M40 34 H96 M40 52 H96 M40 70 H96 M58 18 V86 M78 18 V86" strokeOpacity="0.58" />
          <path d="M58 52 H78 M68 42 V62" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="88" cy="42" r="3" fill={color} />
        </g>
      )}
      {motif === 'shieldCrest' && (
        <g stroke={color} strokeWidth="1.25">
          <path d="M68 18 L96 28 V52 C96 70, 84 82, 68 90 C52 82, 40 70, 40 52 V28 L68 18 Z" />
          <path
            d="M68 26 L88 33 V51 C88 64, 79 73, 68 80 C57 73, 48 64, 48 51 V33 L68 26 Z"
            stroke={secondary}
            strokeDasharray="3 3"
          />
          <path
            d="M68 39 L70.6 47.4 L79 50 L70.6 52.6 L68 61 L65.4 52.6 L57 50 L65.4 47.4 Z"
            fill={secondary}
            stroke="none"
          />
        </g>
      )}
    </svg>
  );
}

/** Crisp 4-point celestial gold star ornament imported from CelestialOrnaments */

export function SectorsSection({ onInteractiveHover }: SectorsSectionProps) {
  return (
    <section
      id="sectors"
      aria-labelledby="sectors-heading"
      className="relative z-10 py-16 sm:py-32 px-4 sm:px-8 scroll-mt-16 overflow-x-clip"
    >
      <SectionStarfieldOverlay variant="sectors" />

      {/* Subtle multi-hue edge atmospheric aura unique to the Nine Creative Realms */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 bottom-12 -z-10 overflow-hidden"
      >
        <div className="absolute -left-40 top-1/4 w-[22rem] sm:w-[28rem] h-[22rem] sm:h-[28rem] rounded-full bg-[radial-gradient(circle,rgba(157,107,255,0.16)_0%,transparent_70%)]" />
        <div className="absolute -right-40 top-1/3 w-[22rem] sm:w-[30rem] h-[22rem] sm:h-[30rem] rounded-full bg-[radial-gradient(circle,rgba(255,110,199,0.14)_0%,transparent_70%)]" />
        <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[26rem] sm:w-[38rem] h-[14rem] sm:h-[20rem] rounded-full bg-[radial-gradient(circle,rgba(44,242,220,0.11)_0%,transparent_72%)]" />
      </div>

      <div className="max-w-[1200px] mx-auto">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-9 sm:mb-16"
        >
          <p className="inline-flex items-center gap-2 sm:gap-2.5 text-[10.5px] sm:text-xs font-medium tracking-[0.15em] sm:tracking-[0.22em] text-[#98E2FF] mb-2.5 sm:mb-3 tabular-nums">
            <StarSpark className="w-2.5 h-2.5 opacity-90 shrink-0" color="#FFD466" />
            <span>03 &middot; Community &amp; Sector Rules</span>
            <StarSpark className="w-2.5 h-2.5 opacity-90 shrink-0" color="#FFD466" />
          </p>
          <h2
            id="sectors-heading"
            className="font-display font-extrabold text-[clamp(1.42rem,6vw,1.85rem)] sm:text-[clamp(1.9rem,4vw,3.2rem)] tracking-[0.05em] sm:tracking-[0.06em] dream-heading-gradient text-balance"
          >
            SECTOR RULES
          </h2>
          <p className="font-serif-poetic italic text-[1.08rem] sm:text-2xl text-[#D4ECFF] mt-2 sm:mt-3 max-w-2xl mx-auto text-balance">
            &ldquo;Explore the dedicated guidelines crafted for each creative world inside Dream Diary.&rdquo;
          </p>
          <div className="section-celestial-divider mx-auto mt-4 sm:mt-6" aria-hidden="true" />
        </motion.div>

        {/* Featured Community Rules Card at the start of the Sector section (image left, attached rules right) */}
        {(() => {
          const pal = SECTOR_PALETTES.communityRules;
          return (
            <motion.div
              id="rules"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="relative mb-6 sm:mb-10 scroll-mt-24"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 right-2 scale-[0.58] origin-top-right md:scale-100 md:-top-8 md:right-8 z-20 animate-float-b"
              >
                <ButterflySvg size={40} variant="gold" flapDuration="0.86s" className="rotate-12" />
              </div>

              {/* Floral corner arrangement & adorable flower-holding Teddy around Community Rules */}
              <FloralCornerCluster
                corner="tl"
                tone="peach-sakura"
                withButterfly
                delay="0.3s"
                className="pointer-events-none absolute -top-5 left-1 sm:-top-7 sm:-left-7 w-[60px] h-[60px] sm:w-[108px] sm:h-[108px] z-20"
              />
              <AnimatedTeddyBear
                pose="flower"
                fur="cream"
                ribbonColor="#FFD466"
                flipX
                delay="0.7s"
                className="pointer-events-none absolute -bottom-8 right-2 w-[60px] h-[62px] md:-bottom-8 md:-right-10 md:w-[102px] md:h-[106px] z-30"
              />

              <a
                href={EXTERNAL_LINKS.mainRules}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={onInteractiveHover}
                aria-label="View Community Rules post on Facebook"
                className="block rounded-2xl sm:rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#48E5FF]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020B25]"
              >
                <TiltCard
                  maxTilt={4.5}
                  glowColor={pal.glowRgba}
                  borderColor={pal.borderRgba}
                  conicGradient={pal.conic}
                  className="group dream-glass rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                    {/* Left: Attached Magical Glowing Book Artwork */}
                    <div className="relative md:col-span-5 min-h-[200px] max-h-[245px] sm:max-h-none sm:min-h-[320px] md:min-h-[370px] overflow-hidden">
                      <ResilientImage
                        src={DREAM_ASSETS.glowingBook}
                        alt="Magical open Dream Diary rulebook radiating cyan, purple, and golden starlight with butterflies"
                        className="w-full h-full object-cover object-center saturate-120 contrast-105 transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020B25]/92 via-transparent to-[#01071A]/20 md:bg-gradient-to-r md:from-transparent md:via-[#020E2E]/22 md:to-[#020B25]/95"
                      />
                      {/* Subtle golden seam hairline attaching photo directly to Community Rules */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#FFD466]/65 to-transparent"
                      />
                    </div>

                    {/* Right: Attached Community Rules Card Content */}
                    <div className="relative md:col-span-7 p-5 pb-9 sm:p-10 lg:p-12 flex flex-col justify-center items-start text-left overflow-hidden min-w-0">
                      {/* Dual-tone corner radial ambient luminescence */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full opacity-25 group-hover:opacity-48 transition-opacity duration-300"
                        style={{
                          background: `radial-gradient(circle, ${pal.primary} 0%, transparent 72%)`,
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-24 -left-16 w-56 h-56 rounded-full opacity-18 group-hover:opacity-38 transition-opacity duration-300"
                        style={{
                          background: `radial-gradient(circle, ${pal.secondary} 0%, transparent 72%)`,
                        }}
                      />
                      <SectorMotif
                        motif="shieldCrest"
                        color={pal.primary}
                        secondary={pal.secondary}
                      />
                      <CelestialCornerFiligree
                        position="tr"
                        primary={pal.secondary}
                        secondary={pal.primary}
                        sizeClass="w-8 h-8 sm:w-11 sm:h-11"
                      />
                      <CelestialCornerFiligree
                        position="br"
                        primary={pal.primary}
                        secondary={pal.secondary}
                        sizeClass="w-8 h-8 sm:w-11 sm:h-11"
                      />

                      {/* Top row: sculpted 3D shield-and-rulebook emblem + label */}
                      <div className="relative z-10 w-full flex items-center justify-between gap-3 sm:gap-4 mb-3.5 sm:mb-5">
                        <div className="scale-[0.82] origin-left sm:scale-100 shrink-0">
                          <SectorEmblem3D
                            kind="shield"
                            primary={pal.primary}
                            secondary={pal.secondary}
                            highlight={pal.highlight}
                            size={56}
                          />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <StarSpark
                            className="w-2.5 h-2.5 opacity-70 group-hover:opacity-100 transition-opacity duration-300"
                            color={pal.secondary}
                          />
                          <span
                            className="text-[10.5px] sm:text-xs font-semibold tracking-[0.16em] sm:tracking-[0.2em] uppercase"
                            style={{ color: pal.numberColor }}
                          >
                            Main Rules
                          </span>
                        </div>
                      </div>

                      <p className="relative z-10 text-[10.5px] sm:text-xs font-medium tracking-[0.15em] sm:tracking-[0.18em] text-[#FFE08A] mb-1 sm:mb-1.5">
                        Official Rulebook &middot; Dream Diary
                      </p>

                      <h3
                        className="relative z-10 font-display font-extrabold text-[1.35rem] sm:text-3xl md:text-[2.1rem] text-[#F5FAFF] tracking-wide leading-tight text-balance"
                        style={{
                          textShadow: `0 0 22px ${pal.glowRgba}, 0 2px 10px rgba(1, 5, 20, 0.85)`,
                        }}
                      >
                        Community Rules
                      </h3>

                      <p className="relative z-10 font-serif-poetic italic text-[1rem] sm:text-[1.25rem] text-[#C8EBFF] mt-2 sm:mt-2.5 leading-relaxed">
                        &ldquo;A gentle guide crafted so every dreamer feels safe, respected, and inspired.&rdquo;
                      </p>

                      <p
                        lang="bn"
                        className="relative z-10 font-bn text-[13.5px] sm:text-[16px] text-[#DCEFFF] leading-[1.78] sm:leading-[1.85] mt-2.5 sm:mt-3.5 max-w-lg"
                      >
                        {EXACT_COPY.mainRulesBengaliPrompt}
                      </p>

                      <div
                        className="relative z-10 w-full mt-5 pt-4 sm:mt-7 sm:pt-5 flex flex-wrap items-center gap-2.5 sm:gap-5"
                        style={{
                          borderTop: '1px solid transparent',
                          borderImage: `linear-gradient(90deg, ${pal.primary}44, ${pal.secondary}55, transparent) 1`,
                        }}
                      >
                        <span
                          className="sector-cta-btn inline-flex items-center justify-center gap-2 sm:gap-2.5 w-full sm:w-auto px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-xl text-[11px] sm:text-[13px] font-bold tracking-[0.11em] sm:tracking-[0.13em] text-[#F5FAFF] whitespace-nowrap shrink-0"
                          style={{
                            background: pal.buttonBg,
                            border: `1px solid ${pal.borderRgba}`,
                            boxShadow: pal.buttonShadow,
                          }}
                        >
                          <span>VIEW RULES</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </span>
                        <span className="text-[11px] sm:text-xs text-[#8EB8E5] w-full sm:w-auto text-center sm:text-left whitespace-normal sm:whitespace-nowrap">
                          Opens official Facebook post
                        </span>
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </a>
            </motion.div>
          );
        })()}

        {/* 9 Interactive 3D Sector Cards */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none hidden xl:block absolute -left-24 top-20 w-[84px] h-[200px] opacity-65 z-10"
          >
            <FloatingPetalsTrail className="w-full h-full" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none hidden xl:block absolute -right-24 bottom-24 w-[84px] h-[200px] opacity-65 z-10 -scale-x-100"
          >
            <FloatingPetalsTrail className="w-full h-full" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute top-1/3 -left-10 z-20 animate-float-c opacity-70"
          >
            <ButterflySvg size={32} variant="cyan" flapDuration="0.92s" className="-rotate-12" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute bottom-1/3 -right-10 z-20 animate-float-b opacity-70"
          >
            <ButterflySvg size={32} variant="violet" flapDuration="0.88s" className="rotate-12" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7">
          {SECTORS.map((sector, idx) => {
            const pal = SECTOR_PALETTES[sector.key] ?? SECTOR_PALETTES.writing;
            return (
              <motion.div
                key={sector.key}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.62,
                  delay: (idx % 3) * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex min-w-0"
              >
                <TiltCard
                  maxTilt={6.5}
                  glowColor={pal.glowRgba}
                  borderColor={pal.borderRgba}
                  conicGradient={pal.conic}
                  className="group dream-glass flex-1 min-w-0 rounded-2xl overflow-hidden flex flex-col justify-between p-5 sm:p-8"
                >
                  {/* Dual-tone corner radial ambient luminescence (kept rich on edges, dark behind text) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full opacity-28 group-hover:opacity-52 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(circle, ${pal.primary} 0%, transparent 72%)`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-20 w-52 h-52 rounded-full opacity-20 group-hover:opacity-40 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(circle, ${pal.secondary} 0%, transparent 72%)`,
                    }}
                  />
                  <SectorMotif
                    motif={sector.motif}
                    color={pal.primary}
                    secondary={pal.secondary}
                  />

                  {/* Top row: sculpted glossy 3D metallic-crystal emblem & clean unboxed index */}
                  <div className="relative z-10 flex items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-7">
                    <div className="scale-[0.82] origin-left sm:scale-100 shrink-0">
                      <SectorEmblem3D
                        kind={sector.icon}
                        primary={pal.primary}
                        secondary={pal.secondary}
                        highlight={pal.highlight}
                        size={56}
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <StarSpark
                        className="w-2.5 h-2.5 opacity-75 group-hover:opacity-100 transition-opacity duration-300 animate-star-twinkle-slow"
                        color={pal.secondary}
                        glowColor={pal.glowRgba}
                      />
                      <span
                        className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] sm:tracking-[0.22em] tabular-nums"
                        style={{ color: pal.numberColor }}
                      >
                        {sector.number}
                      </span>
                    </div>
                  </div>

                  {/* Middle: Exact Unicode title + concise subtitle */}
                  <div className="relative z-10 mb-5 sm:mb-7 min-w-0">
                    <h3
                      aria-label={sector.accessibleName}
                      className="text-[1.08rem] sm:text-[1.4rem] text-[#F5FAFF] leading-snug tracking-wide break-words"
                      style={{
                        textShadow: `0 0 20px ${pal.glowRgba}, 0 2px 10px rgba(1, 5, 20, 0.85)`,
                      }}
                    >
                      {sector.exactTitle}
                    </h3>
                    <p className="text-[13px] sm:text-sm text-[#CBE2FA] mt-1.5 sm:mt-2 leading-relaxed">
                      {sector.subtitle}
                    </p>
                  </div>

                  {/* Dual-tone hairline & VIEW RULES button */}
                  <div
                    className="relative z-10 pt-4 sm:pt-5 flex items-center justify-between gap-4"
                    style={{
                      borderTop: `1px solid transparent`,
                      borderImage: `linear-gradient(90deg, ${pal.primary}44, ${pal.secondary}55, transparent) 1`,
                    }}
                  >
                    <a
                      href={sector.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={onInteractiveHover}
                      aria-label={`View rules for ${sector.accessibleName}`}
                      className="sector-cta-btn inline-flex items-center justify-center gap-2 w-full px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-[11px] sm:text-xs font-bold tracking-[0.11em] sm:tracking-[0.13em] text-[#F5FAFF] whitespace-nowrap shrink-0"
                      style={{
                        background: pal.buttonBg,
                        border: `1px solid ${pal.borderRgba}`,
                        boxShadow: pal.buttonShadow,
                      }}
                    >
                      <span>VIEW RULES</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
          </div>
        </div>

        {/* Separate Dedicated Glowing EXTRA Card (Royal Violet, 24k Gold & Cyan) */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-w-[820px] mx-auto mt-8 sm:mt-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 left-2 scale-[0.58] origin-top-left sm:scale-100 sm:-top-7 sm:-left-7 z-20 animate-float-a"
          >
            <ButterflySvg size={38} variant="aurora" flapDuration="0.82s" className="-rotate-12" />
          </div>

          {/* Cute peeking/waving Teddy & pastel rose cluster decorating EXTRA bonus card */}
          <AnimatedTeddyBear
            pose="peek"
            fur="caramel"
            ribbonColor="#FFD466"
            delay="0.5s"
            className="pointer-events-none absolute -top-8 right-2 w-[58px] h-[60px] md:-top-8 md:-right-9 md:w-[98px] md:h-[102px] z-30"
          />
          <FloralCornerCluster
            corner="bl"
            tone="royal-pastel"
            delay="1.0s"
            className="pointer-events-none absolute -bottom-4 left-1 sm:-bottom-6 sm:-left-7 w-[58px] h-[58px] sm:w-[98px] sm:h-[98px] z-20"
          />

          <TiltCard
            maxTilt={4.5}
            glowColor="rgba(255, 212, 102, 0.28)"
            borderColor="rgba(255, 212, 102, 0.52)"
            conicGradient={EXTRA_CONIC}
            className="group dream-glass rounded-2xl sm:rounded-3xl overflow-hidden"
          >
            {/* Soft masked butterfly shimmer backdrop with royal violet, gold & cyan tint */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <ResilientImage
                src={DREAM_ASSETS.magicButterflies}
                alt=""
                ariaHidden
                className="w-full h-full object-cover object-center opacity-[0.22] saturate-150"
              />
              <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(2,8,28,0.92)_0%,rgba(28,16,74,0.8)_52%,rgba(4,16,46,0.92)_100%)]" />
              <div className="absolute -top-20 right-12 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(255,212,102,0.18)_0%,transparent_72%)]" />
              <div className="absolute -bottom-24 left-10 w-60 h-60 rounded-full bg-[radial-gradient(circle,rgba(72,229,255,0.14)_0%,transparent_72%)]" />
              <CelestialCornerFiligree
                position="tl"
                primary="#FFD466"
                secondary="#48E5FF"
                sizeClass="w-7 h-7 sm:w-10 sm:h-10"
              />
              <CelestialCornerFiligree
                position="br"
                primary="#9D6BFF"
                secondary="#FFD466"
                sizeClass="w-7 h-7 sm:w-10 sm:h-10"
              />
            </div>

            <div className="relative z-10 p-5 sm:p-10 md:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 sm:gap-7">
              <div className="flex items-start sm:items-center gap-3.5 sm:gap-5 min-w-0">
                <div className="scale-[0.8] origin-top-left sm:scale-100 shrink-0 -mr-2 sm:mr-0">
                  <SectorEmblem3D
                    kind="compass"
                    primary="#FFD466"
                    secondary="#7A52FF"
                    highlight="#FFF6DA"
                    size={60}
                  />
                </div>
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs font-medium tracking-[0.14em] sm:tracking-[0.2em] text-[#FFE08A] mb-1">
                    <StarSpark className="w-2.5 h-2.5 shrink-0" color="#FFD466" />
                    <span>Bonus Guide &middot; Special Notes</span>
                  </p>
                  <h3
                    className="font-display font-extrabold text-[1.35rem] sm:text-3xl tracking-[0.1em] sm:tracking-[0.12em] text-[#F5FAFF]"
                    style={{
                      textShadow:
                        '0 0 22px rgba(157, 107, 255, 0.58), 0 0 36px rgba(255, 212, 102, 0.25)',
                    }}
                  >
                    EXTRA
                  </h3>
                  <p className="font-serif-poetic italic text-[1rem] sm:text-xl text-[#DFEEFF] mt-1 leading-snug">
                    Additional community highlights and special dream notes.
                  </p>
                </div>
              </div>

              <a
                href={EXTERNAL_LINKS.extraRules}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={onInteractiveHover}
                aria-label="View EXTRA rules post on Facebook"
                className="dream-btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 sm:gap-2.5 px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-full text-[11px] sm:text-sm font-bold tracking-[0.11em] sm:tracking-[0.12em] text-[#F5FAFF] whitespace-nowrap shrink-0"
                style={{
                  background:
                    'linear-gradient(122deg, #6838e8 0%, #3a64f8 46%, #00a8ff 78%, #58e6ff 100%)',
                  borderColor: 'rgba(255, 228, 152, 0.72)',
                  boxShadow:
                    'inset 0 1.5px 0 rgba(255,250,232,0.74), inset 0 -3px 7px rgba(24,10,74,0.52), 0 3px 0 rgba(26,14,88,0.92), 0 16px 36px -8px rgba(122, 82, 255, 0.7), 0 0 28px -4px rgba(255, 212, 102, 0.42)',
                }}
              >
                <span>VIEW EXTRA</span>
                <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </a>
            </div>
          </TiltCard>
        </motion.div>
      </div>
    </section>
  );
}
