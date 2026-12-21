import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, BookOpen, Compass, RotateCcw } from 'lucide-react';
import { DREAM_ASSETS, EXACT_COPY } from '../data/dreamDiaryData';
import {
  MagicalBookScene,
  type BookInteractionState,
  type MagicalBookHandle,
} from './MagicalBookScene';
import { ResilientImage } from './ResilientImage';
import { StarSpark } from './CelestialOrnaments';
import { HeroConstellations } from './HeroConstellations';

interface HeroSectionProps {
  onInteractiveHover?: () => void;
  onBookOpenStart?: () => void;
  onBookPageTurn?: () => void;
}

const CHAPTER_LABELS = [
  'Directory · All 9 Realms',
  'Illuminated Plates · I–V',
  'Illuminated Plates · VI–IX',
];

export function HeroSection({
  onInteractiveHover,
  onBookOpenStart,
  onBookPageTurn,
}: HeroSectionProps) {
  const bookRef = useRef<MagicalBookHandle | null>(null);
  const [bookState, setBookState] = useState<BookInteractionState>('closed');
  const [chapter, setChapter] = useState<number>(0);

  const scrollTo = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookStateChange = useCallback(
    (nextState: BookInteractionState, nextChapter: number) => {
      setBookState(nextState);
      setChapter(nextChapter);
    },
    [],
  );

  const handleBookOpenStart = useCallback(() => {
    onBookOpenStart?.();
  }, [onBookOpenStart]);

  const handleTurnPageAction = () => {
    bookRef.current?.turnPage();
  };

  const handleCloseBookAction = () => {
    bookRef.current?.closeBook();
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (bookState === 'closed') {
      bookRef.current?.openBook();
    } else if (bookState === 'open') {
      bookRef.current?.turnPage();
    }
  };

  const isBusy =
    bookState === 'opening' ||
    bookState === 'turning' ||
    bookState === 'closing';
  const isOpenOrTurning = bookState === 'open' || bookState === 'turning';

  const stageHint =
    bookState === 'closed'
      ? 'Click or tap the book to open Dream Diary'
      : bookState === 'opening'
        ? 'Opening Dream Diary...'
        : bookState === 'closing'
          ? 'Closing Dream Diary...'
          : bookState === 'turning'
            ? 'Turning the page...'
            : `${CHAPTER_LABELS[chapter % CHAPTER_LABELS.length]} · Click the book to turn a page`;

  return (
    <section
      id="home"
      aria-label="Dream Diary Hero"
      className="relative min-h-[100svh] flex flex-col items-center justify-between pt-20 sm:pt-28 pb-6 sm:pb-8 overflow-hidden"
    >
      {/* Subtle blended uploaded banner atmosphere veiled for cinematic deep-blue lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <ResilientImage
          src={DREAM_ASSETS.bannerHero}
          alt=""
          ariaHidden
          loading="eager"
          className="w-full h-full object-cover object-center opacity-[0.18] scale-105 saturate-130 transform-gpu"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_62%,rgba(0,156,255,0.24)_0%,rgba(62,38,148,0.22)_32%,rgba(2,11,37,0.74)_58%,rgba(1,5,20,0.92)_88%)]" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#010514] via-[#010514]/76 to-transparent" />
      </div>

      <HeroConstellations />

      {/* Primary Semantic Content Stage */}
      <div className="relative z-20 w-full max-w-[1000px] mx-auto px-4 sm:px-8 text-center flex flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-extrabold text-[clamp(1.85rem,8.4vw,2.6rem)] sm:text-[clamp(2.75rem,6.8vw,5.4rem)] leading-[1.04] sm:leading-[1.02] tracking-[0.07em] sm:tracking-[0.11em] text-[#F5FAFF] dream-title-glow text-balance max-w-full"
        >
          {EXACT_COPY.brandTitle}
        </motion.h1>

        {/* Luminous slender prismatic light bar with golden starlight center & flanking diamond sparks */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0.25, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex items-center justify-center w-52 sm:w-96 mt-2.5 sm:mt-3.5 mb-3.5 sm:mb-5"
        >
          <StarSpark
            className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 opacity-85 animate-star-twinkle-slow"
            color="#48E5FF"
            glowColor="rgba(72, 229, 255, 0.8)"
          />
          <div className="relative flex-1 h-[2px] mx-2 rounded-full bg-gradient-to-r from-transparent via-[#48E5FF] to-transparent shadow-[0_0_24px_rgba(72,229,255,0.88),0_0_40px_rgba(157,107,255,0.48)]">
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 sm:w-28 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#FFE8A3] to-transparent" />
            <StarSpark
              className="w-3 h-3 sm:w-3.5 sm:h-3.5 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              color="#FFE699"
              glowColor="rgba(255, 212, 102, 0.95)"
            />
          </div>
          <StarSpark
            className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 opacity-85 animate-star-twinkle-slow"
            color="#D8B8FF"
            glowColor="rgba(157, 107, 255, 0.8)"
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif-poetic italic font-medium text-[1.18rem] sm:text-3xl md:text-[2rem] text-[#CFEFFF] tracking-[0.02em] leading-snug text-balance"
        >
          &ldquo;{EXACT_COPY.heroSubtitle}&rdquo;
        </motion.p>

        <motion.p
          lang="bn"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="font-bn text-[13.5px] sm:text-lg md:text-[1.15rem] text-[#EAF5FF] leading-[1.78] sm:leading-[1.9] max-w-[60ch] mt-3.5 sm:mt-5 drop-shadow-[0_2px_12px_rgba(2,11,37,0.9)]"
        >
          {EXACT_COPY.heroBengaliDescription}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4 w-full sm:w-auto"
        >
          <button
            type="button"
            onMouseEnter={onInteractiveHover}
            onClick={() => scrollTo('about')}
            className="dream-btn-primary dream-btn-grand w-full max-w-[268px] sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-2 sm:gap-2.5 px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-full text-[11px] sm:text-sm font-bold tracking-[0.09em] sm:tracking-[0.11em] text-[#F5FAFF] whitespace-nowrap shrink-0"
          >
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>EXPLORE OUR COMMUNITY</span>
          </button>

          <button
            type="button"
            onMouseEnter={onInteractiveHover}
            onClick={() => scrollTo('rules')}
            className="dream-btn-secondary w-full max-w-[268px] sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-2 sm:gap-2.5 px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-full text-[11px] sm:text-sm font-bold tracking-[0.09em] sm:tracking-[0.11em] text-[#E6F6FF] whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6CEBFF] shrink-0" />
            <span>DISCOVER THE RULES</span>
          </button>
        </motion.div>
      </div>

      {/* Dedicated Unobstructed Interactive 3D Magical Book Stage */}
      <div
        role="button"
        tabIndex={0}
        data-interactive="true"
        aria-label={
          bookState === 'closed'
            ? 'Open the 3D Dream Diary magical book'
            : 'Turn a page in the 3D Dream Diary magical book'
        }
        aria-busy={isBusy}
        onKeyDown={handleStageKeyDown}
        className={`relative z-10 w-full max-w-[1220px] mx-auto h-[305px] sm:h-[470px] lg:h-[520px] -mt-1 sm:-mt-5 pointer-events-auto select-none rounded-3xl ${
          isBusy ? 'cursor-default' : 'cursor-pointer'
        }`}
      >
        {/* Subtle balanced sapphire-gold-violet aura cradling the 3D book without overexposure */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-4 sm:inset-x-10 top-6 sm:top-8 bottom-6 sm:bottom-8 rounded-full transition-opacity duration-700 bg-[radial-gradient(ellipse_at_50%_58%,rgba(72,229,255,0.12)_0%,rgba(255,212,102,0.05)_22%,rgba(157,107,255,0.08)_44%,rgba(196,92,255,0.03)_58%,transparent_72%)] ${
            isOpenOrTurning ? 'opacity-65' : 'opacity-45'
          }`}
        />
        <div className="hero-canvas-mask relative w-full h-full">
          <MagicalBookScene
            ref={bookRef}
            onBookStateChange={handleBookStateChange}
            onBookOpenStart={handleBookOpenStart}
            onPageTurn={onBookPageTurn}
          />
        </div>
      </div>

      {/* Discreet book interaction hint, open-book replay controls & scroll-down affordance */}
      <div className="relative z-20 flex flex-col items-center gap-1.5 sm:gap-2 -mt-2 sm:-mt-3">
        <AnimatePresence mode="wait">
          {isOpenOrTurning ? (
            <motion.div
              key="open-controls"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 px-4"
            >
              <button
                type="button"
                disabled={isBusy}
                onMouseEnter={onInteractiveHover}
                onClick={handleTurnPageAction}
                className="dream-btn-glass inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-[0.1em] sm:tracking-[0.12em] text-[#E6F6FF] disabled:opacity-60"
              >
                <BookOpen className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#5CE8FF]" />
                <span>TURN PAGE</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onMouseEnter={onInteractiveHover}
                onClick={handleCloseBookAction}
                className="dream-btn-glass inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-[0.1em] sm:tracking-[0.12em] text-[#CFE4FF] disabled:opacity-60"
              >
                <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#B894FF]" />
                <span>CLOSE BOOK</span>
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <p className="font-serif-poetic italic text-[11.5px] sm:text-[13.5px] tracking-[0.04em] sm:tracking-[0.06em] text-[#A8D5F8]/85 text-center px-4">
          {stageHint}
        </p>

        <button
          type="button"
          onClick={() => scrollTo('about')}
          aria-label="Scroll to Welcome section"
          className="group inline-flex flex-col items-center gap-1 sm:gap-1.5 px-4 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-medium tracking-[0.18em] text-[#A8D5FF] hover:text-[#48E5FF] transition-colors"
        >
          <span>SCROLL</span>
          <ArrowDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-y-1" />
        </button>
      </div>
    </section>
  );
}
