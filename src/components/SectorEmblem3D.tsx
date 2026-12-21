import { useId } from 'react';
import type { SectorIconKey } from '../data/dreamDiaryData';

export type EmblemKind = SectorIconKey | 'compass' | 'shield';

interface SectorEmblem3DProps {
  kind: EmblemKind;
  primary: string;
  secondary: string;
  highlight?: string;
  size?: number;
  className?: string;
}

/**
 * Sculpted glossy 3D metallic-crystal medallion emblem rendered with layered SVG
 * lighting, brushed chamfered metallic rim, recessed obsidian-jewel housing,
 * faceted dual-tone crystal core, curved glass gloss highlight, and micro-star glints.
 * Uses zero extra WebGL contexts while delivering crisp high-DPI 3D depth.
 */
export function SectorEmblem3D({
  kind,
  primary,
  secondary,
  highlight = '#F5FAFF',
  size = 54,
  className = '',
}: SectorEmblem3DProps) {
  const uid = useId().replace(/:/g, '');
  const rimId = `rim-${uid}`;
  const bezelId = `bzl-${uid}`;
  const wellId = `wel-${uid}`;
  const auraId = `aur-${uid}`;
  const gemAId = `gma-${uid}`;
  const gemBId = `gmb-${uid}`;
  const specId = `spc-${uid}`;
  const glossId = `gls-${uid}`;
  const clipId = `clp-${uid}`;
  const shadowId = `shd-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center shrink-0 select-none transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-0.5 ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: '28%',
        boxShadow: `0 8px 18px rgba(1, 5, 20, 0.72), 0 0 18px ${primary}42`,
      }}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          {/* Outer brushed metallic chamfer gradient */}
          <linearGradient id={rimId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={highlight} stopOpacity="0.95" />
            <stop offset="28%" stopColor={primary} />
            <stop offset="68%" stopColor={secondary} />
            <stop offset="100%" stopColor="#081338" />
          </linearGradient>

          {/* Inner inverse metallic bevel for sculpted depth */}
          <linearGradient id={bezelId} x1="10" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={secondary} stopOpacity="0.85" />
            <stop offset="45%" stopColor="#091742" stopOpacity="0.96" />
            <stop offset="100%" stopColor={primary} stopOpacity="0.9" />
          </linearGradient>

          {/* Deep obsidian sapphire recessed jewel housing */}
          <radialGradient id={wellId} cx="36%" cy="28%" r="78%">
            <stop offset="0%" stopColor="#132666" />
            <stop offset="58%" stopColor="#050E2D" />
            <stop offset="100%" stopColor="#010514" />
          </radialGradient>

          {/* Subsurface dual-tone crystal glow radiating inside housing */}
          <radialGradient id={auraId} cx="50%" cy="56%" r="52%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.52" />
            <stop offset="52%" stopColor={secondary} stopOpacity="0.24" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0" />
          </radialGradient>

          {/* Primary faceted crystal fill */}
          <linearGradient id={gemAId} x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={highlight} />
            <stop offset="32%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>

          {/* Secondary shaded crystal facet */}
          <linearGradient id={gemBId} x1="48" y1="16" x2="18" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={primary} stopOpacity="0.95" />
            <stop offset="55%" stopColor={secondary} />
            <stop offset="100%" stopColor="#0A1440" />
          </linearGradient>

          {/* Bright white-tinted edge specular */}
          <linearGradient id={specId} x1="14" y1="12" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="50%" stopColor={primary} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Top curved optical glass dome gloss reflection */}
          <linearGradient id={glossId} x1="20" y1="6" x2="36" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
            <stop offset="48%" stopColor={highlight} stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <filter id={shadowId} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="2.2" stdDeviation="1.8" floodColor="#000412" floodOpacity="0.7" />
          </filter>

          <clipPath id={clipId}>
            <rect x="6" y="6" width="52" height="52" rx="14" />
          </clipPath>
        </defs>

        {/* Soft bottom-pedestal thickness layer for genuine 3D medallion silhouette */}
        <rect x="3" y="5.5" width="58" height="56.5" rx="16.5" fill="#030A22" opacity="0.92" />

        {/* Outer metallic bevel housing */}
        <rect x="3" y="3" width="58" height="56.5" rx="16.5" fill={`url(#${rimId})`} />

        {/* Stepped dark metallic inner groove */}
        <rect x="5" y="5" width="54" height="52.5" rx="14.5" fill={`url(#${bezelId})`} />

        {/* Recessed obsidian crystal cavity */}
        <g clipPath={`url(#${clipId})`}>
          <rect x="6" y="6" width="52" height="52" rx="14" fill={`url(#${wellId})`} />
          <circle cx="32" cy="36" r="24" fill={`url(#${auraId})`} />

          {/* Subtle hexagonal jewel back-facet grid */}
          <path
            d="M32 6 L58 24 L46 58 L18 58 L6 24 Z"
            stroke={primary}
            strokeOpacity="0.14"
            strokeWidth="0.75"
          />

          {/* Sculpted Bespoke 3D Metallic-Crystal Emblem per Sector */}
          <g filter={`url(#${shadowId})`} className="sector-emblem-shadow">
            {kind === 'feather' && (
              <>
                {/* Crystal quill feather with central metallic spine & luminous ink droplet */}
                <path
                  d="M46 15 C35 16, 25 24, 20 38 L24 41 C37 36, 45 27, 46 15 Z"
                  fill={`url(#${gemAId})`}
                  stroke={highlight}
                  strokeOpacity="0.65"
                  strokeWidth="0.7"
                />
                <path
                  d="M46 15 C42 25, 34 33, 24 41 L22 39.5 C30 31, 38 23, 46 15 Z"
                  fill={`url(#${gemBId})`}
                />
                <path
                  d="M45 16 L18 46"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {/* Feather notch cuts */}
                <path
                  d="M33 22 L30 27 M40 25 L35 28 M27 30 L25 34"
                  stroke="#040D28"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                {/* Glowing crystal ink drop & gold-lit nib tip */}
                <path
                  d="M17.5 47.5 C16.5 49.5, 19.8 50.6, 20.6 48.8 C21.2 47.4, 19.2 45.8, 17.5 47.5 Z"
                  fill={highlight}
                />
                <path
                  d="M23 48 H44"
                  stroke={primary}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeOpacity="0.7"
                />
              </>
            )}

            {kind === 'wand' && (
              <>
                {/* Sculpted diagonal metallic-crystal prism wand + 3D 4-point star head */}
                <path
                  d="M16 46 L37 25 L40 28 L19 49 Z"
                  fill={`url(#${gemBId})`}
                  stroke={highlight}
                  strokeOpacity="0.6"
                  strokeWidth="0.6"
                />
                <path d="M16.5 46.5 L37.2 25.8" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.85" />
                {/* Faceted crystal tip star */}
                <path
                  d="M40 13 L42.8 21.2 L51 24 L42.8 26.8 L40 35 L37.2 26.8 L29 24 L37.2 21.2 Z"
                  fill={`url(#${gemAId})`}
                  stroke="#FFFFFF"
                  strokeWidth="0.75"
                />
                <path d="M40 13 L40 35 M29 24 L51 24" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="0.7" />
                {/* Floating prismatic cut diamonds */}
                <path d="M22 21 L24 17 L26 21 L24 25 Z" fill={primary} />
                <path d="M44 41 L46 37.5 L48 41 L46 44.5 Z" fill={highlight} />
                <circle cx="29" cy="17" r="1.4" fill={highlight} />
              </>
            )}

            {kind === 'sparkles' && (
              <>
                {/* Sculpted purple-pink faceted crescent moon + twin jewel stars */}
                <path
                  d="M35 15 C24.5 15.5, 16.5 24, 17 34.5 C17.5 44.5, 26.5 51, 36.5 49.5 C40.5 48.8, 44 46.8, 46.5 43.8 C38.5 45.2, 30.5 39.8, 29.2 31.6 C28.1 24.7, 30.8 18.8, 35 15 Z"
                  fill={`url(#${gemAId})`}
                  stroke={highlight}
                  strokeWidth="0.75"
                  strokeOpacity="0.75"
                />
                <path
                  d="M21 34 C21.5 41.5, 28 47, 35.5 46.8 C29 45.2, 24.5 40, 24 33 C23.6 27.5, 25.8 22.8, 29.5 19.6 C23.8 22.5, 20.6 28, 21 34 Z"
                  fill={`url(#${specId})`}
                />
                {/* Large sculpted diamond star */}
                <path
                  d="M41.5 16.5 L43.6 22.4 L49.5 24.5 L43.6 26.6 L41.5 32.5 L39.4 26.6 L33.5 24.5 L39.4 22.4 Z"
                  fill={`url(#${gemAId})`}
                  stroke="#FFFFFF"
                  strokeWidth="0.7"
                />
                {/* Mini sparkle */}
                <path
                  d="M46 32 L47 34.8 L49.8 35.8 L47 36.8 L46 39.6 L45 36.8 L42.2 35.8 L45 34.8 Z"
                  fill="#FFFFFF"
                />
              </>
            )}

            {kind === 'music' && (
              <>
                {/* Sculpted glossy K-pop jewel music note & metallic sound halo */}
                <circle
                  cx="32"
                  cy="32"
                  r="17"
                  stroke={`url(#${gemAId})`}
                  strokeWidth="1.2"
                  strokeOpacity="0.48"
                  strokeDasharray="6 4"
                />
                <path
                  d="M27 42 V21 L44 17 V37"
                  stroke={`url(#${gemAId})`}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M27 25.5 L44 21.5" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.7" />
                {/* Faceted crystal note heads */}
                <ellipse
                  cx="23.5"
                  cy="42.5"
                  rx="5.4"
                  ry="4"
                  transform="rotate(-18 23.5 42.5)"
                  fill={`url(#${gemAId})`}
                  stroke="#FFFFFF"
                  strokeWidth="0.7"
                />
                <ellipse
                  cx="40.5"
                  cy="38.2"
                  rx="5.4"
                  ry="4"
                  transform="rotate(-18 40.5 38.2)"
                  fill={`url(#${gemBId})`}
                  stroke="#FFFFFF"
                  strokeWidth="0.7"
                />
                <circle cx="22.3" cy="41.4" r="1.3" fill="#FFFFFF" opacity="0.88" />
                <circle cx="39.3" cy="37.1" r="1.3" fill="#FFFFFF" opacity="0.82" />
              </>
            )}

            {kind === 'bookOpen' && (
              <>
                {/* Sculpted 3D open crystal grimoire with central glowing star */}
                <path
                  d="M14 23 C20 20.5, 27 21.5, 32 25.5 L32 46 C27 42.2, 20 41.2, 14 43.2 Z"
                  fill={`url(#${gemAId})`}
                  stroke={highlight}
                  strokeWidth="0.75"
                />
                <path
                  d="M50 23 C44 20.5, 37 21.5, 32 25.5 L32 46 C37 42.2, 44 41.2, 50 43.2 Z"
                  fill={`url(#${gemBId})`}
                  stroke={highlight}
                  strokeWidth="0.75"
                />
                {/* Metallic spine crease */}
                <path d="M32 25 V46.5" stroke="#FFFFFF" strokeWidth="1.6" />
                {/* Lower leather cover shadow rim */}
                <path
                  d="M13 44.5 C20 42.5, 27 43.8, 32 47.5 C37 43.8, 44 42.5, 51 44.5"
                  stroke={primary}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                {/* Rising starlight diamond above pages */}
                <path
                  d="M32 13 L33.8 17.2 L38 19 L33.8 20.8 L32 25 L30.2 20.8 L26 19 L30.2 17.2 Z"
                  fill="#FFFFFF"
                />
              </>
            )}

            {kind === 'palette' && (
              <>
                {/* Faceted turquoise-blue crystal artist palette & gem droplets */}
                <path
                  d="M32 15 C21.5 15, 14 23, 14 32.5 C14 41.5, 21.5 48.5, 30.5 48.5 C34.5 48.5, 36.2 45.8, 35.2 43.2 C34.3 41, 35.8 39, 38.4 39 H42.5 C46.8 39, 50 35.8, 50 31.2 C50 21.8, 42 15, 32 15 Z"
                  fill={`url(#${gemAId})`}
                  stroke={highlight}
                  strokeWidth="0.8"
                />
                <path
                  d="M18 32 C18 24.8, 24 19, 31.5 18.8 C25.5 21, 21.8 26.4, 21.8 32.8 C21.8 38.6, 25.2 43.2, 30.2 45.2 C23 44.8, 18 39, 18 32 Z"
                  fill={`url(#${specId})`}
                />
                {/* Glowing jewel paint gems */}
                <circle cx="24" cy="27" r="2.7" fill="#48E5FF" stroke="#FFFFFF" strokeWidth="0.6" />
                <circle cx="31.5" cy="22.5" r="2.7" fill="#FFD466" stroke="#FFFFFF" strokeWidth="0.6" />
                <circle cx="39.5" cy="25.8" r="2.7" fill="#FF6EC7" stroke="#FFFFFF" strokeWidth="0.6" />
                <circle cx="23.8" cy="36" r="2.5" fill="#9D6BFF" stroke="#FFFFFF" strokeWidth="0.6" />
                {/* Thumb hole cutout */}
                <circle cx="40.5" cy="33.5" r="2.6" fill="#040D2A" stroke={highlight} strokeWidth="0.6" />
              </>
            )}

            {kind === 'film' && (
              <>
                {/* Sculpted purple & 24k gold 3D cinema reel medallion */}
                <circle
                  cx="32"
                  cy="31"
                  r="16"
                  fill={`url(#${gemBId})`}
                  stroke={`url(#${gemAId})`}
                  strokeWidth="2.4"
                />
                <circle cx="32" cy="31" r="11.5" stroke={highlight} strokeOpacity="0.35" strokeWidth="0.7" />
                {/* 4 cutout cinema reel spools */}
                <circle cx="32" cy="21.5" r="3.1" fill="#040D2A" stroke={secondary} strokeWidth="0.9" />
                <circle cx="32" cy="40.5" r="3.1" fill="#040D2A" stroke={secondary} strokeWidth="0.9" />
                <circle cx="22.5" cy="31" r="3.1" fill="#040D2A" stroke={primary} strokeWidth="0.9" />
                <circle cx="41.5" cy="31" r="3.1" fill="#040D2A" stroke={primary} strokeWidth="0.9" />
                {/* Golden center hub + play jewel */}
                <circle cx="32" cy="31" r="4.6" fill={`url(#${gemAId})`} stroke="#FFFFFF" strokeWidth="0.7" />
                <path d="M31 28.9 L34.6 31 L31 33.1 Z" fill="#040D2A" />
                {/* Sweeping film ribbon tail */}
                <path
                  d="M36 46.5 H49"
                  stroke={secondary}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </>
            )}

            {kind === 'flame' && (
              <>
                {/* Sculpted electric-purple & blue faceted anime spirit crystal flame */}
                <path
                  d="M33 13 C33 21, 44 25, 44 35.5 C44 43.2, 38.6 49, 32 49 C25.2 49, 20 43.4, 20 36 C20 29.8, 24.4 25.4, 26.8 21.8 C27.2 25.6, 29.2 27, 29.8 25 C30.6 21.5, 31 16.5, 33 13 Z"
                  fill={`url(#${gemAId})`}
                  stroke={highlight}
                  strokeWidth="0.8"
                />
                {/* Shaded right facet */}
                <path
                  d="M33 13 C35.5 21, 41 26.8, 41 35.5 C41 42, 37.2 47, 32 48.6 C38.5 48.2, 44 42.8, 44 35.5 C44 25, 33 21, 33 13 Z"
                  fill={`url(#${gemBId})`}
                  opacity="0.75"
                />
                {/* Luminous inner core diamond */}
                <path
                  d="M32 29 C35.5 33, 37 36.8, 37 39.8 C37 43.4, 34.8 46, 32 46 C29.2 46, 27 43.4, 27 39.8 C27 36.8, 28.5 33, 32 29 Z"
                  fill="#FFFFFF"
                  fillOpacity="0.88"
                />
              </>
            )}

            {kind === 'gamepad' && (
              <>
                {/* Sculpted glossy cyan-blue 3D crystal game controller */}
                <path
                  d="M21 24 H43 C47.5 24, 50.8 27.8, 51 32.5 L51.4 39.5 C51.6 43.4, 47.4 45.6, 44.4 43.2 L39.8 39.2 H24.2 L19.6 43.2 C16.6 45.6, 12.4 43.4, 12.6 39.5 L13 32.5 C13.2 27.8, 16.5 24, 21 24 Z"
                  fill={`url(#${gemAId})`}
                  stroke={highlight}
                  strokeWidth="0.8"
                />
                <path
                  d="M14.6 32.5 C14.8 28.8, 17.5 26, 21.2 26 H42.8 C45 26, 46.8 26.8, 48 28.2 H18.5 C16.4 28.2, 15 30, 14.6 32.5 Z"
                  fill="#FFFFFF"
                  opacity="0.42"
                />
                {/* Metallic D-pad */}
                <path
                  d="M22.5 29.2 V35.8 M19.2 32.5 H25.8"
                  stroke="#030D2B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* Glowing jewel face buttons */}
                <circle cx="41.5" cy="30.2" r="1.75" fill="#FFFFFF" />
                <circle cx="44.8" cy="33.2" r="1.75" fill="#FFD466" />
                <circle cx="38.2" cy="33.2" r="1.75" fill="#FF6EC7" />
                <circle cx="41.5" cy="35.8" r="1.75" fill="#030D2B" />
              </>
            )}

            {kind === 'compass' && (
              <>
                {/* Royal violet, 24k gold & cyan celestial astrolabe compass (EXTRA card) */}
                <circle
                  cx="32"
                  cy="32"
                  r="17"
                  fill="none"
                  stroke={`url(#${gemAId})`}
                  strokeWidth="2.2"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="12.5"
                  fill="none"
                  stroke={secondary}
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                  strokeOpacity="0.8"
                />
                {/* Diagonal cardinal needles */}
                <path
                  d="M32 13 L35.2 28.8 L51 32 L35.2 35.2 L32 51 L28.8 35.2 L13 32 L28.8 28.8 Z"
                  fill={`url(#${gemAId})`}
                  stroke="#FFFFFF"
                  strokeWidth="0.7"
                />
                <path
                  d="M32 32 L35.2 28.8 L32 13 Z M32 32 L35.2 35.2 L51 32 Z M32 32 L28.8 35.2 L32 51 Z M32 32 L28.8 28.8 L13 32 Z"
                  fill={`url(#${gemBId})`}
                  opacity="0.7"
                />
                <circle cx="32" cy="32" r="3.4" fill="#FFFFFF" stroke={secondary} strokeWidth="0.9" />
              </>
            )}

            {kind === 'shield' && (
              <>
                {/* Sculpted faceted metallic-crystal community shield with illuminated crest */}
                <path
                  d="M32 12 L47 17.5 V31.5 C47 41.2, 40.6 47.4, 32 51.5 C23.4 47.4, 17 41.2, 17 31.5 V17.5 L32 12 Z"
                  fill={`url(#${gemAId})`}
                  stroke={highlight}
                  strokeWidth="0.9"
                />
                {/* Shaded right crystal facet for 3D beveled depth */}
                <path
                  d="M32 12 L47 17.5 V31.5 C47 41.2, 40.6 47.4, 32 51.5 V12 Z"
                  fill={`url(#${gemBId})`}
                  opacity="0.72"
                />
                {/* Recessed inner shield frame */}
                <path
                  d="M32 16.2 L43 20.3 V31 C43 38.4, 38.2 43.3, 32 46.6 C25.8 43.3, 21 38.4, 21 31 V20.3 L32 16.2 Z"
                  fill="#040E2E"
                  fillOpacity="0.62"
                  stroke={highlight}
                  strokeOpacity="0.55"
                  strokeWidth="0.75"
                />
                {/* Subtle left bevel specular gleam */}
                <path
                  d="M19.2 19 L32 14.2 V16.4 L21.2 20.4 V31 C21.2 36.2, 23.8 40.5, 27.6 43.6 C22.5 40.6, 19.2 36.1, 19.2 30.8 Z"
                  fill={`url(#${specId})`}
                  opacity="0.78"
                />
                {/* Tiny open rulebook emblem nested inside shield heart */}
                <path
                  d="M24.2 28.8 C26.8 27.7, 29.6 28.1, 32 29.8 V38.8 C29.6 37.2, 26.8 36.8, 24.2 37.8 Z"
                  fill={highlight}
                  fillOpacity="0.92"
                />
                <path
                  d="M39.8 28.8 C37.2 27.7, 34.4 28.1, 32 29.8 V38.8 C34.4 37.2, 37.2 36.8, 39.8 37.8 Z"
                  fill={secondary}
                  fillOpacity="0.9"
                />
                <path d="M32 29.5 V39" stroke="#040E2E" strokeWidth="1.1" />
                {/* Crown starlight diamond above inner rulebook */}
                <path
                  d="M32 19.6 L33.4 23 L36.8 24.4 L33.4 25.8 L32 29.2 L30.6 25.8 L27.2 24.4 L30.6 23 Z"
                  fill="#FFFFFF"
                />
              </>
            )}
          </g>

          {/* Curved optical glass dome reflection across upper-left */}
          <path
            d="M6 6 H58 V19 C43 26, 22 25, 6 33 Z"
            fill={`url(#${glossId})`}
            className="transition-opacity duration-300 opacity-85 group-hover:opacity-100"
          />

          {/* Crisp top-left micro starlight glint */}
          <path
            d="M15 11.5 L15.9 14.1 L18.5 15 L15.9 15.9 L15 18.5 L14.1 15.9 L11.5 15 L14.1 14.1 Z"
            fill="#FFFFFF"
            opacity="0.86"
          />
          <circle cx="49" cy="14" r="1" fill={highlight} opacity="0.65" />
        </g>

        {/* Razor-sharp inner metallic rim highlight */}
        <rect
          x="6.4"
          y="6.4"
          width="51.2"
          height="51.2"
          rx="13.6"
          stroke={`url(#${specId})`}
          strokeWidth="0.9"
        />
      </svg>
    </div>
  );
}
