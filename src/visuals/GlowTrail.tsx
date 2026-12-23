import { useEffect, useRef } from 'react';
import { useDocumentHidden } from '../lib/useDocumentHidden';

/**
 * Soft glowing cloud that follows the pointer on desktop only.
 * Sits beneath text and controls, and never intercepts pointer events.
 */
export default function GlowTrail() {
  const glowRef = useRef<HTMLDivElement>(null);
  const hidden = useDocumentHidden();

  useEffect(() => {
    const element = glowRef.current;
    if (!element || hidden) return;

    let finePointer = false;
    try {
      finePointer =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: fine)').matches &&
        window.innerWidth >= 768;
    } catch {
      finePointer = false;
    }
    if (!finePointer) return;

    let frame = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.4;
    element.style.transform = `translate3d(${x - 180}px, ${y - 180}px, 0)`;

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        element.style.transform = `translate3d(${x - 180}px, ${y - 180}px, 0)`;
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [hidden]);

  if (hidden) return null;

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      data-visual="glow-trail"
      className="pointer-events-none fixed left-0 top-0 z-0 hidden h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(232,168,124,0.16)_0%,rgba(232,168,124,0)_68%)] blur-2xl md:block"
    />
  );
}
