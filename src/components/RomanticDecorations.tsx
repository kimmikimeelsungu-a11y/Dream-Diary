import { useId } from 'react';
import { useViewportActive } from '../hooks/useViewportActive';

export type TeddyPose =
  | 'waving'
  | 'heart'
  | 'flower'
  | 'letter'
  | 'peek';

export type TeddyFurTone = 'caramel' | 'cream';

interface AnimatedTeddyBearProps {
  pose?: TeddyPose;
  fur?: TeddyFurTone;
  ribbonColor?: string;
  className?: string;
  flipX?: boolean;
  delay?: string;
}

/**
 * High-detail dimensional 3D-shaded plush Teddy Bear with articulated,
 * independently animated head tilt, waving/presenting paw, breathing torso,
 * crystal-glint eyes, satin neck ribbon, and themed held keepsakes.
 */
export function AnimatedTeddyBear({
  pose = 'heart',
  fur = 'caramel',
  ribbonColor = '#FF8AC6',
  className = 'w-24 h-24',
  flipX = false,
  delay = '0s',
}: AnimatedTeddyBearProps) {
  const uid = useId().replace(/:/g, '');
  const { ref, active } = useViewportActive<HTMLDivElement>('200px 0px');

  const furColors =
    fur === 'cream'
      ? {
          hi: '#FFF9F6',
          mid: '#F0D9D5',
          sh: '#C5A29E',
          padHi: '#FFE5F0',
          padSh: '#F4A6C8',
          outline: '#AD8682',
        }
      : {
          hi: '#FCE0BA',
          mid: '#DC9F68',
          sh: '#9F6235',
          padHi: '#FFF5E8',
          padSh: '#ECCBAE',
          outline: '#854D26',
        };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none ${active ? '' : 'offscreen-paused'} ${className}`}
      style={{ transform: flipX ? 'scaleX(-1)' : undefined }}
    >
      <div
        className="w-full h-full animate-teddy-float"
        style={{ animationDelay: delay }}
      >
        <svg viewBox="0 0 132 136" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <radialGradient id={`${uid}-fur`} cx="36%" cy="28%" r="72%">
              <stop offset="0%" stopColor={furColors.hi} />
              <stop offset="56%" stopColor={furColors.mid} />
              <stop offset="100%" stopColor={furColors.sh} />
            </radialGradient>

            <radialGradient id={`${uid}-fur-dark`} cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor={furColors.mid} />
              <stop offset="100%" stopColor={furColors.sh} />
            </radialGradient>

            <radialGradient id={`${uid}-pad`} cx="40%" cy="32%" r="68%">
              <stop offset="0%" stopColor={furColors.padHi} />
              <stop offset="100%" stopColor={furColors.padSh} />
            </radialGradient>

            <radialGradient id={`${uid}-cheek`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF7BB8" stopOpacity="0.58" />
              <stop offset="65%" stopColor="#FF9AD0" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FF9AD0" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={`${uid}-heart`} cx="34%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#FFD2E8" />
              <stop offset="46%" stopColor="#FF72B6" />
              <stop offset="100%" stopColor="#C4327A" />
            </radialGradient>

            <radialGradient id={`${uid}-rose`} cx="38%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFF5FA" />
              <stop offset="48%" stopColor="#FF9ED0" />
              <stop offset="100%" stopColor="#DF5298" />
            </radialGradient>

            <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#04081E" stopOpacity="0.62" />
              <stop offset="70%" stopColor="#04081E" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#04081E" stopOpacity="0" />
            </radialGradient>

            <linearGradient id={`${uid}-ribbon`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE0F2" />
              <stop offset="45%" stopColor={ribbonColor} />
              <stop offset="100%" stopColor="#9C4AC4" />
            </linearGradient>

            <linearGradient id={`${uid}-envelope`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9FC" />
              <stop offset="65%" stopColor="#F5E4F7" />
              <stop offset="100%" stopColor="#DFC6EC" />
            </linearGradient>
          </defs>

          {/* Soft ambient ground shadow */}
          <ellipse cx="66" cy="124" rx="34" ry="8" fill={`url(#${uid}-shadow)`} />

          {/* Plump Sitting Body & Belly */}
          <g className="animate-teddy-breathe" style={{ animationDelay: delay }}>
            <ellipse
              cx="66"
              cy="94"
              rx="28"
              ry="26"
              fill={`url(#${uid}-fur)`}
              stroke={furColors.outline}
              strokeWidth="0.9"
            />
            {/* Soft plush belly patch */}
            <ellipse
              cx="66"
              cy="96"
              rx="17"
              ry="16.5"
              fill={`url(#${uid}-pad)`}
              fillOpacity="0.92"
            />
            {/* Belly stitch detail */}
            <path
              d="M66 84 V108"
              stroke={furColors.outline}
              strokeWidth="0.7"
              strokeDasharray="2 2.5"
              strokeOpacity="0.34"
            />
          </g>

          {/* Left Sitting Leg & Paw */}
          <g>
            <ellipse
              cx="44"
              cy="112"
              rx="14"
              ry="11.5"
              transform="rotate(-18 44 112)"
              fill={`url(#${uid}-fur-dark)`}
              stroke={furColors.outline}
              strokeWidth="0.85"
            />
            <ellipse
              cx="42.5"
              cy="112.5"
              rx="8.8"
              ry="7.4"
              transform="rotate(-18 42.5 112.5)"
              fill={`url(#${uid}-pad)`}
            />
            <circle cx="38" cy="107.2" r="1.7" fill="#FF9ED0" fillOpacity="0.6" />
            <circle cx="42" cy="105.5" r="1.7" fill="#FF9ED0" fillOpacity="0.6" />
            <circle cx="46" cy="107.2" r="1.7" fill="#FF9ED0" fillOpacity="0.6" />
          </g>

          {/* Right Sitting Leg & Paw */}
          <g>
            <ellipse
              cx="88"
              cy="112"
              rx="14"
              ry="11.5"
              transform="rotate(18 88 112)"
              fill={`url(#${uid}-fur-dark)`}
              stroke={furColors.outline}
              strokeWidth="0.85"
            />
            <ellipse
              cx="89.5"
              cy="112.5"
              rx="8.8"
              ry="7.4"
              transform="rotate(18 89.5 112.5)"
              fill={`url(#${uid}-pad)`}
            />
            <circle cx="86" cy="107.2" r="1.7" fill="#FF9ED0" fillOpacity="0.6" />
            <circle cx="90" cy="105.5" r="1.7" fill="#FF9ED0" fillOpacity="0.6" />
            <circle cx="94" cy="107.2" r="1.7" fill="#FF9ED0" fillOpacity="0.6" />
          </g>

          {/* Left Arm */}
          <g
            className={pose === 'peek' ? 'animate-teddy-wave-subtle' : undefined}
            style={{ transformOrigin: '42px 84px', animationDelay: delay }}
          >
            <ellipse
              cx={pose === 'heart' || pose === 'letter' ? 47 : 38}
              cy={pose === 'heart' || pose === 'letter' ? 91 : 90}
              rx="13.5"
              ry="8.8"
              transform={
                pose === 'heart' || pose === 'letter'
                  ? 'rotate(24 47 91)'
                  : 'rotate(-28 38 90)'
              }
              fill={`url(#${uid}-fur)`}
              stroke={furColors.outline}
              strokeWidth="0.85"
            />
            <circle
              cx={pose === 'heart' || pose === 'letter' ? 56 : 29}
              cy={pose === 'heart' || pose === 'letter' ? 94.5 : 95.5}
              r="5.2"
              fill={`url(#${uid}-pad)`}
            />
          </g>

          {/* Right Arm (articulated waving or presenting flowers/heart) */}
          {pose === 'waving' || pose === 'peek' ? (
            <g
              className="animate-teddy-wave"
              style={{ transformOrigin: '88px 82px', animationDelay: delay }}
            >
              <ellipse
                cx="98"
                cy="74"
                rx="14"
                ry="8.6"
                transform="rotate(-44 98 74)"
                fill={`url(#${uid}-fur)`}
                stroke={furColors.outline}
                strokeWidth="0.85"
              />
              <circle cx="107" cy="65" r="5.5" fill={`url(#${uid}-pad)`} />
              <circle cx="106.5" cy="63" r="1.5" fill="#FF9ED0" fillOpacity="0.65" />
            </g>
          ) : pose === 'flower' ? (
            <g
              className="animate-teddy-arm-offer"
              style={{ transformOrigin: '87px 83px', animationDelay: delay }}
            >
              <ellipse
                cx="95"
                cy="84"
                rx="14"
                ry="8.6"
                transform="rotate(-14 95 84)"
                fill={`url(#${uid}-fur)`}
                stroke={furColors.outline}
                strokeWidth="0.85"
              />
              <circle cx="106" cy="82" r="5.2" fill={`url(#${uid}-pad)`} />
              {/* Blooming 3D Pastel Rose held gracefully in paw */}
              <g transform="translate(107, 68)">
                <path
                  d="M-1 16 C0 10, 1 5, 0 0"
                  stroke="#68D8B2"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <path
                  d="M0 9 C5 6, 8 7, 10 3 C6 2, 2 5, 0 9 Z"
                  fill="#8DF2D0"
                  stroke="#FFF7FC"
                  strokeWidth="0.45"
                />
                <path
                  d="M0 11 C-5 8, -8 9, -9 5 C-5 4, -2 7, 0 11 Z"
                  fill="#78E4BE"
                  stroke="#FFF7FC"
                  strokeWidth="0.45"
                />
                <g className="animate-flower-bloom-slow">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <path
                      key={deg}
                      transform={`rotate(${deg})`}
                      d="M0 -1 C4.5 -3.5 6.8 -8.8 3.2 -11.4 C1 -12.6 -1 -12.6 -3.2 -11.4 C-6.8 -8.8 -4.5 -3.5 0 -1 Z"
                      fill={`url(#${uid}-rose)`}
                      stroke="#FFF9FC"
                      strokeWidth="0.5"
                    />
                  ))}
                  {[36, 108, 180, 252, 324].map((deg) => (
                    <path
                      key={deg}
                      transform={`rotate(${deg})`}
                      d="M0 -0.8 C2.4 -2.5 3.4 -5.8 0 -7.2 C-3.4 -5.8 -2.4 -2.5 0 -0.8 Z"
                      fill="#FFF6FA"
                      fillOpacity="0.82"
                    />
                  ))}
                  <circle cx="0" cy="0" r="2.2" fill="#FFE6A8" />
                </g>
              </g>
            </g>
          ) : (
            <g>
              <ellipse
                cx="85"
                cy="91"
                rx="13.5"
                ry="8.8"
                transform="rotate(-24 85 91)"
                fill={`url(#${uid}-fur)`}
                stroke={furColors.outline}
                strokeWidth="0.85"
              />
              <circle cx="76" cy="94.5" r="5.2" fill={`url(#${uid}-pad)`} />
            </g>
          )}

          {/* Held Keepsakes (Glowing 3D Heart or Sealed Love Letter) */}
          {pose === 'heart' || pose === 'peek' ? (
            <g transform="translate(66, 95)">
              <g className="animate-heart-nuzzle" style={{ animationDelay: delay }}>
                <path
                  d="M0 11.5 C-1.2 10.6 -13 3.4 -13 -4 C-13 -8.8 -9 -12.2 -4.2 -12.2 C-1.4 -12.2 0 -10.5 0 -8.4 C0 -10.5 1.4 -12.2 4.2 -12.2 C9 -12.2 13 -8.8 13 -4 C13 3.4 1.2 10.6 0 11.5 Z"
                  fill={`url(#${uid}-heart)`}
                  stroke="#FFE8F5"
                  strokeWidth="0.9"
                />
                <ellipse
                  cx="-4.6"
                  cy="-5.8"
                  rx="3.2"
                  ry="1.7"
                  transform="rotate(-28 -4.6 -5.8)"
                  fill="#FFFFFF"
                  fillOpacity="0.62"
                />
              </g>
            </g>
          ) : pose === 'letter' ? (
            <g transform="translate(66, 97)">
              <g className="animate-heart-nuzzle" style={{ animationDelay: delay }}>
                <rect
                  x="-15"
                  y="-10"
                  width="30"
                  height="20"
                  rx="3.2"
                  fill={`url(#${uid}-envelope)`}
                  stroke="#C5A3DF"
                  strokeWidth="0.9"
                />
                <path
                  d="M-14 -9 L0 2.5 L14 -9"
                  stroke="#BA8FE2"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M0 5.5 C-0.5 5.1 -4.6 2 -4.6 -1 C-4.6 -3 -3 -4.4 -1.4 -4.4 C-0.5 -4.4 0 -3.6 0 -2.9 C0 -3.6 0.5 -4.4 1.4 -4.4 C3 -4.4 4.6 -3 4.6 -1 C4.6 2 0.5 5.1 0 5.5 Z"
                  fill={`url(#${uid}-heart)`}
                  stroke="#FFF7FB"
                  strokeWidth="0.5"
                />
              </g>
            </g>
          ) : null}

          {/* Silky Satin Neck Ribbon Bow */}
          <g transform="translate(66, 73)">
            <path
              d="M-2 0 L-13 -6.5 C-15 -3 -15 3 -13 6.5 Z"
              fill={`url(#${uid}-ribbon)`}
              stroke="#FFF4FA"
              strokeWidth="0.55"
            />
            <path
              d="M2 0 L13 -6.5 C15 -3 15 3 13 6.5 Z"
              fill={`url(#${uid}-ribbon)`}
              stroke="#FFF4FA"
              strokeWidth="0.55"
            />
            <path
              d="M-1 2 L-7 12 M1 2 L7 12"
              stroke={ribbonColor}
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="3.4" fill={`url(#${uid}-ribbon)`} stroke="#FFF8FC" strokeWidth="0.55" />
          </g>

          {/* Articulated Head (gentle loving tilt + ears + crystal-sparkle eyes) */}
          <g
            className="animate-teddy-head-tilt"
            style={{ transformOrigin: '66px 68px', animationDelay: delay }}
          >
            {/* Left Ear */}
            <circle
              cx="42"
              cy="28"
              r="12"
              fill={`url(#${uid}-fur)`}
              stroke={furColors.outline}
              strokeWidth="0.85"
            />
            <circle cx="42.5" cy="28.5" r="7" fill={`url(#${uid}-pad)`} />

            {/* Right Ear */}
            <circle
              cx="90"
              cy="28"
              r="12"
              fill={`url(#${uid}-fur)`}
              stroke={furColors.outline}
              strokeWidth="0.85"
            />
            <circle cx="89.5" cy="28.5" r="7" fill={`url(#${uid}-pad)`} />

            {/* Cute Head Crown Fluff */}
            <path
              d="M62 21 C64 16, 67 16, 68 20 C70 17, 73 18, 72 22"
              stroke={furColors.outline}
              strokeWidth="1.2"
              strokeLinecap="round"
              fill={furColors.hi}
            />

            {/* Main Plush Head */}
            <ellipse
              cx="66"
              cy="47"
              rx="28.5"
              ry="25"
              fill={`url(#${uid}-fur)`}
              stroke={furColors.outline}
              strokeWidth="0.95"
            />

            {/* Tiny Cherry Blossom Flower behind Ear for Cream/Peek/Waving Bears */}
            {pose === 'waving' || pose === 'peek' ? (
              <g transform="translate(86, 23) scale(0.76)">
                <g className="animate-flower-bloom-slow" style={{ animationDelay: delay }}>
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <path
                      key={deg}
                      transform={`rotate(${deg})`}
                      d="M0 -1.5 C3.5 -3.5 5 -7.8 2.4 -10 C1 -11 0 -9.6 0 -9 C0 -9.6 -1 -11 -2.4 -10 C-5 -7.8 -3.5 -3.5 0 -1.5 Z"
                      fill="#FFB8DB"
                      stroke="#FFF9FC"
                      strokeWidth="0.55"
                    />
                  ))}
                  <circle cx="0" cy="0" r="2.2" fill="#FFE6A3" />
                </g>
              </g>
            ) : null}

            {/* Rosy Airbrushed Cheeks */}
            <ellipse cx="47.5" cy="52.5" rx="6.8" ry="4.4" fill={`url(#${uid}-cheek)`} />
            <ellipse cx="84.5" cy="52.5" rx="6.8" ry="4.4" fill={`url(#${uid}-cheek)`} />

            {/* Soft Creamy Plush Muzzle */}
            <ellipse
              cx="66"
              cy="53.5"
              rx="12.5"
              ry="9.5"
              fill={`url(#${uid}-pad)`}
              stroke={furColors.outline}
              strokeOpacity="0.22"
              strokeWidth="0.7"
            />

            {/* Glossy Eyes with Dual Specular Starlight Catchlights */}
            <g>
              <circle cx="53.5" cy="44" r="4.1" fill="#23120B" />
              <circle cx="52.2" cy="42.5" r="1.45" fill="#FFFFFF" />
              <circle cx="54.8" cy="45.2" r="0.65" fill="#DCEEFF" />

              <circle cx="78.5" cy="44" r="4.1" fill="#23120B" />
              <circle cx="77.2" cy="42.5" r="1.45" fill="#FFFFFF" />
              <circle cx="79.8" cy="45.2" r="0.65" fill="#DCEEFF" />
            </g>

            {/* Cute Velvety Nose & Sweet Embroidered Smile */}
            <ellipse cx="66" cy="50.2" rx="4.2" ry="2.8" fill="#462218" />
            <ellipse cx="64.8" cy="49.3" rx="1.5" ry="0.75" fill="#FFE6EE" fillOpacity="0.65" />
            <path
              d="M66 53 V55.5 M61.2 55.6 C63 58, 65.2 57.6, 66 55.5 C66.8 57.6, 69 58, 70.8 55.6"
              stroke="#5A2F22"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Subtle floating sparkles near bear */}
          <path
            d="M16 32 L17.4 36.6 L22 38 L17.4 39.4 L16 44 L14.6 39.4 L10 38 L14.6 36.6 Z"
            fill="#FFE6A3"
            className="animate-flower-sparkle"
            style={{ animationDelay: '0.4s' }}
          />
          <path
            d="M116 26 L117.1 29.9 L121 31 L117.1 32.1 L116 36 L114.9 32.1 L111 31 L114.9 29.9 Z"
            fill="#FFBBE0"
            className="animate-flower-sparkle"
            style={{ animationDelay: '1.7s' }}
          />
        </svg>
      </div>
    </div>
  );
}

