import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fallbackClassName?: string;
  ariaHidden?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fallbackClassName = '',
  ariaHidden = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-hidden={ariaHidden}
        role={ariaHidden ? undefined : 'img'}
        aria-label={ariaHidden ? undefined : alt}
        className={`bg-[radial-gradient(circle_at_50%_40%,rgba(0,168,255,0.35),rgba(7,85,217,0.2)_45%,rgba(2,11,37,0.95)_85%)] ${fallbackClassName || className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={ariaHidden ? '' : alt}
      aria-hidden={ariaHidden}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
