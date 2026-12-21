import { useId } from 'react';
import { useViewportActive } from '../hooks/useViewportActive';

interface ConstellationStar {
  id: string;
  x: number;
  y: number;
  tier: 'major' | 'junction' | 'secondary';
  tone?: 'cyan' | 'silver' | 'gold' | 'violet';
  twinkleDelay?: string;
  twinkleDuration?: string;
}

interface ConstellationSegment {
  from: string;
  to: string;
  subtle?: boolean;
}

interface FieldMicroStar {
  x: number;
  y: number;
  r: number;
  tone: 'silver' | 'cyan' | 'gold' | 'violet';
  opacity: number;
  twinkleDelay?: string;
}

interface ConstellationDef {
  key: string;
  label: string;
  viewBox: string;
  positionClass: string;
  swayClass: string;
  flowDuration: string;
  flowDelay: string;
  primaryPath: string;
  stars: ConstellationStar[];
  segments: ConstellationSegment[];
  microStars: FieldMicroStar[];
  nebulaMist?: { cx: number; cy: number; rx: number; ry: number };
}

const CONSTELLATIONS: ConstellationDef[] = [
  {
    key: 'ursa-major',
    label: 'Ursa Major (Big Dipper)',
    viewBox: '0 0 260 150',
    positionClass:
      'top-[62px] sm:top-[8.5%] left-[1.5%] sm:left-[2%] lg:left-[2.5%] w-[124px] sm:w-[178px] md:w-[220px] lg:w-[265px] xl:w-[320px] opacity-85 sm:opacity-95',
    swayClass: 'animate-celestial-sway-a',
    flowDuration: '16s',
    flowDelay: '0.5s',
    primaryPath: 'M24 34 L68 42 L108 56 L146 70 L222 52 L214 108 L156 114 L146 70',
    stars: [
      { id: 'alkaid', x: 24, y: 34, tier: 'major', tone: 'cyan', twinkleDelay: '0.3s', twinkleDuration: '4.6s' },
      { id: 'mizar', x: 68, y: 42, tier: 'junction', tone: 'silver', twinkleDelay: '1.2s', twinkleDuration: '5.1s' },
      { id: 'alcor', x: 75, y: 34, tier: 'secondary', tone: 'silver', twinkleDelay: '2.1s', twinkleDuration: '4.2s' },
      { id: 'alioth', x: 108, y: 56, tier: 'major', tone: 'silver', twinkleDelay: '0.8s', twinkleDuration: '4.4s' },
      { id: 'megrez', x: 146, y: 70, tier: 'junction', tone: 'cyan', twinkleDelay: '1.7s', twinkleDuration: '5.3s' },
      { id: 'phecda', x: 156, y: 114, tier: 'junction', tone: 'silver', twinkleDelay: '2.4s', twinkleDuration: '4.8s' },
      { id: 'merak', x: 214, y: 108, tier: 'junction', tone: 'cyan', twinkleDelay: '0.9s', twinkleDuration: '5.0s' },
      { id: 'dubhe', x: 222, y: 52, tier: 'major', tone: 'gold', twinkleDelay: '1.5s', twinkleDuration: '4.3s' },
    ],
    segments: [
      { from: 'alkaid', to: 'mizar' },
      { from: 'mizar', to: 'alioth' },
      { from: 'alioth', to: 'megrez' },
      { from: 'megrez', to: 'dubhe' },
      { from: 'dubhe', to: 'merak' },
      { from: 'merak', to: 'phecda' },
      { from: 'phecda', to: 'megrez' },
    ],
    microStars: [
      { x: 16, y: 76, r: 0.9, tone: 'silver', opacity: 0.62, twinkleDelay: '0.4s' },
      { x: 46, y: 18, r: 0.85, tone: 'cyan', opacity: 0.58 },
      { x: 96, y: 22, r: 1.0, tone: 'violet', opacity: 0.55, twinkleDelay: '2.2s' },
      { x: 126, y: 98, r: 0.8, tone: 'silver', opacity: 0.5 },
      { x: 186, y: 30, r: 0.9, tone: 'cyan', opacity: 0.6, twinkleDelay: '1.3s' },
      { x: 192, y: 80, r: 0.75, tone: 'silver', opacity: 0.45 },
      { x: 242, y: 84, r: 1.05, tone: 'gold', opacity: 0.62, twinkleDelay: '2.9s' },
      { x: 238, y: 128, r: 0.8, tone: 'silver', opacity: 0.5 },
    ],
  },
  {
    key: 'cassiopeia',
    label: 'Cassiopeia',
    viewBox: '0 0 220 130',
    positionClass:
      'top-[62px] sm:top-[9.5%] right-[1.5%] sm:right-[2%] lg:right-[3%] w-[112px] sm:w-[162px] md:w-[200px] lg:w-[240px] xl:w-[285px] opacity-85 sm:opacity-95',
    swayClass: 'animate-celestial-sway-b',
    flowDuration: '14s',
    flowDelay: '1.8s',
    primaryPath: 'M24 36 L64 92 L108 42 L152 86 L194 32',
    stars: [
      { id: 'caph', x: 24, y: 36, tier: 'junction', tone: 'silver', twinkleDelay: '0.5s', twinkleDuration: '4.7s' },
      { id: 'schedar', x: 64, y: 92, tier: 'major', tone: 'gold', twinkleDelay: '1.4s', twinkleDuration: '4.3s' },
      { id: 'gamma-cas', x: 108, y: 42, tier: 'major', tone: 'cyan', twinkleDelay: '0.2s', twinkleDuration: '4.5s' },
      { id: 'ruchbah', x: 152, y: 86, tier: 'junction', tone: 'silver', twinkleDelay: '2.0s', twinkleDuration: '5.2s' },
      { id: 'segin', x: 194, y: 32, tier: 'junction', tone: 'cyan', twinkleDelay: '1.1s', twinkleDuration: '4.9s' },
    ],
    segments: [
      { from: 'caph', to: 'schedar' },
      { from: 'schedar', to: 'gamma-cas' },
      { from: 'gamma-cas', to: 'ruchbah' },
      { from: 'ruchbah', to: 'segin' },
    ],
    microStars: [
      { x: 14, y: 74, r: 0.85, tone: 'cyan', opacity: 0.55 },
      { x: 46, y: 54, r: 0.75, tone: 'silver', opacity: 0.48, twinkleDelay: '1.6s' },
      { x: 86, y: 20, r: 0.95, tone: 'violet', opacity: 0.58 },
      { x: 112, y: 98, r: 0.85, tone: 'silver', opacity: 0.52, twinkleDelay: '2.5s' },
      { x: 142, y: 36, r: 0.75, tone: 'cyan', opacity: 0.46 },
      { x: 176, y: 104, r: 0.9, tone: 'gold', opacity: 0.55, twinkleDelay: '0.9s' },
      { x: 204, y: 66, r: 0.8, tone: 'silver', opacity: 0.5 },
    ],
  },
  {
    key: 'orion',
    label: 'Orion',
    viewBox: '0 0 230 290',
    positionClass:
      'top-[55%] sm:top-[44%] md:top-[43%] left-[1%] sm:left-[1.5%] lg:left-[2.5%] w-[98px] sm:w-[168px] md:w-[205px] lg:w-[248px] xl:w-[288px] opacity-82 sm:opacity-95',
    swayClass: 'animate-celestial-sway-b',
    flowDuration: '19s',
    flowDelay: '1.1s',
    primaryPath: 'M68 86 L96 166 L113 159 L130 152 L152 92 M96 166 L78 240 M130 152 L158 234',
    nebulaMist: { cx: 115, cy: 198, rx: 14, ry: 12 },
    stars: [
      { id: 'betelgeuse', x: 68, y: 86, tier: 'major', tone: 'gold', twinkleDelay: '0.4s', twinkleDuration: '4.4s' },
      { id: 'bellatrix', x: 152, y: 92, tier: 'major', tone: 'cyan', twinkleDelay: '1.6s', twinkleDuration: '4.7s' },
      { id: 'meissa', x: 114, y: 54, tier: 'secondary', tone: 'silver', twinkleDelay: '2.2s', twinkleDuration: '5.0s' },
      { id: 'alnitak', x: 96, y: 166, tier: 'junction', tone: 'cyan', twinkleDelay: '0.7s', twinkleDuration: '4.5s' },
      { id: 'alnilam', x: 113, y: 159, tier: 'major', tone: 'silver', twinkleDelay: '1.3s', twinkleDuration: '4.2s' },
      { id: 'mintaka', x: 130, y: 152, tier: 'junction', tone: 'cyan', twinkleDelay: '2.0s', twinkleDuration: '4.8s' },
      { id: 'saiph', x: 78, y: 240, tier: 'junction', tone: 'cyan', twinkleDelay: '1.1s', twinkleDuration: '5.1s' },
      { id: 'rigel', x: 158, y: 234, tier: 'major', tone: 'cyan', twinkleDelay: '0.2s', twinkleDuration: '4.1s' },
      // Sword stars (M42 Orion Nebula center)
      { id: 'sword-top', x: 114, y: 182, tier: 'secondary', tone: 'silver', twinkleDelay: '1.8s' },
      { id: 'sword-nebula', x: 115, y: 198, tier: 'secondary', tone: 'violet', twinkleDelay: '0.6s' },
      { id: 'sword-tip', x: 117, y: 214, tier: 'secondary', tone: 'cyan', twinkleDelay: '2.4s' },
      // Club & Bow/Shield outer stars
      { id: 'club-mid', x: 54, y: 44, tier: 'secondary', tone: 'silver' },
      { id: 'club-top', x: 44, y: 22, tier: 'secondary', tone: 'silver', twinkleDelay: '1.5s' },
      { id: 'club-tip', x: 64, y: 16, tier: 'secondary', tone: 'cyan' },
      { id: 'bow-1', x: 186, y: 76, tier: 'secondary', tone: 'silver' },
      { id: 'bow-2', x: 198, y: 98, tier: 'secondary', tone: 'cyan', twinkleDelay: '1.9s' },
      { id: 'bow-3', x: 196, y: 124, tier: 'secondary', tone: 'silver' },
      { id: 'bow-4', x: 182, y: 146, tier: 'secondary', tone: 'silver', twinkleDelay: '2.8s' },
    ],
    segments: [
      { from: 'meissa', to: 'betelgeuse' },
      { from: 'meissa', to: 'bellatrix' },
      { from: 'betelgeuse', to: 'bellatrix', subtle: true },
      { from: 'betelgeuse', to: 'alnitak' },
      { from: 'bellatrix', to: 'mintaka' },
      { from: 'alnitak', to: 'alnilam' },
      { from: 'alnilam', to: 'mintaka' },
      { from: 'alnitak', to: 'saiph' },
      { from: 'mintaka', to: 'rigel' },
      { from: 'saiph', to: 'rigel', subtle: true },
      { from: 'alnilam', to: 'sword-top', subtle: true },
      { from: 'sword-top', to: 'sword-nebula', subtle: true },
      { from: 'sword-nebula', to: 'sword-tip', subtle: true },
      { from: 'betelgeuse', to: 'club-mid', subtle: true },
      { from: 'club-mid', to: 'club-top', subtle: true },
      { from: 'club-top', to: 'club-tip', subtle: true },
      { from: 'bellatrix', to: 'bow-1', subtle: true },
      { from: 'bow-1', to: 'bow-2', subtle: true },
      { from: 'bow-2', to: 'bow-3', subtle: true },
      { from: 'bow-3', to: 'bow-4', subtle: true },
    ],
    microStars: [
      { x: 24, y: 108, r: 0.9, tone: 'silver', opacity: 0.56 },
      { x: 38, y: 176, r: 1.0, tone: 'cyan', opacity: 0.54, twinkleDelay: '1.4s' },
      { x: 46, y: 246, r: 0.85, tone: 'violet', opacity: 0.5 },
      { x: 106, y: 120, r: 0.8, tone: 'silver', opacity: 0.45 },
      { x: 186, y: 204, r: 0.95, tone: 'silver', opacity: 0.55, twinkleDelay: '2.1s' },
      { x: 206, y: 256, r: 0.85, tone: 'gold', opacity: 0.52 },
      { x: 144, y: 36, r: 0.8, tone: 'cyan', opacity: 0.5 },
    ],
  },
  {
    key: 'leo',
    label: 'Leo',
    viewBox: '0 0 260 175',
    positionClass:
      'top-[54%] sm:top-[36%] right-[1%] sm:right-[1.5%] lg:right-[2.5%] w-[110px] sm:w-[175px] md:w-[215px] lg:w-[265px] xl:w-[305px] opacity-82 sm:opacity-95',
    swayClass: 'animate-celestial-sway-a',
    flowDuration: '17s',
    flowDelay: '2.3s',
    primaryPath: 'M44 52 L66 30 L94 38 L98 66 L88 94 L84 130 L168 118 L226 108 L172 74 L98 66',
    stars: [
      // Sickle (mane / backward question mark)
      { id: 'alterf', x: 44, y: 52, tier: 'secondary', tone: 'silver', twinkleDelay: '1.8s' },
      { id: 'rasalas', x: 66, y: 30, tier: 'secondary', tone: 'gold', twinkleDelay: '0.7s' },
      { id: 'adhafera', x: 94, y: 38, tier: 'junction', tone: 'silver', twinkleDelay: '2.3s' },
      { id: 'algieba', x: 98, y: 66, tier: 'major', tone: 'gold', twinkleDelay: '1.0s', twinkleDuration: '4.5s' },
      { id: 'eta-leo', x: 88, y: 94, tier: 'secondary', tone: 'silver', twinkleDelay: '1.9s' },
      { id: 'regulus', x: 84, y: 130, tier: 'major', tone: 'cyan', twinkleDelay: '0.3s', twinkleDuration: '4.2s' },
      // Hindquarters & tail
      { id: 'zosma', x: 172, y: 74, tier: 'junction', tone: 'silver', twinkleDelay: '1.4s', twinkleDuration: '4.9s' },
      { id: 'chertan', x: 168, y: 118, tier: 'junction', tone: 'silver', twinkleDelay: '2.6s', twinkleDuration: '5.1s' },
      { id: 'denebola', x: 226, y: 108, tier: 'major', tone: 'cyan', twinkleDelay: '0.8s', twinkleDuration: '4.4s' },
    ],
    segments: [
      { from: 'alterf', to: 'rasalas' },
      { from: 'rasalas', to: 'adhafera' },
      { from: 'adhafera', to: 'algieba' },
      { from: 'algieba', to: 'eta-leo' },
      { from: 'eta-leo', to: 'regulus' },
      { from: 'algieba', to: 'zosma' },
      { from: 'zosma', to: 'denebola' },
      { from: 'denebola', to: 'chertan' },
      { from: 'chertan', to: 'regulus' },
      { from: 'zosma', to: 'chertan', subtle: true },
    ],
    microStars: [
      { x: 24, y: 96, r: 0.85, tone: 'silver', opacity: 0.54 },
      { x: 46, y: 142, r: 0.95, tone: 'violet', opacity: 0.52, twinkleDelay: '1.5s' },
      { x: 132, y: 34, r: 0.85, tone: 'cyan', opacity: 0.56 },
      { x: 132, y: 148, r: 0.8, tone: 'silver', opacity: 0.46 },
      { x: 204, y: 52, r: 0.9, tone: 'gold', opacity: 0.54, twinkleDelay: '2.7s' },
      { x: 242, y: 138, r: 0.85, tone: 'silver', opacity: 0.5 },
    ],
  },
  {
    key: 'scorpius',
    label: 'Scorpius',
    viewBox: '0 0 210 230',
    positionClass:
      'bottom-[2%] sm:bottom-[3%] right-[1.5%] sm:right-[2%] lg:right-[3%] w-[98px] sm:w-[164px] md:w-[196px] lg:w-[228px] xl:w-[260px] opacity-82 sm:opacity-95',
    swayClass: 'animate-celestial-sway-b',
    flowDuration: '18s',
    flowDelay: '0.9s',
    primaryPath:
      'M142 26 L156 48 L158 74 M156 48 L128 62 L114 72 L104 94 L94 122 L88 150 L94 178 L72 198 L48 194 L34 174 L40 150 L56 134 L64 141',
    stars: [
      // Claw fan
      { id: 'graffias', x: 142, y: 26, tier: 'junction', tone: 'cyan', twinkleDelay: '0.6s', twinkleDuration: '4.8s' },
      { id: 'dschubba', x: 156, y: 48, tier: 'junction', tone: 'silver', twinkleDelay: '1.3s', twinkleDuration: '4.6s' },
      { id: 'pi-sco', x: 158, y: 74, tier: 'secondary', tone: 'silver', twinkleDelay: '2.2s' },
      { id: 'sigma-sco', x: 128, y: 62, tier: 'secondary', tone: 'silver', twinkleDelay: '1.7s' },
      // Heart of the Scorpion
      { id: 'antares', x: 114, y: 72, tier: 'major', tone: 'gold', twinkleDelay: '0.2s', twinkleDuration: '4.1s' },
      // Descending spine & J-hook tail
      { id: 'tau-sco', x: 104, y: 94, tier: 'secondary', tone: 'silver', twinkleDelay: '1.1s' },
      { id: 'epsilon-sco', x: 94, y: 122, tier: 'junction', tone: 'gold', twinkleDelay: '1.9s', twinkleDuration: '5.0s' },
      { id: 'mu-sco', x: 88, y: 150, tier: 'secondary', tone: 'cyan', twinkleDelay: '0.8s' },
      { id: 'zeta-sco', x: 94, y: 178, tier: 'secondary', tone: 'silver', twinkleDelay: '2.5s' },
      { id: 'eta-sco', x: 72, y: 198, tier: 'secondary', tone: 'silver', twinkleDelay: '1.4s' },
      { id: 'sargas', x: 48, y: 194, tier: 'junction', tone: 'gold', twinkleDelay: '0.5s', twinkleDuration: '4.7s' },
      { id: 'iota-sco', x: 34, y: 174, tier: 'secondary', tone: 'silver', twinkleDelay: '2.1s' },
      { id: 'kappa-sco', x: 40, y: 150, tier: 'secondary', tone: 'cyan', twinkleDelay: '1.0s' },
      // Double stinger
      { id: 'shaula', x: 56, y: 134, tier: 'major', tone: 'cyan', twinkleDelay: '0.4s', twinkleDuration: '4.2s' },
      { id: 'lesath', x: 64, y: 141, tier: 'secondary', tone: 'silver', twinkleDelay: '1.6s' },
    ],
    segments: [
      { from: 'graffias', to: 'dschubba' },
      { from: 'dschubba', to: 'pi-sco' },
      { from: 'graffias', to: 'sigma-sco', subtle: true },
      { from: 'dschubba', to: 'sigma-sco' },
      { from: 'pi-sco', to: 'sigma-sco', subtle: true },
      { from: 'sigma-sco', to: 'antares' },
      { from: 'antares', to: 'tau-sco' },
      { from: 'tau-sco', to: 'epsilon-sco' },
      { from: 'epsilon-sco', to: 'mu-sco' },
      { from: 'mu-sco', to: 'zeta-sco' },
      { from: 'zeta-sco', to: 'eta-sco' },
      { from: 'eta-sco', to: 'sargas' },
      { from: 'sargas', to: 'iota-sco' },
      { from: 'iota-sco', to: 'kappa-sco' },
      { from: 'kappa-sco', to: 'shaula' },
      { from: 'shaula', to: 'lesath' },
    ],
    microStars: [
      { x: 24, y: 118, r: 0.85, tone: 'silver', opacity: 0.5 },
      { x: 56, y: 54, r: 0.9, tone: 'violet', opacity: 0.52, twinkleDelay: '1.5s' },
      { x: 184, y: 38, r: 0.85, tone: 'cyan', opacity: 0.56 },
      { x: 174, y: 122, r: 0.95, tone: 'silver', opacity: 0.54, twinkleDelay: '2.3s' },
      { x: 144, y: 182, r: 0.85, tone: 'gold', opacity: 0.5 },
      { x: 118, y: 212, r: 0.8, tone: 'cyan', opacity: 0.48 },
    ],
  },
];

