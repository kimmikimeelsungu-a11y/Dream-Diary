import { useEffect, useRef, useState } from 'react';

type Callback = (visible: boolean) => void;

const observerBuckets = new Map<
  string,
  {
    observer: IntersectionObserver;
    callbacks: Map<Element, Callback>;
  }
>();

function getSharedObserver(rootMargin: string) {
  let bucket = observerBuckets.get(rootMargin);
  if (!bucket) {
    const callbacks = new Map<Element, Callback>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const cb = callbacks.get(entry.target);
          if (cb) cb(entry.isIntersecting);
        }
      },
      { rootMargin, threshold: 0.01 },
    );
    bucket = { observer, callbacks };
    observerBuckets.set(rootMargin, bucket);
  }
  return bucket;
}

/**
 * Tracks whether an element is within or near the visible viewport using a single
 * shared IntersectionObserver per rootMargin, allowing offscreen frames to pause
 * heavy CSS/SVG animations cleanly without clipping overflow decorations.
 */
export function useViewportActive<T extends Element = HTMLDivElement>(
  rootMargin = '220px 0px',
) {
  const ref = useRef<T | null>(null);
  const [active, setActive] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const bucket = getSharedObserver(rootMargin);
    bucket.callbacks.set(el, setActive);
    bucket.observer.observe(el);

    return () => {
      bucket.callbacks.delete(el);
      bucket.observer.unobserve(el);
    };
  }, [rootMargin]);

  return { ref, active };
}
