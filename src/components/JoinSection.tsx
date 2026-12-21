import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Users } from 'lucide-react';
import { DREAM_ASSETS, EXACT_COPY, EXTERNAL_LINKS } from '../data/dreamDiaryData';
import { EnchantedDoorScene } from './EnchantedDoorScene';
import { ResilientImage } from './ResilientImage';
import {
  CelestialCornerFiligree,
  SectionStarfieldOverlay,
  StarSpark,
} from './CelestialOrnaments';
import {
  AnimatedTeddyBear,
  FloralCornerCluster,
} from './RomanticDecorations';

interface JoinSectionProps {
  onInteractiveHover?: () => void;
}

export function JoinSection({ onInteractiveHover }: JoinSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [mountDoorScene, setMountDoorScene] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMountDoorScene(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMountDoorScene(true);
          io.disconnect();
        }
      },
      { rootMargin: '850px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="join"
      aria-labelledby="join-heading"
      className="relative z-10 py-14 sm:py-36 px-4 sm:px-8 scroll-mt-16 overflow-hidden"
    >
      <SectionStarfieldOverlay variant="join" />

      {/* Broad balanced-cosmos prism nebula glow behind portal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_52%,rgba(7,85,217,0.36)_0%,rgba(157,107,255,0.24)_32%,rgba(255,110,199,0.12)_48%,rgba(1,5,20,0)_72%)]"
      />

      <div className="relative max-w-[1080px] mx-auto">
        {/* Pastel Floral Corner Bouquets framing the outer starry portal */}
        <FloralCornerCluster
          corner="tl"
          tone="blush-lavender"
          withButterfly
          delay="0.2s"
          className="absolute -top-4 -left-1 sm:-top-7 sm:-left-7 w-[60px] h-[60px] sm:w-[108px] sm:h-[108px] z-30"
        />
        <FloralCornerCluster
          corner="tr"
          tone="royal-pastel"
          delay="0.9s"
          className="absolute -top-4 -right-1 sm:-top-7 sm:-right-7 w-[60px] h-[60px] sm:w-[108px] sm:h-[108px] z-30"
        />
        <FloralCornerCluster
          corner="bl"
          tone="peach-sakura"
          delay="1.4s"
          className="hidden md:block absolute -bottom-7 -left-7 w-[108px] h-[108px] z-20"
        />
        <FloralCornerCluster
          corner="br"
          tone="blush-lavender"
          withButterfly
          delay="0.6s"
          className="absolute -bottom-4 -right-1 sm:-bottom-7 sm:-right-7 w-[60px] h-[60px] sm:w-[108px] sm:h-[108px] z-30"
        />

        {/* Mobile upper-corner peek Teddy; Desktop side-flank sitting Teddy Bears */}
        <AnimatedTeddyBear
          pose="heart"
          fur="cream"
          ribbonColor="#FF88C8"
          delay="0.4s"
          className="md:hidden absolute -top-9 right-3 w-[58px] h-[60px] z-30"
        />
        <AnimatedTeddyBear
          pose="heart"
          fur="cream"
          ribbonColor="#FF88C8"
          delay="0.4s"
          className="hidden md:block absolute -bottom-7 -left-10 lg:-left-12 w-[108px] lg:w-[122px] h-[112px] lg:h-[126px] z-30"
        />
        <AnimatedTeddyBear
          pose="waving"
          fur="caramel"
          ribbonColor="#A682FF"
          flipX
          delay="1.1s"
          className="hidden md:block absolute -bottom-6 -right-9 lg:-right-11 w-[94px] lg:w-[106px] h-[98px] lg:h-[110px] z-30"
        />
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="glow-border-frame relative rounded-2xl sm:rounded-[2rem] overflow-hidden border border-[#48E5FF]/38 shadow-[0_20px_54px_-20px_rgba(0,6,28,0.96),0_0_46px_-18px_rgba(0,168,255,0.36)] sm:shadow-[0_36px_100px_-24px_rgba(0,6,28,0.98),0_0_88px_-22px_rgba(0,168,255,0.42),0_0_110px_-34px_rgba(157,107,255,0.34)] bg-[#010514]"
        >
          {/* Blended uploaded starry arched portal artwork */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <ResilientImage
              src={DREAM_ASSETS.starryPortal}
              alt=""
              ariaHidden
              className="w-full h-full object-cover object-center opacity-76 scale-105 saturate-135 contrast-108"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(3,18,54,0.18)_0%,rgba(2,9,32,0.7)_58%,rgba(1,5,20,0.96)_100%)]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#010514]/96 via-[#010514]/32 to-[#010514]/76" />
          </div>

          {/* Live 3D Three.js Scroll-Opening Enchanted Royal Door (with 6 orbiting 3D butterflies) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-100"
          >
            {mountDoorScene && <EnchantedDoorScene />}
          </div>

          {/* Delicate corner filigree framing the portal card */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
            <CelestialCornerFiligree position="tl" primary="#FFD466" secondary="#48E5FF" />
            <CelestialCornerFiligree position="tr" primary="#48E5FF" secondary="#FFD466" />
            <CelestialCornerFiligree position="bl" primary="#9D6BFF" secondary="#48E5FF" />
            <CelestialCornerFiligree position="br" primary="#FF8AD6" secondary="#FFD466" />
          </div>

          {/* Foreground Semantic Content anchored with crisp readability */}
          <div className="relative z-20 min-h-[420px] sm:min-h-[600px] px-4 pt-12 pb-10 sm:px-12 sm:py-20 flex flex-col items-center justify-between text-center">
            <div className="max-w-2xl mx-auto">
              <p className="inline-flex items-center gap-2 sm:gap-2.5 text-[10.5px] sm:text-xs font-medium tracking-[0.16em] sm:tracking-[0.24em] text-[#A8EEFF] mb-2.5 sm:mb-3 tabular-nums drop-shadow-[0_2px_8px_rgba(1,5,20,0.9)]">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-2.5 h-2.5 shrink-0">
                  <path d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z" fill="#FFD466" />
                </svg>
                <span>05 &middot; Join The Community</span>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-2.5 h-2.5 shrink-0">
                  <path d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z" fill="#FFD466" />
                </svg>
              </p>
              <h2
                id="join-heading"
                className="font-display font-extrabold text-[clamp(1.38rem,6vw,1.9rem)] sm:text-[clamp(2rem,4.6vw,3.5rem)] leading-[1.1] sm:leading-[1.08] tracking-[0.05em] sm:tracking-[0.06em] text-[#F5FAFF] dream-title-glow text-balance"
              >
                {EXACT_COPY.joinHeading}
              </h2>
              <p className="font-serif-poetic italic font-medium text-[1.12rem] sm:text-[1.75rem] text-[#DCF5FF] mt-2.5 sm:mt-3.5 drop-shadow-[0_2px_14px_rgba(2,11,37,0.95)] text-balance">
                &ldquo;{EXACT_COPY.joinSubtitle}&rdquo;
              </p>
            </div>

            {/* Open central window allowing the 3D scroll-opening arched door to shine unobstructed */}
            <div aria-hidden="true" className="h-20 sm:h-44 w-full" />

            {/* Action cluster anchored at the base of the stardust path */}
            <div className="flex flex-col items-center gap-3.5 sm:gap-5 w-full max-w-xl mx-auto">
              <p
                lang="bn"
                className="font-bn text-[13.5px] sm:text-xl font-medium text-[#F2F9FF] leading-relaxed px-3.5 py-2 sm:px-5 sm:py-2 rounded-xl sm:rounded-2xl bg-[#020B25]/72 border border-[#48E5FF]/22 max-w-full"
              >
                {EXACT_COPY.joinBengaliPrompt}
              </p>

              <a
                href={EXTERNAL_LINKS.facebookGroup}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={onInteractiveHover}
                className="dream-btn-primary dream-btn-grand w-full max-w-[278px] sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-10 py-3 sm:py-[18px] rounded-full text-[10.5px] sm:text-sm md:text-base font-extrabold tracking-[0.07em] sm:tracking-[0.12em] leading-tight text-center text-[#F5FAFF] whitespace-normal sm:whitespace-nowrap shrink-0"
              >
                <Users className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span>VISIT DREAM DIARY GROUP</span>
                <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </a>

              <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs text-[#9CC5EE] tracking-wide">
                <StarSpark className="w-2.5 h-2.5 opacity-80" color="#48E5FF" />
                <span>Official Facebook Community &middot; Open to all dreamers</span>
                <StarSpark className="w-2.5 h-2.5 opacity-80" color="#FFD466" />
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
