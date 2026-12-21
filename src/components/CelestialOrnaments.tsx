import { useId } from 'react';
import { useViewportActive } from '../hooks/useViewportActive';

interface StarSparkProps {
  className?: string;
  color?: string;
  glowColor?: string;
}

export function StarSpark({
  className = 'w-3 h-3',
  color = '#FFD466',
  glowColor,
}: StarSparkProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {glowColor && (
        <>
          <circle cx="8" cy="8" r="7.2" fill={glowColor} fillOpacity="0.2" />
          <circle cx="8" cy="8" r="4.2" fill={glowColor} fillOpacity="0.32" />
        </>
      )}
      <path
        d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z"
        fill={color}
      />
      <circle cx="8" cy="8" r="1.4" fill="#FFFFFF" fillOpacity="0.88" />
    </svg>
  );
}

interface CornerFiligreeProps {
  position: 'tl' | 'tr' | 'bl' | 'br';
  primary?: string;
  secondary?: string;
  sizeClass?: string;
}

export function CelestialCornerFiligree({
  position,
  primary = '#FFD466',
  secondary = '#48E5FF',
  sizeClass = 'w-8 h-8 sm:w-12 sm:h-12',
}: CornerFiligreeProps) {
  const posClass =
    position === 'tl'
      ? 'top-2.5 left-2.5 sm:top-4 sm:left-4'
      : position === 'tr'
        ? 'top-2.5 right-2.5 sm:top-4 sm:right-4 -scale-x-100'
        : position === 'bl'
          ? 'bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 -scale-y-100'
          : 'bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 -scale-x-100 -scale-y-100';

  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${posClass} ${sizeClass} opacity-80`}
    >
      {/* Delicate celestial frame arc & scroll */}
      <path
        d="M5 42 V16 C5 9.8, 9.8 5, 16 5 H42"
        stroke={primary}
        strokeWidth="1.25"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M11 32 V17 C11 13.4, 13.4 11, 17 11 H32"
        stroke={secondary}
        strokeWidth="0.95"
        strokeOpacity="0.5"
        strokeDasharray="2.5 3.5"
        strokeLinecap="round"
      />
      {/* Delicate corner petal curl */}
      <path
        d="M8 22 C13 20, 18 15, 22 8"
        stroke={primary}
        strokeWidth="0.95"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      {/* 4-point corner jewel star */}
      <path
        d="M11 5.5 L12.1 9.9 L16.5 11 L12.1 12.1 L11 16.5 L9.9 12.1 L5.5 11 L9.9 9.9 Z"
        fill={primary}
      />
      <circle cx="11" cy="11" r="1.1" fill="#F5FAFF" />
      <circle cx="26" cy="5.2" r="1.25" fill={secondary} fillOpacity="0.85" />
      <circle cx="5.2" cy="26" r="1.25" fill={secondary} fillOpacity="0.85" />
      <circle cx="38" cy="5.2" r="0.9" fill={primary} fillOpacity="0.7" />
      <circle cx="5.2" cy="38" r="0.9" fill={primary} fillOpacity="0.7" />
    </svg>
  );
}

interface SectionStarfieldOverlayProps {
  variant?: 'hero' | 'welcome' | 'admins' | 'sectors' | 'closing' | 'join';
}

interface PinStar {
  left: string;
  top: string;
  size: number;
  color: string;
  opacity: number;
  delay: string;
  diamond?: boolean;
}

const VARIANT_STARS: Record<NonNullable<SectionStarfieldOverlayProps['variant']>, PinStar[]> = {
  hero: [
    { left: '7%', top: '14%', size: 12, color: '#FFE49E', opacity: 0.85, delay: '0.2s', diamond: true },
    { left: '14%', top: '28%', size: 3.2, color: '#48E5FF', opacity: 0.72, delay: '1.1s' },
    { left: '21%', top: '18%', size: 8, color: '#D8C2FF', opacity: 0.7, delay: '2.4s', diamond: true },
    { left: '89%', top: '16%', size: 13, color: '#48E5FF', opacity: 0.84, delay: '0.8s', diamond: true },
    { left: '83%', top: '30%', size: 3, color: '#FFD466', opacity: 0.72, delay: '1.9s' },
    { left: '93%', top: '42%', size: 9, color: '#FF9CE0', opacity: 0.74, delay: '2.8s', diamond: true },
    { left: '5%', top: '54%', size: 2.8, color: '#F5FAFF', opacity: 0.65, delay: '0.5s' },
    { left: '11%', top: '76%', size: 10, color: '#FFD466', opacity: 0.78, delay: '1.7s', diamond: true },
    { left: '91%', top: '74%', size: 10, color: '#B596FF', opacity: 0.78, delay: '2.1s', diamond: true },
    { left: '84%', top: '86%', size: 2.6, color: '#48E5FF', opacity: 0.68, delay: '3.2s' },
  ],
  welcome: [
    { left: '4%', top: '18%', size: 11, color: '#48E5FF', opacity: 0.84, delay: '0.4s', diamond: true },
    { left: '10%', top: '46%', size: 2.8, color: '#FFD466', opacity: 0.72, delay: '1.5s' },
    { left: '6%', top: '80%', size: 10, color: '#D4B8FF', opacity: 0.78, delay: '2.2s', diamond: true },
    { left: '16%', top: '10%', size: 8, color: '#FFE49E', opacity: 0.7, delay: '1.8s', diamond: true },
    { left: '95%', top: '22%', size: 12, color: '#FFD466', opacity: 0.84, delay: '0.9s', diamond: true },
    { left: '90%', top: '58%', size: 2.8, color: '#FF8AD6', opacity: 0.74, delay: '2.6s' },
    { left: '94%', top: '84%', size: 10, color: '#48E5FF', opacity: 0.78, delay: '1.2s', diamond: true },
    { left: '84%', top: '11%', size: 7.5, color: '#D8C2FF', opacity: 0.7, delay: '2.9s', diamond: true },
  ],
  admins: [
    { left: '4%', top: '12%', size: 12, color: '#FFD466', opacity: 0.86, delay: '0.3s', diamond: true },
    { left: '9%', top: '26%', size: 2.8, color: '#48E5FF', opacity: 0.7, delay: '1.6s' },
    { left: '3%', top: '52%', size: 10, color: '#D8B4FF', opacity: 0.76, delay: '2.3s', diamond: true },
    { left: '8%', top: '78%', size: 11, color: '#FFD466', opacity: 0.8, delay: '0.7s', diamond: true },
    { left: '5%', top: '91%', size: 8.5, color: '#2CF2DC', opacity: 0.74, delay: '1.9s', diamond: true },
    { left: '94%', top: '14%', size: 12, color: '#B494FF', opacity: 0.84, delay: '1.1s', diamond: true },
    { left: '89%', top: '38%', size: 2.8, color: '#FFD466', opacity: 0.72, delay: '2.7s' },
    { left: '95%', top: '62%', size: 11, color: '#48E5FF', opacity: 0.78, delay: '1.9s', diamond: true },
    { left: '90%', top: '86%', size: 10, color: '#FF9AD8', opacity: 0.76, delay: '0.5s', diamond: true },
  ],
  sectors: [
    { left: '3.5%', top: '15%', size: 12, color: '#48E5FF', opacity: 0.84, delay: '0.6s', diamond: true },
    { left: '8%', top: '42%', size: 2.8, color: '#FFD466', opacity: 0.72, delay: '1.8s' },
    { left: '4.5%', top: '72%', size: 11, color: '#FF8ED8', opacity: 0.78, delay: '2.5s', diamond: true },
    { left: '7%', top: '89%', size: 9, color: '#C8B0FF', opacity: 0.72, delay: '1.4s', diamond: true },
    { left: '95%', top: '18%', size: 12, color: '#FFD466', opacity: 0.86, delay: '1.0s', diamond: true },
    { left: '91%', top: '49%', size: 2.8, color: '#9D6BFF', opacity: 0.74, delay: '2.1s' },
    { left: '94%', top: '80%', size: 11, color: '#2CF2DC', opacity: 0.8, delay: '0.4s', diamond: true },
    { left: '89%', top: '12%', size: 8, color: '#48E5FF', opacity: 0.72, delay: '2.8s', diamond: true },
  ],
  closing: [
    { left: '5%', top: '24%', size: 12, color: '#D8B8FF', opacity: 0.84, delay: '0.3s', diamond: true },
    { left: '12%', top: '76%', size: 2.8, color: '#FFD466', opacity: 0.72, delay: '1.7s' },
    { left: '8%', top: '52%', size: 8.5, color: '#FF9AD8', opacity: 0.72, delay: '2.1s', diamond: true },
    { left: '93%', top: '28%', size: 12, color: '#48E5FF', opacity: 0.84, delay: '1.2s', diamond: true },
    { left: '88%', top: '78%', size: 10, color: '#FF8ED8', opacity: 0.76, delay: '2.4s', diamond: true },
    { left: '91%', top: '54%', size: 8, color: '#FFE49E', opacity: 0.72, delay: '0.9s', diamond: true },
  ],
  join: [
    { left: '4%', top: '20%', size: 12, color: '#FFD466', opacity: 0.86, delay: '0.5s', diamond: true },
    { left: '10%', top: '64%', size: 10, color: '#48E5FF', opacity: 0.8, delay: '1.9s', diamond: true },
    { left: '6%', top: '86%', size: 8.5, color: '#FF9AD8', opacity: 0.74, delay: '1.1s', diamond: true },
    { left: '95%', top: '22%', size: 12, color: '#48E5FF', opacity: 0.86, delay: '0.9s', diamond: true },
    { left: '90%', top: '68%', size: 10, color: '#D8B8FF', opacity: 0.82, delay: '2.2s', diamond: true },
    { left: '93%', top: '87%', size: 8.5, color: '#FFD466', opacity: 0.74, delay: '1.5s', diamond: true },
  ],
};

export function SectionStarfieldOverlay({
  variant = 'welcome',
}: SectionStarfieldOverlayProps) {
  const uid = useId().replace(/:/g, '');
  const { ref: viewportRef, active: inViewport } = useViewportActive<HTMLDivElement>();
  const stars = VARIANT_STARS[variant];

  return (
    <div
      ref={viewportRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-[5] overflow-hidden${
        inViewport ? '' : ' offscreen-paused'
      }`}
    >
      {/* Delicate flanking SVG constellations on desktop/tablet margins */}
      <svg
        viewBox="0 0 1200 420"
        fill="none"
        className="hidden md:block absolute inset-x-0 top-6 w-full h-auto opacity-40"
      >
        <defs>
          <linearGradient id={`${uid}-cl`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#48E5FF" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#B896FF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFD466" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        {/* Left delicate constellation arc */}
        <g stroke={`url(#${uid}-cl)`} strokeWidth="0.75" strokeDasharray="3 4">
          <path d="M46 72 L108 118 L76 184 L138 228" />
          <path d="M108 118 L156 84" />
        </g>
        <g fill="#E6F8FF">
          <circle cx="46" cy="72" r="2.2" fill="#48E5FF" />
          <circle cx="108" cy="118" r="2.6" fill="#FFD466" />
          <circle cx="76" cy="184" r="1.9" fill="#D8C2FF" />
          <circle cx="138" cy="228" r="2.1" fill="#48E5FF" />
          <circle cx="156" cy="84" r="1.7" fill="#F5FAFF" />
        </g>

        {/* Right delicate constellation arc */}
        <g stroke={`url(#${uid}-cl)`} strokeWidth="0.75" strokeDasharray="3 4">
          <path d="M1152 86 L1090 132 L1122 198 L1060 242" />
          <path d="M1090 132 L1042 96" />
        </g>
        <g fill="#E6F8FF">
          <circle cx="1152" cy="86" r="2.2" fill="#FFD466" />
          <circle cx="1090" cy="132" r="2.6" fill="#48E5FF" />
          <circle cx="1122" cy="198" r="1.9" fill="#FF9CD8" />
          <circle cx="1060" cy="242" r="2.1" fill="#D8C2FF" />
          <circle cx="1042" cy="96" r="1.7" fill="#F5FAFF" />
        </g>
      </svg>

      {/* Crisp twinkling 4-point diamond stars & luminous dust motes */}
      {stars.map((st, idx) =>
        st.diamond ? (
          <svg
            key={idx}
            viewBox="0 0 16 16"
            fill="none"
            className="hidden sm:block absolute animate-star-twinkle-slow"
            style={{
              left: st.left,
              top: st.top,
              width: `${st.size}px`,
              height: `${st.size}px`,
              opacity: st.opacity,
              animationDelay: st.delay,
            }}
          >
            <circle cx="8" cy="8" r="7" fill={st.color} fillOpacity="0.18" />
            <circle cx="8" cy="8" r="3.8" fill={st.color} fillOpacity="0.3" />
            <path
              d="M8 0.5 L9.5 6.5 L15.5 8 L9.5 9.5 L8 15.5 L6.5 9.5 L0.5 8 L6.5 6.5 Z"
              fill={st.color}
            />
            <circle cx="8" cy="8" r="1.35" fill="#FFFFFF" />
          </svg>
        ) : (
          <span
            key={idx}
            className="hidden sm:block absolute rounded-full animate-star-twinkle-slow"
            style={{
              left: st.left,
              top: st.top,
              width: `${st.size}px`,
              height: `${st.size}px`,
              opacity: st.opacity,
              animationDelay: st.delay,
              backgroundColor: st.color,
              boxShadow: `0 0 8px ${st.color}`,
            }}
          />
        ),
      )}
    </div>
  );
}
