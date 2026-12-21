import { motion } from 'motion/react';
import { EXACT_COPY } from '../data/dreamDiaryData';
import { ButterflySvg } from './ButterflySvg';
import {
  CelestialCornerFiligree,
  SectionStarfieldOverlay,
} from './CelestialOrnaments';
import {
  AnimatedTeddyBear,
  FloatingPetalsTrail,
  FloralCornerCluster,
} from './RomanticDecorations';

export function ClosingSection() {
  return (
    <section
      aria-label="Closing community message"
      className="relative z-10 py-14 sm:py-28 px-4 sm:px-8 overflow-x-clip"
    >
      <SectionStarfieldOverlay variant="closing" />

      <div className="max-w-[920px] mx-auto relative">
        {/* Royal purple, magenta & cyan magical ambient lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 sm:-inset-20 rounded-full bg-[radial-gradient(ellipse_at_26%_45%,rgba(0,168,255,0.26)_0%,transparent_55%),radial-gradient(ellipse_at_74%_50%,rgba(157,107,255,0.3)_0%,transparent_56%),radial-gradient(ellipse_at_54%_22%,rgba(255,110,199,0.18)_0%,transparent_52%)]"
        />

        {/* Subtle orbiting butterflies positioned outside the text measure and floral corners */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 right-16 scale-[0.55] origin-top-right md:scale-100 md:-top-9 md:right-24 z-20 animate-float-a"
        >
          <ButterflySvg size={42} variant="violet" flapDuration="0.9s" className="rotate-12" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 left-16 scale-[0.55] origin-bottom-left md:scale-100 md:-bottom-9 md:left-24 z-20 animate-float-b"
        >
          <ButterflySvg size={38} variant="cyan" flapDuration="0.8s" className="-rotate-12" />
        </div>

        <div className="relative mt-4 sm:mt-0">
          <FloatingPetalsTrail className="hidden xl:block absolute top-1/4 -left-24 w-20 h-44 z-10" />
          <FloatingPetalsTrail className="hidden xl:block absolute top-1/4 -right-24 w-20 h-44 z-10 -scale-x-100" />

          {/* Cream Teddy Bear holding a sealed Heart Letter beside the message */}
          <AnimatedTeddyBear
            pose="letter"
            fur="cream"
            ribbonColor="#C988FF"
            delay="0.3s"
            className="absolute -top-9 left-2 w-[64px] h-[66px] md:-top-8 md:-left-11 lg:-left-14 md:w-[110px] md:h-[114px] lg:w-[124px] lg:h-[128px] z-30"
          />

          {/* Top-right royal pastel rose & lavender bouquet with butterfly */}
          <FloralCornerCluster
            corner="tr"
            tone="royal-pastel"
            withButterfly
            delay="0.6s"
            className="absolute -top-5 right-1 w-[64px] h-[64px] md:-top-7 md:-right-7 md:w-[118px] md:h-[118px] z-20"
          />

          {/* Bottom-left blush & lavender floral swag */}
          <FloralCornerCluster
            corner="bl"
            tone="blush-lavender"
            delay="1.3s"
            className="absolute -bottom-5 left-1 w-[64px] h-[64px] md:-bottom-7 md:-left-7 md:w-[116px] md:h-[116px] z-20"
          />

          {/* Caramel Teddy Bear offering a blooming 3D Pastel Rose */}
          <AnimatedTeddyBear
            pose="flower"
            fur="caramel"
            ribbonColor="#FF84C6"
            flipX
            delay="0.8s"
            className="absolute -bottom-8 right-2 w-[66px] h-[68px] md:-bottom-8 md:-right-11 lg:-right-14 md:w-[114px] md:h-[118px] lg:w-[128px] lg:h-[132px] z-30"
          />

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="dream-glass glow-border-frame relative rounded-2xl sm:rounded-3xl overflow-hidden"
            style={{
              background:
                'linear-gradient(145deg, rgba(28, 18, 86, 0.66) 0%, rgba(4, 15, 46, 0.9) 52%, rgba(1, 6, 22, 0.96) 100%)',
              borderColor: 'rgba(176, 128, 255, 0.42)',
            }}
          >
            {/* Top hairline glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-6 sm:inset-x-10 h-px bg-gradient-to-r from-transparent via-[#FF6EC7]/70 to-transparent"
            />
            <CelestialCornerFiligree position="tl" primary="#D8B8FF" secondary="#48E5FF" />
            <CelestialCornerFiligree position="tr" primary="#FFD466" secondary="#FF8AD6" />
            <CelestialCornerFiligree position="bl" primary="#48E5FF" secondary="#D8B8FF" />
            <CelestialCornerFiligree position="br" primary="#FF8AD6" secondary="#FFD466" />

            <div
              lang="bn"
              className="relative z-10 px-4 pt-10 pb-11 sm:px-12 sm:py-14 md:px-16 md:py-16 max-w-[64ch] mx-auto text-center space-y-3.5 sm:space-y-5 font-bn text-[14px] sm:text-[18.5px] leading-[1.82] sm:leading-[1.95] text-[#EFF7FF]"
            >
              <p className="inline-flex items-center gap-2 sm:gap-2.5 font-display text-[11px] sm:text-xs font-medium tracking-[0.18em] sm:tracking-[0.22em] text-[#DFC8FF] pb-0.5 sm:pb-1">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-2.5 h-2.5">
                  <path d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z" fill="#FFD466" />
                </svg>
                <span>04 &middot; Together We Shine</span>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-2.5 h-2.5">
                  <path d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z" fill="#FFD466" />
                </svg>
              </p>

              {EXACT_COPY.closingBengaliParagraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 2
                      ? 'text-[#CFEFFF] font-medium pt-2'
                      : 'text-[#EFF7FF]'
                  }
                >
                  {paragraph}
                </p>
              ))}

              <div aria-hidden="true" className="pt-3">
                <div className="section-celestial-divider mx-auto" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