interface SkyBackgroundStar {
  x: number;
  y: number;
  r: number;
  tone: 'silver' | 'cyan' | 'gold' | 'violet';
  opacity: number;
  diamond?: boolean;
  delay?: string;
}

// Wide multi-magnitude distant celestial stars distributed across the night sky
const SKY_FIELD_STARS: SkyBackgroundStar[] = [
  { x: 58, y: 88, r: 1.4, tone: 'cyan', opacity: 0.72, delay: '0.4s' },
  { x: 168, y: 54, r: 1.1, tone: 'silver', opacity: 0.58 },
  { x: 288, y: 98, r: 1.8, tone: 'gold', opacity: 0.65, diamond: true, delay: '1.2s' },
  { x: 392, y: 44, r: 1.0, tone: 'violet', opacity: 0.52 },
  { x: 510, y: 66, r: 1.25, tone: 'silver', opacity: 0.46, delay: '2.1s' },
  { x: 928, y: 58, r: 1.2, tone: 'cyan', opacity: 0.48, delay: '0.9s' },
  { x: 1054, y: 82, r: 1.75, tone: 'silver', opacity: 0.64, diamond: true, delay: '1.8s' },
  { x: 1170, y: 46, r: 1.05, tone: 'gold', opacity: 0.56 },
  { x: 1365, y: 145, r: 1.25, tone: 'cyan', opacity: 0.64, delay: '2.6s' },
  { x: 42, y: 315, r: 1.5, tone: 'violet', opacity: 0.62, diamond: true, delay: '0.7s' },
  { x: 220, y: 292, r: 1.1, tone: 'silver', opacity: 0.54 },
  { x: 318, y: 234, r: 1.3, tone: 'cyan', opacity: 0.5, delay: '1.5s' },
  { x: 1112, y: 248, r: 1.35, tone: 'gold', opacity: 0.52, delay: '0.6s' },
  { x: 1244, y: 294, r: 1.1, tone: 'silver', opacity: 0.58 },
  { x: 1392, y: 318, r: 1.6, tone: 'cyan', opacity: 0.65, diamond: true, delay: '2.0s' },
  { x: 64, y: 648, r: 1.25, tone: 'silver', opacity: 0.62 },
  { x: 178, y: 742, r: 1.7, tone: 'cyan', opacity: 0.68, diamond: true, delay: '1.3s' },
  { x: 92, y: 834, r: 1.35, tone: 'gold', opacity: 0.62, delay: '2.4s' },
  { x: 284, y: 804, r: 1.15, tone: 'violet', opacity: 0.55 },
  { x: 342, y: 696, r: 1.05, tone: 'silver', opacity: 0.45, delay: '0.8s' },
  { x: 1094, y: 678, r: 1.1, tone: 'cyan', opacity: 0.46 },
  { x: 1168, y: 814, r: 1.3, tone: 'silver', opacity: 0.56, delay: '1.7s' },
  { x: 1384, y: 618, r: 1.55, tone: 'violet', opacity: 0.64, diamond: true, delay: '0.5s' },
  { x: 460, y: 842, r: 1.0, tone: 'silver', opacity: 0.42 },
  { x: 976, y: 852, r: 1.1, tone: 'cyan', opacity: 0.44, delay: '2.9s' },
];

