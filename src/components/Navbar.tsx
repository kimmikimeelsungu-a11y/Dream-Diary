import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { EXACT_COPY, NAV_ITEMS } from '../data/dreamDiaryData';
import { StarSpark } from './CelestialOrnaments';

interface NavbarProps {
  onInteractiveHover?: () => void;
}

export function Navbar({ onInteractiveHover }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('home');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled((prev) => (prev ? window.scrollY > 18 : window.scrollY > 38));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['home', 'about', 'admins', 'sectors', 'portal', 'memories', 'wishes', 'join'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: [0.08, 0.25, 0.5] },
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top,0px)] transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? 'dream-glass-header'
          : 'bg-gradient-to-b from-[#010514]/90 via-[#010514]/48 to-transparent border-b border-transparent'
      }`}
    >
      {/* Subtle prismatic glowing hairline when scrolled */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent_0%,rgba(72,229,255,0.55)_28%,rgba(255,212,102,0.52)_50%,rgba(157,107,255,0.55)_72%,transparent_100%)] transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-28'
        }`}
      />

      <div className="max-w-[1200px] mx-auto pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Clean single-line brand wordmark with subtle celestial star jewel */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('home');
          }}
          className="inline-flex items-center gap-2 sm:gap-2.5 font-display font-extrabold text-[15px] sm:text-xl tracking-[0.11em] sm:tracking-[0.14em] text-[#F5FAFF] whitespace-nowrap shrink-0 transition-opacity hover:opacity-95"
          style={{ textShadow: '0 0 20px rgba(72, 229, 255, 0.5)' }}
        >
          <StarSpark
            className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 animate-star-twinkle-slow"
            color="#FFD466"
            glowColor="rgba(255, 212, 102, 0.75)"
          />
          <span>{EXACT_COPY.brandTitle}</span>
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onMouseEnter={onInteractiveHover}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={`relative py-1.5 text-xs lg:text-[13px] font-semibold tracking-[0.1em] transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#48E5FF]' : 'text-[#D6EBFF] hover:text-[#F5FAFF]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] rounded-full bg-gradient-to-r from-[#48E5FF] via-[#FFD466] to-[#9D6BFF] transition-transform duration-200 origin-center ${
                    isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA on desktop / mobile menu trigger on narrow viewports */}
        <div className="flex items-center shrink-0">
          <a
            href="#join"
            onMouseEnter={onInteractiveHover}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('join');
            }}
            className={`hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs font-bold tracking-[0.12em] text-[#F5FAFF] whitespace-nowrap shrink-0 ${
              activeId === 'join'
                ? 'dream-btn-primary ring-1 ring-[#48E5FF]/80'
                : 'dream-btn-primary'
            }`}
          >
            JOIN US
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="dream-btn-glass md:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl text-[#E8F6FF] shrink-0"
          >
            {menuOpen ? <X className="w-[18px] h-[18px] sm:w-5 sm:h-5" /> : <Menu className="w-[18px] h-[18px] sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden max-h-[calc(100svh-3.5rem)] overflow-y-auto bg-[#020B25]/97 border-b border-[#48E5FF]/25 shadow-[0_24px_48px_rgba(0,6,24,0.92)]"
          >
            <div className="px-4 py-4 pb-[calc(1.1rem+env(safe-area-inset-bottom,0px))] sm:px-6 sm:py-5 flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className={`flex items-center justify-between px-4 py-2.5 sm:py-3 rounded-xl text-[13px] sm:text-sm font-semibold tracking-[0.1em] transition-colors ${
                      isActive
                        ? 'text-[#48E5FF] bg-[#0755D9]/25 border border-[#48E5FF]/35'
                        : 'text-[#E3F2FF] hover:bg-[#031438]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                );
              })}
              <a
                href="#join"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('join');
                }}
                className="mt-2.5 sm:mt-3 dream-btn-primary flex items-center justify-center px-5 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-bold tracking-[0.12em] text-[#F5FAFF]"
              >
                JOIN US
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
