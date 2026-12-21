import { useEffect, useRef } from 'react';

const BACKGROUND_TRACK_SRC = '/assets/aistudio/Still_With_You_8cd23cf7.mp3';
const DEFAULT_VOLUME = 0.72;

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.loop = true;
    audio.volume = DEFAULT_VOLUME;

    let disposed = false;
    let listenersAttached = false;

    const unlockEvents: ReadonlyArray<keyof WindowEventMap> = [
      'pointerdown',
      'mousedown',
      'touchstart',
      'touchend',
      'click',
      'keydown',
    ];

    const removeUnlockListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      for (const eventName of unlockEvents) {
        window.removeEventListener(eventName, handleUnlockGesture, true);
      }
    };

    const attemptPlay = () => {
      if (disposed || !audio.paused) {
        if (!audio.paused) {
          removeUnlockListeners();
        }
        return;
      }

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!disposed) {
              removeUnlockListeners();
            }
          })
          .catch(() => {
            // Browser blocked autoplay until a user gesture; keep silent listeners armed.
            attachUnlockListeners();
          });
      }
    };

    const handleUnlockGesture = () => {
      attemptPlay();
    };

    const attachUnlockListeners = () => {
      if (disposed || listenersAttached) return;
      listenersAttached = true;
      for (const eventName of unlockEvents) {
        window.addEventListener(eventName, handleUnlockGesture, {
          capture: true,
          passive: true,
        });
      }
    };

    const handlePlaying = () => {
      removeUnlockListeners();
    };

    const handleCanPlay = () => {
      if (audio.paused) {
        attemptPlay();
      }
    };

    const handleEnded = () => {
      audio.currentTime = 0;
      attemptPlay();
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('canplay', handleCanPlay, { once: true });
    audio.addEventListener('ended', handleEnded);

    // Try autoplaying immediately on website entry.
    attemptPlay();

    return () => {
      disposed = true;
      removeUnlockListeners();
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
    };
  }, []);

  return (
    <audio
      ref={audioRef}
      src={BACKGROUND_TRACK_SRC}
      autoPlay
      loop
      preload="metadata"
      playsInline
      aria-hidden="true"
      className="hidden"
    />
  );
}