const STAR_TONE_COLORS: Record<
  'cyan' | 'silver' | 'gold' | 'violet',
  { core: string; mid: string; glow: string }
> = {
  cyan: { core: '#F8FDFF', mid: '#9CEEFF', glow: '#48E5FF' },
  silver: { core: '#FFFFFF', mid: '#DCEEFF', glow: '#7EBFFF' },
  gold: { core: '#FFFDF4', mid: '#FFE7A8', glow: '#F7BD63' },
  violet: { core: '#FCF7FF', mid: '#DEC8FF', glow: '#A77BFF' },
};

function StarHaloDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      <radialGradient id={`${prefix}-halo-cyan`}>
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="28%" stopColor="#9CEEFF" stopOpacity="0.62" />
        <stop offset="62%" stopColor="#48E5FF" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#48E5FF" stopOpacity="0" />
      </radialGradient>

      <radialGradient id={`${prefix}-halo-silver`}>
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="30%" stopColor="#DCEEFF" stopOpacity="0.58" />
        <stop offset="65%" stopColor="#7EBFFF" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#7EBFFF" stopOpacity="0" />
      </radialGradient>

      <radialGradient id={`${prefix}-halo-gold`}>
        <stop offset="0%" stopColor="#FFFDF4" stopOpacity="0.96" />
        <stop offset="28%" stopColor="#FFE6A3" stopOpacity="0.6" />
        <stop offset="64%" stopColor="#F5B856" stopOpacity="0.19" />
        <stop offset="100%" stopColor="#F5B856" stopOpacity="0" />
      </radialGradient>

      <radialGradient id={`${prefix}-halo-violet`}>
        <stop offset="0%" stopColor="#FCF7FF" stopOpacity="0.92" />
        <stop offset="30%" stopColor="#DEC8FF" stopOpacity="0.54" />
        <stop offset="65%" stopColor="#A77BFF" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#A77BFF" stopOpacity="0" />
      </radialGradient>

      <radialGradient id={`${prefix}-orion-nebula`}>
        <stop offset="0%" stopColor="#D7B8FF" stopOpacity="0.34" />
        <stop offset="52%" stopColor="#6CDFFF" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#6CDFFF" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function ConstellationCluster({
  def,
  uid,
}: {
  def: ConstellationDef;
  uid: string;
}) {
  const localPrefix = `${uid}-${def.key}`;
  const starMap = new Map(def.stars.map((s) => [s.id, s]));

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute select-none ${def.positionClass} ${def.swayClass}`}
    >
      <svg
        viewBox={def.viewBox}
        fill="none"
        className="w-full h-auto overflow-visible"
      >
        <StarHaloDefs prefix={localPrefix} />

        {/* Soft Orion Nebula cloud along Orion's Sword */}
        {def.nebulaMist ? (
          <ellipse
            cx={def.nebulaMist.cx}
            cy={def.nebulaMist.cy}
            rx={def.nebulaMist.rx}
            ry={def.nebulaMist.ry}
            fill={`url(#${localPrefix}-orion-nebula)`}
          />
        ) : null}

        {/* Subtle surrounding micro-stars in this sky patch */}
        {def.microStars.map((ms, idx) => {
          const palette = STAR_TONE_COLORS[ms.tone];
          return (
            <circle
              key={idx}
              cx={ms.x}
              cy={ms.y}
              r={ms.r}
              fill={palette.mid}
              fillOpacity={ms.opacity}
              className={ms.twinkleDelay ? 'animate-constellation-twinkle-soft' : undefined}
              style={
                ms.twinkleDelay ? { animationDelay: ms.twinkleDelay } : undefined
              }
            />
          );
        })}

        {/* Soft luminous icy-cyan halo under constellation lines */}
        <g strokeLinecap="round" strokeLinejoin="round">
          {def.segments.map((seg, idx) => {
            const a = starMap.get(seg.from);
            const b = starMap.get(seg.to);
            if (!a || !b) return null;
            return (
              <line
                key={`halo-${idx}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#48E5FF"
                strokeWidth={seg.subtle ? 2.4 : 3.4}
                strokeOpacity={seg.subtle ? 0.08 : 0.14}
              />
            );
          })}
        </g>

        {/* Crisp primary icy-blue & silver connecting filaments */}
        <g strokeLinecap="round" strokeLinejoin="round">
          {def.segments.map((seg, idx) => {
            const a = starMap.get(seg.from);
            const b = starMap.get(seg.to);
            if (!a || !b) return null;
            return (
              <line
                key={`line-${idx}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={seg.subtle ? '#AEDDFB' : '#96E8FF'}
                strokeWidth={seg.subtle ? 0.85 : 1.15}
                strokeOpacity={seg.subtle ? 0.3 : 0.54}
              />
            );
          })}
        </g>

        {/* Whisper-soft travelling starlight pulse gliding along the constellation backbone */}
        <path
          d={def.primaryPath}
          stroke="#E4F5FF"
          strokeWidth={1.35}
          strokeOpacity={0.56}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="24 220"
          className="animate-constellation-flow"
          style={{
            animationDuration: def.flowDuration,
            animationDelay: def.flowDelay,
          }}
        />

        {/* Constellation stars with multi-tier halos, cores & diamond diffraction flares */}
        {def.stars.map((star) => {
          const tone = star.tone ?? 'cyan';
          const palette = STAR_TONE_COLORS[tone];
          const haloRadius =
            star.tier === 'major' ? 12.5 : star.tier === 'junction' ? 8.2 : 5.2;
          const coreRadius =
            star.tier === 'major' ? 2.25 : star.tier === 'junction' ? 1.65 : 1.15;
          const flareSpan = star.tier === 'major' ? 8.8 : 0;

          return (
            <g key={star.id} transform={`translate(${star.x}, ${star.y})`}>
              <g
                className={
                  star.tier === 'major'
                    ? 'animate-constellation-twinkle-major'
                    : 'animate-constellation-twinkle-soft'
                }
                style={{
                  animationDelay: star.twinkleDelay ?? '0s',
                  animationDuration: star.twinkleDuration ?? '5.2s',
                }}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={haloRadius}
                  fill={`url(#${localPrefix}-halo-${tone})`}
                  fillOpacity={star.tier === 'major' ? 0.94 : star.tier === 'junction' ? 0.74 : 0.52}
                />

                {flareSpan > 0 ? (
                  <path
                    d={`M 0 ${-flareSpan} L 1.05 -1.05 L ${flareSpan} 0 L 1.05 1.05 L 0 ${flareSpan} L -1.05 1.05 L ${-flareSpan} 0 L -1.05 -1.05 Z`}
                    fill={palette.mid}
                    fillOpacity={0.88}
                  />
                ) : null}

                <circle
                  cx={0}
                  cy={0}
                  r={coreRadius * 1.38}
                  fill={palette.mid}
                  fillOpacity={0.78}
                />
                <circle cx={0} cy={0} r={coreRadius} fill={palette.core} />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function HeroConstellations() {
  const uid = useId().replace(/:/g, '');
  const skyPrefix = `${uid}-sky`;
  const { ref, active } = useViewportActive<HTMLDivElement>('220px 0px');

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[2] overflow-hidden select-none ${
        active ? '' : 'offscreen-paused'
      }`}
    >
      {/* Wide background field starlight & occasional distant silent shooting stars */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="absolute inset-0 w-full h-full"
      >
        <StarHaloDefs prefix={skyPrefix} />
        <defs>
          <linearGradient
            id={`${skyPrefix}-meteor-grad`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="96"
            y2="0"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="65%" stopColor="#9CEEFF" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.98" />
          </linearGradient>
        </defs>

        {/* Distant multi-magnitude celestial field stars */}
        {SKY_FIELD_STARS.map((star, idx) => {
          const palette = STAR_TONE_COLORS[star.tone];
          return (
            <g key={idx} transform={`translate(${star.x}, ${star.y})`}>
              <g
                className={star.delay ? 'animate-constellation-twinkle-soft' : undefined}
                style={star.delay ? { animationDelay: star.delay } : undefined}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={star.r * 3.8}
                  fill={`url(#${skyPrefix}-halo-${star.tone})`}
                  fillOpacity={star.opacity * 0.62}
                />
                {star.diamond ? (
                  <path
                    d={`M 0 ${-star.r * 3.4} L 0.55 -0.55 L ${star.r * 3.4} 0 L 0.55 0.55 L 0 ${star.r * 3.4} L -0.55 0.55 L ${-star.r * 3.4} 0 L -0.55 -0.55 Z`}
                    fill={palette.mid}
                    fillOpacity={star.opacity * 0.9}
                  />
                ) : null}
                <circle
                  cx={0}
                  cy={0}
                  r={star.r}
                  fill={palette.core}
                  fillOpacity={star.opacity}
                />
              </g>
            </g>
          );
        })}

        {/* Occasional distant high-altitude shooting stars */}
        <g transform="translate(240, 125) rotate(22)">
          <g className="animate-hero-meteor-a">
            <line
              x1={0}
              y1={0}
              x2={96}
              y2={0}
              stroke={`url(#${skyPrefix}-meteor-grad)`}
              strokeWidth={1.45}
              strokeLinecap="round"
            />
            <circle cx={96} cy={0} r={1.8} fill="#FFFFFF" />
          </g>
        </g>
        <g transform="translate(1060, 140) rotate(156)">
          <g className="animate-hero-meteor-b">
            <line
              x1={0}
              y1={0}
              x2={86}
              y2={0}
              stroke={`url(#${skyPrefix}-meteor-grad)`}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
            <circle cx={86} cy={0} r={1.55} fill="#E6F8FF" />
          </g>
        </g>
      </svg>

      {/* The 5 Iconic Recognizable Night-Sky Constellations */}
      {CONSTELLATIONS.map((def) => (
        <ConstellationCluster key={def.key} def={def} uid={uid} />
      ))}
    </div>
  );
}