interface FloralCornerClusterProps {
  corner?: 'tl' | 'tr' | 'bl' | 'br';
  tone?: 'blush-lavender' | 'peach-sakura' | 'royal-pastel';
  withButterfly?: boolean;
  className?: string;
  delay?: string;
}

/**
 * Dimensional 3D Botanical Corner Bouquet combining layered Blush & Peach Roses,
 * Cherry Blossoms, Lavender sprigs, floating petals, pearls, and an optional
 * pastel butterfly fluttering over the blooms.
 */
export function FloralCornerCluster({
  corner = 'tl',
  tone = 'blush-lavender',
  withButterfly = false,
  className = 'w-24 h-24 sm:w-32 sm:h-32',
  delay = '0s',
}: FloralCornerClusterProps) {
  const uid = useId().replace(/:/g, '');
  const { ref, active } = useViewportActive<HTMLDivElement>('200px 0px');

  const flipTransform =
    corner === 'tr'
      ? 'scaleX(-1)'
      : corner === 'bl'
        ? 'scaleY(-1)'
        : corner === 'br'
          ? 'scale(-1, -1)'
          : undefined;

  const roseMain =
    tone === 'peach-sakura'
      ? ['#FFF6EF', '#FFC5A8', '#E97D6B']
      : tone === 'royal-pastel'
        ? ['#FFF8FC', '#E6B8FF', '#9B5DE5']
        : ['#FFF6FA', '#FFB2D8', '#DB579C'];

  const sakuraColors =
    tone === 'peach-sakura'
      ? ['#FFF9F6', '#FFD5DE', '#F69AB6']
      : ['#FFF8FD', '#FFD1EC', '#EE88C6'];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none ${active ? '' : 'offscreen-paused'} ${className}`}
      style={{ transform: flipTransform }}
    >
      <div
        className="w-full h-full animate-floral-sway"
        style={{ animationDelay: delay }}
      >
        <svg viewBox="0 0 140 140" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <radialGradient id={`${uid}-rose`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor={roseMain[0]} />
              <stop offset="48%" stopColor={roseMain[1]} />
              <stop offset="100%" stopColor={roseMain[2]} />
            </radialGradient>

            <radialGradient id={`${uid}-sakura`} cx="38%" cy="32%" r="70%">
              <stop offset="0%" stopColor={sakuraColors[0]} />
              <stop offset="52%" stopColor={sakuraColors[1]} />
              <stop offset="100%" stopColor={sakuraColors[2]} />
            </radialGradient>

            <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B8FFE4" />
              <stop offset="52%" stopColor="#5FDAB5" />
              <stop offset="100%" stopColor="#268A73" />
            </linearGradient>

            <linearGradient id={`${uid}-lavender`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F5EBFF" />
              <stop offset="48%" stopColor="#C79BFF" />
              <stop offset="100%" stopColor="#7C4ED8" />
            </linearGradient>

            <linearGradient id={`${uid}-branch`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE4CA" />
              <stop offset="100%" stopColor="#B68B9C" />
            </linearGradient>

            <linearGradient id={`${uid}-wing`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE2F4" />
              <stop offset="55%" stopColor="#B8EFFF" />
              <stop offset="100%" stopColor="#D8B8FF" />
            </linearGradient>
          </defs>

          {/* Delicate curved blossom branches */}
          <path
            d="M14 118 C16 74, 34 38, 114 16"
            stroke={`url(#${uid}-branch)`}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M26 78 C54 68, 74 58, 92 40"
            stroke={`url(#${uid}-branch)`}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          <path
            d="M44 46 C40 28, 52 16, 66 8"
            stroke={`url(#${uid}-branch)`}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeOpacity="0.75"
          />

          {/* Mint-Sage Translucent Leaves */}
          {[
            { x: 24, y: 90, rot: -55, sc: 1.05 },
            { x: 46, y: 66, rot: 25, sc: 0.95 },
            { x: 64, y: 38, rot: -34, sc: 1.0 },
            { x: 88, y: 30, rot: 46, sc: 0.85 },
            { x: 20, y: 46, rot: -18, sc: 0.9 },
          ].map((leaf, idx) => (
            <g
              key={idx}
              transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.sc})`}
            >
              <path
                d="M0 0 C5.5 -4 6 -12.5 0 -17 C-6 -12.5 -5.5 -4 0 0 Z"
                fill={`url(#${uid}-leaf)`}
                stroke="#F5FFFA"
                strokeWidth="0.55"
                strokeOpacity="0.82"
              />
              <line x1="0" y1="-1" x2="0" y2="-14.5" stroke="#FFFFFF" strokeWidth="0.45" strokeOpacity="0.65" />
            </g>
          ))}

          {/* Lavender Flower Sprig */}
          <g transform="translate(64, 12) rotate(14)">
            <line x1="0" y1="26" x2="0" y2="0" stroke="#9EE6CA" strokeWidth="1.1" />
            {[
              { x: 0, y: 2, r: 2.3 },
              { x: -3.2, y: 6, r: 2.4 },
              { x: 3.2, y: 7, r: 2.4 },
              { x: -3.5, y: 12, r: 2.6 },
              { x: 3.4, y: 13, r: 2.6 },
              { x: -2.8, y: 18, r: 2.4 },
              { x: 2.8, y: 19, r: 2.4 },
            ].map((bud, i) => (
              <ellipse
                key={i}
                cx={bud.x}
                cy={bud.y}
                rx={bud.r}
                ry={bud.r * 1.32}
                fill={`url(#${uid}-lavender)`}
                stroke="#FFF8FF"
                strokeWidth="0.4"
              />
            ))}
          </g>

          {/* Primary Layered 3D Pastel Rose */}
          <g transform="translate(38, 42)">
            <g className="animate-flower-bloom-slow" style={{ animationDelay: delay }}>
              <circle cx="1" cy="2" r="22" fill="rgba(10, 8, 28, 0.45)" />
              {/* Outer rose petals */}
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 -3 C8.5 -5.5 13 -15.5 6.5 -20 C2.5 -22 -2.5 -22 -6.5 -20 C-13 -15.5 -8.5 -5.5 0 -3 Z"
                  fill={`url(#${uid}-rose)`}
                  stroke="#FFF9FC"
                  strokeWidth="0.6"
                />
              ))}
              {/* Mid overlapping rose petals */}
              {[30, 102, 174, 246, 318].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 -2 C5.8 -4.2 8.2 -11 3.6 -14 C1 -15.2 -1 -15.2 -3.6 -14 C-8.2 -11 -5.8 -4.2 0 -2 Z"
                  fill={`url(#${uid}-rose)`}
                  fillOpacity="0.95"
                  stroke="#FFFFFF"
                  strokeWidth="0.55"
                />
              ))}
              {/* Inner spiral rose bud */}
              {[0, 120, 240].map((deg) => (
                <path
                  key={deg}
                  transform={`rotate(${deg})`}
                  d="M0 0 C3.8 -2 5.4 -6.6 1.2 -8.2 C-2 -8.8 -4.8 -5.2 0 0 Z"
                  fill="#FFF4F9"
                  stroke={roseMain[2]}
                  strokeWidth="0.45"
                />
              ))}
              <circle cx="0" cy="0" r="2.6" fill="#FFE6A3" />
            </g>
          </g>

          {/* Blooming 5-Petal Cherry Blossoms */}
          {[
            { x: 94, y: 26, sc: 0.96, d: '0.7s' },
            { x: 24, y: 98, sc: 0.88, d: '1.6s' },
            { x: 76, y: 60, sc: 0.72, d: '2.2s' },
          ].map((sakura, i) => (
            <g
              key={i}
              transform={`translate(${sakura.x}, ${sakura.y}) scale(${sakura.sc})`}
            >
              <g className="animate-flower-bloom-slow" style={{ animationDelay: sakura.d }}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <path
                    key={deg}
                    transform={`rotate(${deg})`}
                    d="M0 -1.8 C4.6 -4.2 6.6 -9.6 3.5 -12.6 C1.8 -14 0.7 -12.3 0 -11.3 C-0.7 -12.3 -1.8 -14 -3.5 -12.6 C-6.6 -9.6 -4.6 -4.2 0 -1.8 Z"
                    fill={`url(#${uid}-sakura)`}
                    stroke="#FFF9FC"
                    strokeWidth="0.52"
                  />
                ))}
                <circle cx="0" cy="0" r="2.4" fill="#FFE6A8" stroke="#FFF9FC" strokeWidth="0.45" />
              </g>
            </g>
          ))}

          {/* Pearl Beads & Diamond Flower Sparkles */}
          <circle cx="56" cy="70" r="2.3" fill="#FFF9FC" />
          <circle cx="108" cy="18" r="1.9" fill="#FFE8F6" />
          <path
            d="M116 38 L117.3 41.7 L121 43 L117.3 44.3 L116 48 L114.7 44.3 L111 43 L114.7 41.7 Z"
            fill="#FFE6A3"
            className="animate-flower-sparkle"
            style={{ animationDelay: '0.8s' }}
          />
          <path
            d="M16 122 L17.1 125.9 L21 127 L17.1 128.1 L16 132 L14.9 128.1 L11 127 L14.9 125.9 Z"
            fill="#FFBBE0"
            className="animate-flower-sparkle"
            style={{ animationDelay: '1.9s' }}
          />

          {/* Floating Flower Petals drifting gently */}
          <g transform="translate(88, 78)">
            <path
              d="M0 0 C3.5 -2.5 5.5 -6.5 2 -8.5 C-1 -9.5 -3.5 -5 0 0 Z"
              fill="#FFC2E0"
              fillOpacity="0.88"
              stroke="#FFF9FC"
              strokeWidth="0.4"
              className="animate-petal-float-a"
            />
          </g>
          <g transform="translate(54, 102)">
            <path
              d="M0 0 C3 -2.2 4.8 -5.8 1.8 -7.5 C-0.8 -8.5 -3 -4.5 0 0 Z"
              fill="#DEC8FF"
              fillOpacity="0.85"
              stroke="#FFF9FC"
              strokeWidth="0.4"
              className="animate-petal-float-b"
              style={{ animationDelay: '1.4s' }}
            />
          </g>

          {/* Optional fluttering mini Pastel Butterfly */}
          {withButterfly ? (
            <g transform="translate(96, 56)">
              <g className="animate-crystal-butterfly-a">
                <g className="butterfly-wing-left" style={{ ['--flap-duration' as string]: '1.15s' }}>
                  <path
                    d="M0 0 C-4 -8 -13 -9 -13 -2 C-13 2 -6 4 0 1 Z"
                    fill={`url(#${uid}-wing)`}
                    stroke="#FFF9FC"
                    strokeWidth="0.55"
                  />
                  <path
                    d="M0 2 C-5 3 -10 8 -7 11 C-4 13 -1 8 0 3 Z"
                    fill={`url(#${uid}-wing)`}
                    fillOpacity="0.86"
                    stroke="#FFF9FC"
                    strokeWidth="0.45"
                  />
                </g>
                <g className="butterfly-wing-right" style={{ ['--flap-duration' as string]: '1.15s' }}>
                  <path
                    d="M0 0 C4 -8 13 -9 13 -2 C13 2 6 4 0 1 Z"
                    fill={`url(#${uid}-wing)`}
                    stroke="#FFF9FC"
                    strokeWidth="0.55"
                  />
                  <path
                    d="M0 2 C5 3 10 8 7 11 C4 13 1 8 0 3 Z"
                    fill={`url(#${uid}-wing)`}
                    fillOpacity="0.86"
                    stroke="#FFF9FC"
                    strokeWidth="0.45"
                  />
                </g>
                <ellipse cx="0" cy="1.5" rx="1.1" ry="4.6" fill="#F8EFFF" />
              </g>
            </g>
          ) : null}
        </svg>
      </div>
    </div>
  );
}

