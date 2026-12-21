import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { FloatingIslandsLayer } from './components/FloatingIslandsLayer';
import { HeartCursor } from './components/HeartCursor';
import { TouchStarlightBurst } from './components/TouchStarlightBurst';
import { BackgroundMusic } from './components/BackgroundMusic';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { WelcomeSection } from './components/WelcomeSection';
import { AdminTeamSection } from './components/AdminTeamSection';
import { SectorsSection } from './components/SectorsSection';
import { ClosingSection } from './components/ClosingSection';
import { JoinSection } from './components/JoinSection';
import { Footer } from './components/Footer';
import { attachGlossyButtonRipples } from './utils/buttonRipple';

export default function App() {
  useEffect(() => {
    return attachGlossyButtonRipples();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#020B25] text-[#F5FAFF] overflow-x-clip">
        {/* Continuous Hidden Background Music (no on/off control) */}
        <BackgroundMusic />

        {/* Global Live 3D Nighttime Magical Environment */}
        <AmbientBackdrop />

        {/* Distant Celestial Floating Fantasy Islands (outer margins, parallax depth) */}
        <FloatingIslandsLayer />

        {/* Subtle filmic optical perimeter vignette */}
        <div
          aria-hidden="true"
          className="cinematic-vignette pointer-events-none fixed inset-0 z-[1]"
          style={{ contain: 'strict', transform: 'translate3d(0, 0, 0)' }}
        />

        {/* Desktop Celestial Magic Wand & Crystal Heart Cursor (disabled on touch/mobile) */}
        <HeartCursor />

        {/* Mobile/Touch Starlight Tap Burst (zero idle overhead, disabled on desktop mouse) */}
        <TouchStarlightBurst />

        {/* Sticky Glass Navigation Bar */}
        <Navbar />

        {/* Main Vertical Dream World Experience */}
        <main>
          <HeroSection />
          <WelcomeSection />
          <AdminTeamSection />
          <SectorsSection />
          <ClosingSection />
          <JoinSection />
        </main>

        {/* Cinematic Footer */}
        <Footer />
      </div>
    </MotionConfig>
  );
}
