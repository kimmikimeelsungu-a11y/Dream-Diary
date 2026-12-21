import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { FirebaseProvider } from './context/FirebaseContext';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { FloatingIslandsLayer } from './components/FloatingIslandsLayer';
import { HeartCursor } from './components/HeartCursor';
import { TouchStarlightBurst } from './components/TouchStarlightBurst';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { WelcomeSection } from './components/WelcomeSection';
import { AdminTeamSection } from './components/AdminTeamSection';
import { SectorsSection } from './components/SectorsSection';
import { GalaxyPortalNav } from './components/GalaxyPortalNav';
import { MemoryGardenSection } from './components/MemoryGardenSection';
import { WishTreeSection } from './components/WishTreeSection';
import { ClosingSection } from './components/ClosingSection';
import { JoinSection } from './components/JoinSection';
import { Footer } from './components/Footer';
import { SoundToggle } from './components/SoundToggle';
import { ambientAudio } from './utils/ambientAudio';
import { attachGlossyButtonRipples } from './utils/buttonRipple';

export default function App() {
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);

  useEffect(() => {
    return attachGlossyButtonRipples();
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = !ambientAudio.isEnabled();
    const active = ambientAudio.setEnabled(next);
    setAudioEnabled(active);
  }, []);

  const handleInteractiveHover = useCallback(() => {
    if (ambientAudio.isEnabled()) {
      ambientAudio.playFlourish('hover');
    }
  }, []);

  const handleBookOpenStart = useCallback(() => {
    if (ambientAudio.isEnabled()) {
      ambientAudio.playFlourish('enter');
    }
  }, []);

  const handleBookPageTurn = useCallback(() => {
    if (ambientAudio.isEnabled()) {
      ambientAudio.playFlourish('open');
    }
  }, []);

  return (
    <FirebaseProvider>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen bg-[#020B25] text-[#F5FAFF] overflow-x-clip">
          {/* Global Live 3D Nighttime Magical Environment */}
          <AmbientBackdrop />

          {/* Distant Celestial Floating Fantasy Islands (outer margins, parallax depth) */}
          <FloatingIslandsLayer />

          {/* Subtle filmic optical perimeter vignette */}
          <div
            aria-hidden="true"
            className="cinematic-vignette pointer-events-none fixed inset-0 z-[1]"
          />

          {/* Desktop Celestial Magic Wand & Crystal Heart Cursor (disabled on touch/mobile) */}
          <HeartCursor />

          {/* Mobile/Touch Starlight Tap Burst (zero idle overhead, disabled on desktop mouse) */}
          <TouchStarlightBurst />

          {/* Sticky Glass Navigation Bar */}
          <Navbar onInteractiveHover={handleInteractiveHover} />

          {/* Main Vertical Dream World Experience */}
          <main>
            <HeroSection
              onInteractiveHover={handleInteractiveHover}
              onBookOpenStart={handleBookOpenStart}
              onBookPageTurn={handleBookPageTurn}
            />
            <WelcomeSection />
            <AdminTeamSection onInteractiveHover={handleInteractiveHover} />
            <SectorsSection onInteractiveHover={handleInteractiveHover} />
            <GalaxyPortalNav onInteractiveHover={handleInteractiveHover} />
            <MemoryGardenSection onInteractiveHover={handleInteractiveHover} />
            <WishTreeSection onInteractiveHover={handleInteractiveHover} />
            <ClosingSection />
            <JoinSection onInteractiveHover={handleInteractiveHover} />
          </main>

          {/* Cinematic Footer */}
          <Footer onInteractiveHover={handleInteractiveHover} />

          {/* Quiet Floating Opt-In Ambient Chime Toggle */}
          <SoundToggle enabled={audioEnabled} onToggle={handleToggleAudio} />
        </div>
      </MotionConfig>
    </FirebaseProvider>
  );
}
