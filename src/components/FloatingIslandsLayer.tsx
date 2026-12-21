import { useEffect, useId, useRef } from 'react';
import { ButterflySvg } from './ButterflySvg';

/**
 * Detailed vector-3D Floating Fantasy Island featuring crystalline rock underside,
 * miniature spires/castle, glowing bioluminescent trees, animated cascading waterfall,
 * misty clouds, distant mountain silhouette, and ambient star sparkles.
 */
function FantasyIslandArtwork({
  variant,
  className = '',
}: {
  variant: 'citadel' | 'sanctuary' | 'moonspire';
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');

  const isCitadel = variant === 'citadel';
  const isMoonspire = variant === 'moonspire';

  return (
    <svg
      viewBox="0 0 320 280"
      fill="none"
      aria-hidden="true"
      className={`select-none pointer-events-none overflow-visible ${className}`}
    >
      <defs>
        <linearGradient id={`${uid}-rock-a`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B2E78" />
          <stop offset="48%" stopColor="#1A245E" />
          <stop offset="100%" stopColor="#081236" />
        </linearGradient>
        <linearGradient id={`${uid}-rock-b`} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#6F54B8" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#263B8A" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#0A1842" />
        </linearGradient>
        <linearGradient id={`${uid}-grass`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2C7A9E" />
          <stop offset="50%" stopColor="#58D8D8" />
          <stop offset="100%" stopColor="#826BE8" />
        </linearGradient>
        <linearGradient id={`${uid}-water`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E4FCFF" stopOpacity="0.92" />
          <stop offset="32%" stopColor="#48E5FF" stopOpacity="0.72" />
          <stop offset="72%" stopColor="#6A8BFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#9D6BFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-spire`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EAF7FF" />
          <stop offset="46%" stopColor="#9D8BFF" />
          <stop offset="100%" stopColor="#263074" />
        </linearGradient>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor={isMoonspire ? 'rgba(157,107,255,0.28)' : 'rgba(72,229,255,0.24)'} />
          <stop offset="56%" stopColor="rgba(128,88,240,0.09)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <radialGradient id={`${uid}-tree-glow`} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F5FAFF" />
          <stop offset="38%" stopColor={isCitadel ? '#68F0FF' : '#FFB8EA'} />
          <stop offset="100%" stopColor={isCitadel ? '#3B6BFF' : '#8D5CFF'} />
        </radialGradient>
        <radialGradient id={`${uid}-cloud`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DCEBFF" stopOpacity="0.38" />
          <stop offset="60%" stopColor="#8C80E8" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#020B25" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft celestial ambient aura around island */}
      <ellipse cx="160" cy="128" rx="138" ry="88" fill={`url(#${uid}-aura)`} />

      {/* Distant misty mountain ridge silhouette behind island */}
      <path
        d="M42 122 L84 82 L116 106 L152 68 L194 102 L226 78 L272 122 Z"
        fill="#1E2B6B"
        fillOpacity="0.42"
      />

      {/* Animated drifting cloud wisps behind & below */}
      <g className="island-cloud-drift">
        <ellipse cx="92" cy="140" rx="58" ry="18" fill={`url(#${uid}-cloud)`} />
        <ellipse cx="222" cy="150" rx="52" ry="15" fill={`url(#${uid}-cloud)`} />
      </g>

      {/* Floating crystalline miniature pebble rocks orbiting underside */}
      <polygon points="84,186 96,180 92,202" fill={`url(#${uid}-rock-b)`} opacity="0.88" />
      <polygon points="228,196 242,188 236,214" fill={`url(#${uid}-rock-b)`} opacity="0.82" />
      <polygon points="122,226 132,220 128,238" fill="#5246A6" opacity="0.72" />

      {/* Sculpted rocky underside (layered facets for true 3D volume) */}
      <path
        d="M64 128 L256 128 L236 164 L208 188 L178 212 L158 242 L134 204 L98 176 Z"
        fill={`url(#${uid}-rock-a)`}
      />
      <path
        d="M84 128 L160 128 L158 242 L134 204 L98 176 Z"
        fill={`url(#${uid}-rock-b)`}
        opacity="0.58"
      />
      <path
        d="M160 128 L236 128 L220 162 L188 184 L158 242 Z"
        fill="#101C4D"
        opacity="0.72"
      />
      {/* Crystalline amethyst/cyan glowing veins along rock underside */}
      <path
        d="M116 142 L136 178 L148 166 L158 214"
        stroke="#48E5FF"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M210 140 L194 172 L178 192"
        stroke="#C59BFF"
        strokeOpacity="0.48"
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Lush bioluminescent top rim meadow */}
      <ellipse cx="160" cy="128" rx="98" ry="20" fill="#183A6E" />
      <path
        d="M62 128 Q94 108 142 114 Q176 106 218 114 Q244 118 258 128 Q216 142 160 142 Q104 142 62 128 Z"
        fill={`url(#${uid}-grass)`}
        fillOpacity="0.86"
      />
      <path
        d="M78 128 Q120 116 164 120 Q210 116 244 128"
        stroke="#E4FCFF"
        strokeOpacity="0.42"
        strokeWidth="1.1"
        fill="none"
      />

      {/* Cascading shimmering Waterfall */}
      <g>
        <path
          d={
            isMoonspire
              ? 'M186 132 Q196 134 202 132 L208 258 L184 258 Z'
              : 'M118 134 Q126 136 134 134 L140 256 L112 256 Z'
          }
          fill={`url(#${uid}-water)`}
        />
        <path
          d={isMoonspire ? 'M192 133 L194 248' : 'M122 135 L121 246'}
          stroke="#F5FAFF"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeDasharray="10 12"
          className="island-waterfall-flow"
        />
        <path
          d={isMoonspire ? 'M199 135 L201 242' : 'M129 136 L131 242'}
          stroke="#7EF2FF"
          strokeOpacity="0.58"
          strokeWidth="1.1"
          strokeDasharray="7 14"
          className="island-waterfall-flow"
          style={{ animationDelay: '-0.8s' }}
        />
      </g>

      {/* Fantasy Castle / Observatory Architecture */}
      {isCitadel && (
        <g>
          {/* Main Keep */}
          <rect x="132" y="84" width="54" height="36" rx="2" fill={`url(#${uid}-spire)`} opacity="0.94" />
          <rect x="148" y="62" width="24" height="58" fill={`url(#${uid}-spire)`} />
          {/* Tall Spire Roofs */}
          <polygon points="145,64 160,24 175,64" fill="#6F4AD8" />
          <polygon points="126,86 138,54 150,86" fill="#4676EA" />
          <polygon points="170,86 182,54 194,86" fill="#4676EA" />
          {/* Side turrets */}
          <rect x="130" y="86" width="16" height="34" fill="#323F92" />
          <rect x="174" y="86" width="16" height="34" fill="#323F92" />
          {/* Golden glowing arched castle windows */}
          <circle cx="160" cy="78" r="3" fill="#FFE6A3" />
          <rect x="157.5" y="96" width="5" height="9" rx="2.5" fill="#FFD466" />
          <rect x="136" y="96" width="3.5" height="6" rx="1.75" fill="#FFE6A3" />
          <rect x="180" y="96" width="3.5" height="6" rx="1.75" fill="#FFE6A3" />
          {/* Finial Star */}
          <path d="M160 15 L162 21 L168 23 L162 25 L160 31 L158 25 L152 23 L158 21 Z" fill="#FFE8A3" />
        </g>
      )}

      {isMoonspire && (
        <g>
          {/* Crescent Moon Sanctuary Tower */}
          <rect x="144" y="72" width="28" height="48" rx="3" fill={`url(#${uid}-spire)`} />
          <polygon points="140,74 158,34 176,74" fill="#7C52E8" />
          <circle cx="158" cy="90" r="4.5" fill="#FFE6A3" />
          <rect x="155" y="103" width="6" height="12" rx="3" fill="#48E5FF" opacity="0.88" />
          {/* Floating Golden Crescent Above Spire */}
          <path
            d="M162 10 A12 12 0 1 0 171 28 A9 9 0 1 1 162 10 Z"
            fill="#FFD466"
          />
          <rect x="114" y="96" width="20" height="24" rx="2" fill="#324098" />
          <polygon points="111,98 124,72 137,98" fill="#5D48C8" />
          <circle cx="124" cy="107" r="2.2" fill="#FFE6A3" />
        </g>
      )}

      {variant === 'sanctuary' && (
        <g>
          {/* Crystal Gazebo Pavilion */}
          <path d="M132 118 Q160 80 188 118 Z" fill="#4672EA" fillOpacity="0.45" stroke="#9CEBFF" strokeWidth="1" />
          <line x1="142" y1="98" x2="142" y2="119" stroke="#D8F8FF" strokeWidth="1.2" />
          <line x1="160" y1="90" x2="160" y2="119" stroke="#FFE6A3" strokeWidth="1.3" />
          <line x1="178" y1="98" x2="178" y2="119" stroke="#D8F8FF" strokeWidth="1.2" />
          <circle cx="160" cy="107" r="4.2" fill="#FFD466" />
        </g>
      )}

      {/* Glowing Fantasy Trees framing the castle/sanctuary */}
      <g>
        {/* Left Tree */}
        <path d="M96 126 Q98 108 94 98" stroke="#4D3D7A" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="94" cy="96" rx="18" ry="13" fill={`url(#${uid}-tree-glow)`} opacity="0.9" />
        <ellipse cx="103" cy="102" rx="11" ry="8" fill="#A8E8FF" opacity="0.72" />
        {/* Right Tree */}
        <path d="M222 126 Q220 106 226 94" stroke="#4D3D7A" strokeWidth="3.8" strokeLinecap="round" />
        <ellipse cx="226" cy="92" rx="21" ry="15" fill={`url(#${uid}-tree-glow)`} opacity="0.9" />
        <ellipse cx="214" cy="100" rx="12" ry="9" fill="#E8C6FF" opacity="0.72" />
        {/* Blossom petals near ground */}
        <circle cx="86" cy="122" r="2.2" fill="#FFD0EA" />
        <circle cx="210" cy="123" r="2.4" fill="#82F2FF" />
        <circle cx="238" cy="122" r="2" fill="#FFE6A3" />
      </g>

      {/* Subtle twinkling starlight sparks around the floating island */}
      <path
        d="M52 72 L53.6 76.4 L58 78 L53.6 79.6 L52 84 L50.4 79.6 L46 78 L50.4 76.4 Z"
        fill="#FFD466"
        className="animate-star-twinkle-slow"
      />
      <path
        d="M262 66 L263.4 69.8 L267 71 L263.4 72.2 L262 76 L260.6 72.2 L257 71 L260.6 69.8 Z"
        fill="#48E5FF"
        className="animate-star-twinkle-slow"
        style={{ animationDelay: '1.1s' }}
      />
      <path
        d="M276 154 L277.2 157.2 L280 158 L277.2 158.8 L276 162 L274.8 158.8 L272 158 L274.8 157.2 Z"
        fill="#D8B4FF"
        className="animate-star-twinkle-slow"
        style={{ animationDelay: '2.1s' }}
      />
    </svg>
  );
}

/**
 * Celestial Floating Islands Layer placed quietly in the outer background edges
 * with subtle scroll-linked 3D parallax so islands drift peacefully behind content
 * without ever blocking text, buttons, or profile photos.
 */
export function FloatingIslandsLayer() {
  const islandRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Skip per-frame fixed SVG transform mutations on touch/mobile so native momentum scroll stays 60/120fps.
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches || window.innerWidth < 768) {
      return;
    }

    let rafId = 0;
    const speeds = [0.06, -0.05, 0.045, -0.06];

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      islandRefs.current.forEach((el, idx) => {
        if (!el || el.offsetParent === null) return;
        const shift = (y * speeds[idx % speeds.length]).toFixed(1);
        el.style.transform = `translate3d(0, ${shift}px, 0)`;
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
    >
      {/* Upper-Left Distant Citadel Island (subtle on mobile, rich on desktop) */}
      <div
        ref={(el) => {
          islandRefs.current[0] = el;
        }}
        className="absolute -left-24 top-[14vh] w-[150px] opacity-[0.26] sm:opacity-[0.42] sm:-left-16 lg:-left-6 lg:w-[235px] xl:w-[270px] will-change-transform"
      >
        <div className="island-levitate-a relative">
          <FantasyIslandArtwork variant="citadel" className="w-full h-auto" />
          <div className="hidden lg:block absolute top-10 right-2 animate-float-b opacity-85">
            <ButterflySvg size={22} variant="cyan" flapDuration="0.9s" />
          </div>
        </div>
      </div>

      {/* Upper-Right Moonspire Island */}
      <div
        ref={(el) => {
          islandRefs.current[1] = el;
        }}
        className="absolute -right-24 top-[28vh] w-[142px] opacity-[0.24] sm:opacity-[0.4] sm:-right-16 lg:-right-8 lg:w-[220px] xl:w-[255px] will-change-transform"
      >
        <div className="island-levitate-b relative">
          <FantasyIslandArtwork variant="moonspire" className="w-full h-auto" />
          <div className="hidden lg:block absolute top-14 left-4 animate-float-a opacity-80">
            <ButterflySvg size={20} variant="violet" flapDuration="0.86s" className="-rotate-12" />
          </div>
        </div>
      </div>

      {/* Lower-Left Sanctuary Island (desktop/tablet parallax depth) */}
      <div
        ref={(el) => {
          islandRefs.current[2] = el;
        }}
        className="hidden md:block absolute -left-20 top-[68vh] w-[185px] lg:-left-8 lg:w-[215px] opacity-[0.34] will-change-transform"
      >
        <div className="island-levitate-b relative">
          <FantasyIslandArtwork variant="sanctuary" className="w-full h-auto" />
        </div>
      </div>

      {/* Lower-Right Distant Citadel Island */}
      <div
        ref={(el) => {
          islandRefs.current[3] = el;
        }}
        className="hidden lg:block absolute -right-14 top-[74vh] w-[205px] opacity-[0.32] will-change-transform"
      >
        <div className="island-levitate-a relative">
          <FantasyIslandArtwork variant="citadel" className="w-full h-auto -scale-x-100" />
        </div>
      </div>
    </div>
  );
}
