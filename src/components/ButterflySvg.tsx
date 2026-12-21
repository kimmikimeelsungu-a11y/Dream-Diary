import { useId } from 'react';
import type { CSSProperties } from 'react';
import { useViewportActive } from '../hooks/useViewportActive';

interface ButterflySvgProps {
  size?: number;
  variant?: 'cyan' | 'violet' | 'aurora' | 'gold';
  flapDuration?: string;
  className?: string;
}

const PALETTES = {
  cyan: {
    core: '#F4FDFF',
    inner: '#6CF4FF',
    mid: '#0888F2',
    outer: '#092B88',
    edge: '#030922',
    vein: '#020718',
    pearl: '#EAFCFF',
    ocelli: '#9D6BFF',
    glow: 'rgba(72, 229, 255, 0.45)',
  },
  violet: {
    core: '#F8F2FF',
    inner: '#C096FF',
    mid: '#6E42F5',
    outer: '#1E1478',
    edge: '#070424',
    vein: '#04021A',
    pearl: '#EFE8FF',
    ocelli: '#48E5FF',
    glow: 'rgba(148, 108, 255, 0.46)',
  },
  aurora: {
    core: '#F4FFFE',
    inner: '#58F6EA',
    mid: '#2E7BFF',
    outer: '#5828C4',
    edge: '#070524',
    vein: '#03051A',
    pearl: '#E6F9FF',
    ocelli: '#C494FF',
    glow: 'rgba(92, 226, 255, 0.44)',
  },
  gold: {
    core: '#FFFDF5',
    inner: '#74DEFF',
    mid: '#386BFF',
    outer: '#141D6C',
    edge: '#040920',
    vein: '#020618',
    pearl: '#FFEBA8',
    ocelli: '#FFD466',
    glow: 'rgba(116, 218, 255, 0.38)',
  },
} as const;

