import { motion } from 'motion/react';
import { DREAM_ASSETS, EXACT_COPY } from '../data/dreamDiaryData';
import { ButterflySvg } from './ButterflySvg';
import { ResilientImage } from './ResilientImage';
import {
  CelestialCornerFiligree,
  SectionStarfieldOverlay,
} from './CelestialOrnaments';
import {
  AnimatedTeddyBear,
  FloatingPetalsTrail,
  FloralCornerCluster,
} from './RomanticDecorations';

export function WelcomeSection() {
  return (
    <section
      id="about"
      aria-labelledby="welcome-heading"
      className="relative z-10 py-16 sm:py-32 px-4 sm:px-8 scroll-mt-16 overflow-x-clip"
    >
      <SectionStarfieldOverlay variant="welcome" />

      <div className="max-w-[960px] mx-auto relative">
        {/* Soft blue, cyan, gold & rose-pink lateral illumination framing the reading container */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 sm:-inset-20 rounded-full bg-[radial-gradient(ellipse_at_24%_40%,rgba(0,168,255,0.26)_0%,transparent_54%),radial-gradient(ellipse_at_78%_34%,rgba(255,110,199,0.16)_0%,transparent_52%),radial-gradient(ellipse_at_52%_72%,rgba(157,107,255,0.2)_0%,transparent_64%)]"
        />

        {/* Floating decorative butterflies: compact inside safe corners on mobile, exact desktop placement on md+ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-0.5 scale-[0.52] origin-top-left opacity-80 md:opacity-100 md:scale-100 md:-top-6 md:-left-10 z-20 animate-float-a"
        >
          <ButterflySvg size={48} variant="cyan" flapDuration="0.82s" className="-rotate-12" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 right-1 scale-[0.5] origin-bottom-right opacity-80 md:opacity-100 md:scale-100 md:bottom-20 md:-right-14 z-20 animate-float-b"
        >
          <ButterflySvg size={52} variant="violet" flapDuration="0.94s" className="rotate-12" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute top-1/3 -right-14 z-20 animate-float-a opacity-80"
        >
          <ButterflySvg size={32} variant="aurora" flapDuration="0.72s" className="-rotate-6" />
        </div>

        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative text-center mb-7 sm:mb-12"
        >
          <p className="inline-flex items-center gap-2 sm:gap-2.5 text-[11px] sm:text-xs font-medium tracking-[0.18em] sm:tracking-[0.22em] text-[#94E2FF] mb-2.5 sm:mb-3 tabular-nums">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-2.5 h-2.5">
              <path d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z" fill="#FFD466" />
            </svg>
            <span>01 &middot; Our Story</span>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-2.5 h-2.5">
              <path d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z" fill="#FFD466" />
            </svg>
          </p>
          <h2
            id="welcome-heading"
            className="font-display font-extrabold text-[clamp(1.38rem,5.8vw,1.85rem)] sm:text-[clamp(1.9rem,4vw,3.1rem)] tracking-[0.05em] sm:tracking-[0.06em] dream-heading-gradient text-balance"
          >
            {EXACT_COPY.welcomeHeading}
          </h2>
          <div aria-hidden="true" className="section-celestial-divider mx-auto mt-3.5 sm:mt-5" />
        </motion.div>

        {/* Glassmorphism Container with Exact Verbatim Bengali Welcome Message */}
        <div className="relative mt-4 sm:mt-0">
          {/* Outer floating petals on wide desktop margins */}
          <FloatingPetalsTrail className="hidden xl:block absolute top-1/4 -left-24 w-20 h-44 z-10" />
          <FloatingPetalsTrail className="hidden xl:block absolute top-1/3 -right-24 w-20 h-44 z-10 -scale-x-100" />

          {/* Adorable Animated 3D Waving Teddy Bear (Mobile: top-left rim; Desktop: outer left flank) */}
          <AnimatedTeddyBear
            pose="waving"
            fur="caramel"
            ribbonColor="#FF88C6"
            delay="0.2s"
            className="absolute -top-9 left-2 w-[62px] h-[64px] md:-top-8 md:-left-11 lg:-left-14 md:w-[106px] md:h-[110px] lg:w-[120px] lg:h-[124px] z-30"
          />

          {/* Top-right blooming rose, cherry blossom & lavender corner bouquet */}
          <FloralCornerCluster
            corner="tr"
            tone="blush-lavender"
            withButterfly
            delay="0.4s"
            className="absolute -top-5 right-1 w-[66px] h-[66px] md:-top-7 md:-right-7 md:w-[120px] md:h-[120px] z-20"
          />

          {/* Bottom-left peach & sakura corner floral swag */}
          <FloralCornerCluster
            corner="bl"
            tone="peach-sakura"
            delay="1.1s"
            className="absolute -bottom-5 left-1 w-[64px] h-[64px] md:-bottom-7 md:-left-7 md:w-[114px] md:h-[114px] z-20"
          />

          {/* Sitting Cream Teddy Bear holding a glowing Blush Heart */}
          <AnimatedTeddyBear
            pose="heart"
            fur="cream"
            ribbonColor="#B384FF"
            delay="0.9s"
            className="absolute -bottom-8 right-2 w-[64px] h-[66px] md:-bottom-8 md:-right-11 lg:-right-14 md:w-[112px] md:h-[116px] lg:w-[126px] lg:h-[130px] z-30"
          />

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="dream-glass glow-border-frame relative rounded-2xl sm:rounded-3xl overflow-hidden"
          >
            {/* Blended glowing butterfly artwork in the background with strict dark contrast scrim */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <ResilientImage
                src={DREAM_ASSETS.magicButterflies}
                alt=""
                ariaHidden
                className="w-full h-full object-cover object-right opacity-[0.22] saturate-150"
              />
              <div className="absolute inset-0 bg-[linear-gradient(155deg,rgba(1,6,22,0.93)_0%,rgba(4,16,48,0.85)_48%,rgba(1,6,22,0.95)_100%)]" />
            </div>

            {/* Crafted celestial corner filigree ornaments */}
            <CelestialCornerFiligree position="tl" primary="#FFD466" secondary="#48E5FF" />
            <CelestialCornerFiligree position="tr" primary="#48E5FF" secondary="#D8B8FF" />
            <CelestialCornerFiligree position="bl" primary="#9D6BFF" secondary="#48E5FF" />
            <CelestialCornerFiligree position="br" primary="#FF8AD6" secondary="#FFD466" />

            <div
              lang="bn"
              className="relative z-10 px-4 pt-10 pb-11 sm:px-12 sm:py-14 md:px-16 md:py-16 max-w-[66ch] mx-auto space-y-3.5 sm:space-y-5 font-bn text-[14px] sm:text-[18px] leading-[1.84] sm:leading-[1.95] text-[#EFF7FF]"
            >
              {EXACT_COPY.welcomeBengaliParagraphs.map((paragraph, index) => {
                const isGreeting = index === 0;
                const isClosingCue = index === EXACT_COPY.welcomeBengaliParagraphs.length - 1;
                return (
                  <p
                    key={index}
                    className={
                      isGreeting
                        ? 'text-[17px] sm:text-2xl font-semibold text-[#8AEFFF] tracking-normal pb-0.5 sm:pb-1'
                        : isClosingCue
                          ? 'pt-2.5 sm:pt-3 text-[14.5px] sm:text-[19px] font-medium text-[#B9F2FF] border-t border-[#48E5FF]/15'
                          : 'text-[#EAF5FF]'
                    }
                  >
                    {paragraph}
                  </p>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
