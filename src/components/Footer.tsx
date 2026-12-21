import { ArrowUp } from 'lucide-react';
import { EXACT_COPY, NAV_ITEMS } from '../data/dreamDiaryData';
import { ButterflySvg } from './ButterflySvg';
import { StarSpark } from './CelestialOrnaments';
import { useViewportActive } from '../hooks/useViewportActive';

interface FooterProps {
  onInteractiveHover?: () => void;
}

const FOOTER_STARS = [
  { left: '5%', top: '22%', size: 3.1, opacity: 0.78, color: '#FFD466', sparkle: true, delay: '0.2s' },
  { left: '13%', top: '68%', size: 2.4, opacity: 0.58, color: '#B9F2FF', sparkle: false, delay: '1.1s' },
  { left: '19%', top: '38%', size: 2.8, opacity: 0.68, color: '#D8C2FF', sparkle: true, delay: '2.2s' },
  { left: '28%', top: '16%', size: 3.4, opacity: 0.76, color: '#FFD466', sparkle: true, delay: '0.8s' },
  { left: '41%', top: '78%', size: 2.3, opacity: 0.54, color: '#D4C2FF', sparkle: false, delay: '1.6s' },
  { left: '58%', top: '18%', size: 2.9, opacity: 0.72, color: '#FFA4DC', sparkle: true, delay: '2.5s' },
  { left: '72%', top: '66%', size: 3.4, opacity: 0.78, color: '#FFD466', sparkle: true, delay: '0.4s' },
  { left: '84%', top: '24%', size: 2.6, opacity: 0.64, color: '#48E5FF', sparkle: false, delay: '1.9s' },
  { left: '93%', top: '72%', size: 3.0, opacity: 0.74, color: '#FFD466', sparkle: true, delay: '1.3s' },
  { left: '88%', top: '44%', size: 2.6, opacity: 0.62, color: '#48E5FF', sparkle: true, delay: '2.8s' },
  { left: '8%', top: '82%', size: 2.2, opacity: 0.54, color: '#48E5FF', sparkle: false, delay: '0.6s' },
  { left: '78%', top: '46%', size: 2.0, opacity: 0.52, color: '#FF9CD6', sparkle: false, delay: '2.0s' },
];

