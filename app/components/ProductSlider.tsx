'use client';

import { useCopy, tokens } from './Content';
import { Children, useEffect, useId, useRef, useState, type ReactNode } from 'react';

export function ProductSlider({
  children,
  label,
  autoPlay = false,
  suspended = false,
}: {
  children: ReactNode;
  label: string;
  autoPlay?: boolean;
  suspended?: boolean;
}) {
  const {
    f: { slider: s },
  } = useCopy('shopping');
  const slides = Children.toArray(children);
  const enabled = !!s;
  const trackRef = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const [position, setPosition] = useState({ previous: false, next: slides.length > 2 });
  const slideKeys = slides.map((slide) => (slide as { key?: string }).key).join('|');
  useEffect(() => {
    if (trackRef.current) trackRef.current.scrollLeft = 0;
  }, [slideKeys]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !autoPlay || suspended || hovered || focused || touching || slides.length < 2) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      clearTimeout(timer);
      if (document.hidden || reducedMotion.matches) return;
      timer = setTimeout(() => {
        const first = track.children[0] as HTMLElement | undefined;
        const second = track.children[1] as HTMLElement | undefined;
        const end = track.scrollWidth - track.clientWidth;
        if (first && second && end > 6) {
          const step = second.offsetLeft - first.offsetLeft;
          track.scrollTo({
            left: track.scrollLeft >= end - 6 ? 0 : Math.min(track.scrollLeft + step, end),
            behavior: 'smooth',
          });
        }
        schedule();
      }, 3000);
    };
    // Restart the dwell time after scrolling, including manual swipes.
    track.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    reducedMotion.addEventListener('change', schedule);
    schedule();
    return () => {
      clearTimeout(timer);
      track.removeEventListener('scroll', schedule);
      document.removeEventListener('visibilitychange', schedule);
      reducedMotion.removeEventListener('change', schedule);
    };
  }, [autoPlay, suspended, hovered, focused, touching, slides.length, enabled]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const atStart = track.scrollLeft <= 4;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 6;
      setPosition({
        previous: !atStart,
        next: !atEnd,
      });
    };
    const observer = new ResizeObserver(update);
    observer.observe(track);
    track.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      track.removeEventListener('scroll', update);
    };
  }, [slides.length, enabled]);

  const move = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.children[0] as HTMLElement | undefined;
    const second = track.children[1] as HTMLElement | undefined;
    const step = first && second ? second.offsetLeft - first.offsetLeft : 280;
    // On wider screens where 3 or 4 cards are visible, scroll by 2 cards for smoother navigation
    const count = track.clientWidth > 900 ? 2 : 1;
    track.scrollBy({
      left: direction * step * count,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  if (!slides.length) return null;
  if (!s) return <div className="featured-grid">{slides}</div>;
  const count = slides.length === 1 ? s.singular : s.plural;
  const scrollable = slides.length > 1 && (position.previous || position.next);
  return (
    <section
      className="product-slider"
      aria-label={label}
      aria-roledescription={slides.length > 1 ? 'carousel' : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onTouchStart={() => setTouching(true)}
      onTouchEnd={() => setTouching(false)}
      onTouchCancel={() => setTouching(false)}
    >
      {(count || scrollable) && (
        <div className="slider-toolbar">
          {count && (
            <span className="slider-count">
              {slides.length} {count}
            </span>
          )}
          {scrollable && (
            <div className="slider-controls">
              <button
                type="button"
                aria-label={tokens(s.previous, { label }) || 'Previous'}
                aria-controls={trackId}
                disabled={!position.previous}
                onClick={() => move(-1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m14 6-6 6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label={tokens(s.next, { label }) || 'Next'}
                aria-controls={trackId}
                disabled={!position.next}
                onClick={() => move(1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m10 6 6 6-6 6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}
      <div
        id={trackId}
        ref={trackRef}
        className="product-slider-track"
        tabIndex={scrollable ? 0 : undefined}
        aria-label={scrollable ? tokens(s.instructions, { label }) || label : label}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        {slides.map((slide, index) => (
          <div
            className="product-slide"
            key={(slide as { key?: string }).key || index}
            role="group"
            aria-roledescription="slide"
            aria-label={tokens(s.position, { number: index + 1, count: slides.length }) || undefined}
          >
            {slide}
          </div>
        ))}
      </div>
    </section>
  );
}