/**
 * Free-floating Pastel Flower Petals drifting quietly in outer decorative margins
 * of letter & message sections without disturbing text legibility.
 */
export function FloatingPetalsTrail({
  className = '',
}: {
  className?: string;
}) {
  const { ref, active } = useViewportActive<HTMLDivElement>('200px 0px');

  const petals = [
    { x: 18, y: 24, color: '#FFC2E2', rot: -18, anim: 'animate-petal-float-a', delay: '0s' },
    { x: 54, y: 72, color: '#FFD6BE', rot: 26, anim: 'animate-petal-float-b', delay: '1.2s' },
    { x: 32, y: 128, color: '#DBC2FF', rot: -28, anim: 'animate-petal-float-c', delay: '2.1s' },
    { x: 64, y: 176, color: '#FFF4FA', rot: 14, anim: 'animate-petal-float-a', delay: '0.8s' },
  ];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none ${active ? '' : 'offscreen-paused'} ${className}`}
    >
      <svg viewBox="0 0 88 210" fill="none" className="w-full h-full overflow-visible">
        {petals.map((p, idx) => (
          <g key={idx} transform={`translate(${p.x}, ${p.y}) rotate(${p.rot})`}>
            <path
              d="M0 0 C4.5 -3.2 6.8 -8.8 2.6 -11.4 C-1.4 -12.6 -4.6 -6.5 0 0 Z"
              fill={p.color}
              fillOpacity="0.85"
              stroke="#FFF9FC"
              strokeWidth="0.45"
              className={p.anim}
              style={{ animationDelay: p.delay }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
