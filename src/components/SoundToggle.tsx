import { Volume2, VolumeX } from 'lucide-react';

interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export function SoundToggle({ enabled, onToggle }: SoundToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute ambient fantasy chimes' : 'Enable ambient fantasy chimes'}
      title={enabled ? 'Mute ambient chimes' : 'Play ambient chimes'}
      className={`fixed bottom-[calc(0.9rem+env(safe-area-inset-bottom,0px))] right-[calc(0.9rem+env(safe-area-inset-right,0px))] sm:bottom-5 sm:right-5 z-40 inline-flex items-center justify-center gap-2 w-10 h-10 px-0 sm:w-auto sm:h-11 sm:px-4 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 ${
        enabled
          ? 'dream-btn-primary text-[#F5FAFF]'
          : 'dream-btn-glass text-[#D4ECFF] hover:text-[#F5FAFF]'
      }`}
    >
      {enabled ? (
        <Volume2 className="w-4 h-4 text-[#E6FCFF] shrink-0" />
      ) : (
        <VolumeX className="w-4 h-4 text-[#9AC4EE] shrink-0" />
      )}
      <span className="hidden sm:inline">{enabled ? 'Chimes On' : 'Ambient Chimes'}</span>
    </button>
  );
}