export function ButterflySvg({
  size = 44,
  variant = 'cyan',
  flapDuration = '0.92s',
  className = '',
}: ButterflySvgProps) {
  const uid = useId();
  const { ref: viewportRef, active: inViewport } = useViewportActive<SVGSVGElement>();
  const p = PALETTES[variant];
  const wingStyle = { '--flap-duration': flapDuration } as CSSProperties;

  return (
    <svg
      ref={viewportRef}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`select-none pointer-events-none [perspective:360px] opacity-95 ${className}${
        inViewport ? '' : ' offscreen-paused'
      }`}
    >
      <defs>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="52%" r="50%">
          <stop offset="0%" stopColor={p.inner} stopOpacity="0.46" />
          <stop offset="52%" stopColor={p.mid} stopOpacity="0.2" />
          <stop offset="100%" stopColor={p.mid} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-depth`} cx="50%" cy="54%" r="48%">
          <stop offset="0%" stopColor="#010412" stopOpacity="0.58" />
          <stop offset="68%" stopColor="#010412" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#010412" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-fore-l`} cx="94%" cy="64%" r="96%">
          <stop offset="0%" stopColor={p.core} stopOpacity="0.96" />
          <stop offset="22%" stopColor={p.inner} stopOpacity="0.92" />
          <stop offset="56%" stopColor={p.mid} stopOpacity="0.86" />
          <stop offset="82%" stopColor={p.outer} stopOpacity="0.92" />
          <stop offset="100%" stopColor={p.edge} stopOpacity="0.98" />
        </radialGradient>
        <radialGradient id={`${uid}-hind-l`} cx="90%" cy="20%" r="92%">
          <stop offset="0%" stopColor={p.core} stopOpacity="0.92" />
          <stop offset="28%" stopColor={p.inner} stopOpacity="0.86" />
          <stop offset="62%" stopColor={p.mid} stopOpacity="0.8" />
          <stop offset="86%" stopColor={p.outer} stopOpacity="0.92" />
          <stop offset="100%" stopColor={p.edge} stopOpacity="0.98" />
        </radialGradient>
        <linearGradient id={`${uid}-sheen`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
          <stop offset="38%" stopColor="#D6F6FF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-body`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#040B22" />
          <stop offset="46%" stopColor="#6E9ED8" />
          <stop offset="62%" stopColor="#CBEFFF" />
          <stop offset="100%" stopColor="#03081C" />
        </linearGradient>

        {/* Reusable sculpted Morpho-swallowtail half-wing */}
        <g id={`${uid}-half-wing`}>
          {/* Forewing with subtly scalloped margin & tapered apex */}
          <path
            d="M58 55 C52 36, 30 14, 10 17 C3 19, 3 27, 8 34 C7 39, 12 45, 16 48 C18 53, 25 58, 36 60 C46 61, 54 59, 58 55 Z"
            fill={`url(#${uid}-fore-l)`}
            stroke={p.edge}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Hindwing with scalloped margin & elongated swallowtail */}
          <path
            d="M57 58 C44 59, 26 61, 20 71 C17 77, 22 83, 27 83 C26 89, 31 92, 35 90 C35 98, 34 105, 37.5 107.5 C40.5 108.5, 42 99, 44 92 C49 91, 53 84, 55 76 C57 69, 58 63, 57 58 Z"
            fill={`url(#${uid}-hind-l)`}
            stroke={p.edge}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Subtle iridescent specular wash */}
          <path
            d="M56 54 C48 38, 30 20, 12 20 C16 30, 27 41, 42 49 C49 52, 53 54, 56 54 Z"
            fill={`url(#${uid}-sheen)`}
          />
          {/* Delicate backlit outer rim thread */}
          <path
            d="M11 17.5 C3.8 19.5, 4 27, 8.5 34 C7.8 39, 12.4 45, 16.5 48"
            stroke={p.pearl}
            strokeOpacity="0.65"
            strokeWidth="0.65"
            strokeLinecap="round"
          />
          {/* Branching anatomical dark chitin veins + discal cross-veins */}
          <path
            d="M57 55 C45 42, 30 28, 10 19 M56 55 C44 46, 29 36, 10 29 M55 56 C43 51, 29 46, 15 43 M54 57 C44 56, 33 55, 25 53 M37 36 C34 41, 33 46, 35 50 M56 60 C45 65, 34 71, 22 76 M56 61 C47 70, 39 79, 31 89 M56 62 C49 74, 43 87, 38.5 104 M56 63 C52 72, 49 82, 46 90 M42 68 C40 73, 42 78, 46 80"
            stroke={p.vein}
            strokeOpacity="0.88"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          {/* Fine dark-ringed hindwing ocelli */}
          <circle cx="30" cy="76" r="2.2" fill={p.vein} fillOpacity="0.72" />
          <circle cx="30" cy="76" r="1.35" stroke={p.ocelli} strokeWidth="0.55" />
          <circle cx="36" cy="83" r="1.9" fill={p.vein} fillOpacity="0.72" />
          <circle cx="36" cy="83" r="1.15" stroke={p.ocelli} strokeWidth="0.5" />
          {/* Delicate marginal bioluminescent pearls */}
          <circle cx="13" cy="23" r="1.25" fill={p.pearl} fillOpacity="0.9" />
          <circle cx="11" cy="29" r="1.05" fill={p.pearl} fillOpacity="0.82" />
          <circle cx="15" cy="36" r="0.95" fill={p.pearl} fillOpacity="0.76" />
          <circle cx="21" cy="44" r="0.85" fill={p.pearl} fillOpacity="0.7" />
          <circle cx="25" cy="79" r="1.0" fill={p.pearl} fillOpacity="0.82" />
          <circle cx="32" cy="87" r="1.05" fill={p.pearl} fillOpacity="0.84" />
          <circle cx="38" cy="104" r="0.85" fill={p.pearl} fillOpacity="0.78" />
        </g>
      </defs>

      {/* Soft zero-blur radial glow aura & depth shadow behind wings */}
      <ellipse cx="60" cy="60" rx="56" ry="50" fill={`url(#${uid}-aura)`} />
      <ellipse cx="60" cy="67" rx="44" ry="38" fill={`url(#${uid}-depth)`} />

      {/* Left Wing */}
      <g className="butterfly-wing-left" style={wingStyle}>
        <use href={`#${uid}-half-wing`} />
      </g>

      {/* Right Wing (mirrored around x = 60) */}
      <g className="butterfly-wing-right" style={wingStyle}>
        <g transform="translate(120 0) scale(-1 1)">
          <use href={`#${uid}-half-wing`} />
        </g>
      </g>

      {/* Segmented Head, Compound Eyes, Velvety Thorax & Tapered Abdomen */}
      <circle cx="60" cy="44" r="2.2" fill={`url(#${uid}-body)`} />
      <circle cx="58.4" cy="43.5" r="0.85" fill="#03081C" />
      <circle cx="61.6" cy="43.5" r="0.85" fill="#03081C" />
      <ellipse cx="60" cy="53" rx="2.8" ry="6.9" fill={`url(#${uid}-body)`} />
      <path
        d="M57.8 59 C57.7 68, 58.6 78, 60 83 C61.4 78, 62.3 68, 62.2 59 Z"
        fill={`url(#${uid}-body)`}
      />
      <path
        d="M58.1 64 H61.9 M58.3 69 H61.7 M58.7 74 H61.3"
        stroke="#03081C"
        strokeOpacity="0.55"
        strokeWidth="0.6"
      />

      {/* Curved delicate antennae with clubbed tips */}
      <path
        d="M59 42.5 C56.2 31.5, 50.2 22.5, 44.5 18.2 M61 42.5 C63.8 31.5, 69.8 22.5, 75.5 18.2"
        stroke="#C7EEFF"
        strokeOpacity="0.82"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <ellipse cx="44.2" cy="18" rx="1.4" ry="0.95" transform="rotate(-38 44.2 18)" fill="#E8FAFF" />
      <ellipse cx="75.8" cy="18" rx="1.4" ry="0.95" transform="rotate(38 75.8 18)" fill="#E8FAFF" />
    </svg>
  );
}
