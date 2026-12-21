import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['home', 'open-source', 'projects', 'about', 'resume', 'contact'] as const;

/**
 * Tracks normalized section-anchored scroll progress [0..5] in a mutable ref
 * via GSAP ScrollTrigger + ResizeObserver so 3D useFrame loops never trigger
 * React re-renders and camera zones stay aligned with actual section heights.
 */
export function useScrollProgress(enabled: boolean) {
  const progressRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let sectionOffsets: number[] = [];

    const computeOffsets = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      sectionOffsets = SECTION_IDS.map((id, idx) => {
        if (idx === 0) return 0;
        const el = document.getElementById(id);
        if (!el) return (idx / (SECTION_IDS.length - 1)) * maxScroll;
        const top = el.getBoundingClientRect().top + window.scrollY - 96;
        return Math.min(maxScroll, Math.max(0, top));
      });
      // Ensure final zone reaches 5.0 at document bottom
      sectionOffsets[SECTION_IDS.length - 1] = Math.max(
        sectionOffsets[SECTION_IDS.length - 1] ?? maxScroll,
        maxScroll
      );
    };

    const updateZoneProgress = () => {
      if (sectionOffsets.length < 2) return;
      const y = window.scrollY;
      if (y <= sectionOffsets[0]) {
        progressRef.current = 0;
        return;
      }
      const lastIdx = sectionOffsets.length - 1;
      if (y >= sectionOffsets[lastIdx]) {
        progressRef.current = lastIdx;
        return;
      }
      for (let i = 0; i < lastIdx; i++) {
        const start = sectionOffsets[i];
        const end = sectionOffsets[i + 1];
        if (y >= start && y <= end) {
          const span = Math.max(1, end - start);
          progressRef.current = i + (y - start) / span;
          return;
        }
      }
    };

    computeOffsets();
    updateZoneProgress();

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onRefresh: () => {
        computeOffsets();
        updateZoneProgress();
      },
      onUpdate: () => {
        updateZoneProgress();
      },
    });

    const resizeObserver = new ResizeObserver(() => {
      computeOffsets();
      updateZoneProgress();
      ScrollTrigger.refresh();
    });
    resizeObserver.observe(document.body);

    return () => {
      resizeObserver.disconnect();
      trigger.kill();
    };
  }, [enabled]);

  return progressRef;
}
