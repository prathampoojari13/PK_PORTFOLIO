import './CrtOverlay.css';

/**
 * Subtle CRT scanline, vignette, and slow sync-sweep overlay.
 * Purely decorative (pointer-events: none, aria-hidden) and automatically
 * stops animation under prefers-reduced-motion.
 */
export function CrtOverlay() {
  return (
    <div className="crt-overlay" aria-hidden="true">
      <div className="crt-scanlines" />
      <div className="crt-vignette" />
      <div className="crt-sweep" />
    </div>
  );
}