export function Footer({ onInteractiveHover }: FooterProps) {
  const { ref: footerRef, active: inViewport } = useViewportActive<HTMLElement>('200px 0px');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer
      ref={footerRef}
      className={`relative z-10 bg-[#010514] pt-12 pb-[calc(3.25rem+env(safe-area-inset-bottom,0px))] sm:pt-16 sm:pb-14 px-4 sm:px-8 overflow-hidden${
        inViewport ? '' : ' offscreen-paused'
      }`}
    >
      {/* Glowing prismatic top horizon hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px bg-[linear-gradient(90deg,transparent_0%,rgba(72,229,255,0.55)_26%,rgba(255,212,102,0.75)_50%,rgba(157,107,255,0.55)_74%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[min(620px,100%)] sm:w-[620px] h-52 rounded-full bg-[radial-gradient(ellipse_at_50%_50%,rgba(0,168,255,0.22)_0%,rgba(157,107,255,0.14)_40%,transparent_74%)]"
      />

      {/* Subtle golden, cyan, violet & pink footer stars + constellation arcs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <svg
          viewBox="0 0 1200 320"
          fill="none"
          className="hidden md:block absolute inset-0 w-full h-full opacity-35"
        >
          <g stroke="#78E2FF" strokeWidth="0.7" strokeDasharray="3 4">
            <path d="M58 68 L142 124 L98 214 L182 246" />
            <path d="M1136 74 L1046 134 L1096 218 L1012 248" stroke="#D8B8FF" />
          </g>
        </svg>

        {FOOTER_STARS.map((st, i) =>
          st.sparkle ? (
            <svg
              key={i}
              viewBox="0 0 16 16"
              fill="none"
              className="absolute animate-star-twinkle-slow"
              style={{
                left: st.left,
                top: st.top,
                width: `${st.size * 3.5}px`,
                height: `${st.size * 3.5}px`,
                opacity: st.opacity,
                animationDelay: st.delay,
              }}
            >
              <circle cx="8" cy="8" r="6.8" fill={st.color} fillOpacity="0.16" />
              <circle cx="8" cy="8" r="3.6" fill={st.color} fillOpacity="0.26" />
              <path
                d="M8 0.5 L9.5 6.5 L15.5 8 L9.5 9.5 L8 15.5 L6.5 9.5 L0.5 8 L6.5 6.5 Z"
                fill={st.color}
              />
              <circle cx="8" cy="8" r="1.2" fill="#FFFFFF" />
            </svg>
          ) : (
            <span
              key={i}
              className="absolute rounded-full animate-star-twinkle-slow"
              style={{
                left: st.left,
                top: st.top,
                width: `${st.size}px`,
                height: `${st.size}px`,
                opacity: st.opacity,
                animationDelay: st.delay,
                backgroundColor: st.color,
                boxShadow: `0 0 10px ${st.color}`,
              }}
            />
          ),
        )}
      </div>

      {/* Subtle flanking butterflies: visible compact corner accents on mobile, original desktop placement on md+ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 top-5 scale-[0.62] origin-top-left md:scale-100 md:left-[9%] md:top-14 animate-float-a opacity-60"
      >
        <ButterflySvg size={32} variant="cyan" flapDuration="0.95s" className="-rotate-12" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-5 scale-[0.62] origin-top-right md:scale-100 md:right-[9%] md:top-16 animate-float-b opacity-55"
      >
        <ButterflySvg size={30} variant="violet" flapDuration="1.05s" className="rotate-12" />
      </div>

      <div className="relative max-w-[1000px] mx-auto flex flex-col items-center text-center">
        <p
          className="font-display font-extrabold text-xl sm:text-3xl tracking-[0.14em] sm:tracking-[0.16em] text-[#F5FAFF]"
          style={{ textShadow: '0 0 24px rgba(72, 229, 255, 0.42)' }}
        >
          {EXACT_COPY.brandTitle}
        </p>

        <p className="font-serif-poetic italic text-[1.08rem] sm:text-2xl text-[#D4EFFF] mt-2.5 sm:mt-4 max-w-xl leading-relaxed text-balance">
          &ldquo;{EXACT_COPY.introSubtitle}&rdquo;
        </p>

        <p className="text-[13px] sm:text-base text-[#A9CEF2] mt-2 sm:mt-3 max-w-lg leading-relaxed">
          {EXACT_COPY.footerThanks}
        </p>

        {/* Quiet navigation links mirror */}
        <nav
          aria-label="Footer navigation"
          className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2 text-[11px] sm:text-xs font-medium tracking-[0.1em] sm:tracking-[0.12em] text-[#96BEE7]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(item.id);
              }}
              className="hover:text-[#48E5FF] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#join"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('join');
            }}
            className="hover:text-[#48E5FF] transition-colors whitespace-nowrap"
          >
            JOIN US
          </a>
        </nav>

        {/* Utility action: Back to Top */}
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onMouseEnter={onInteractiveHover}
            onClick={scrollToTop}
            className="dream-btn-secondary inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.1em] text-[#E6F6FF] whitespace-nowrap shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5 text-[#48E5FF]" />
            <span>BACK TO TOP</span>
          </button>
        </div>

        <div className="relative mt-7 sm:mt-10 pt-5 sm:pt-6 w-full border-t border-white/10 text-[11px] sm:text-xs text-[#7BA4CE] tracking-wide">
          <StarSpark
            className="w-3 h-3 absolute left-1/2 -top-1.5 -translate-x-1/2"
            color="#FFE699"
            glowColor="rgba(255, 212, 102, 0.9)"
          />
          <span>DREAM DIARY &mdash; Where Every Dream Has a Story</span>
        </div>
      </div>
    </footer>
  );
}
