'use client';
import { useState } from 'react';
import { useCopy, Media, Action, heading, linked, pair, tokens } from './Content';
export function Hero() {
  const { f, items } = useCopy(),
    h = f.hero;
  const slides = items('hero').filter((i) => heading(i) || i.image || i.secondLine);
  const [active, set] = useState('');
  if (!slides.length) return null;
  const index = Math.max(
      0,
      slides.findIndex((i) => i.id === active),
    ),
    v = slides[index],
    multi = slides.length > 1;
  const actions = linked(v) || pair(h);
  const copy = heading(v) || v.secondLine || actions || h.note;
  const move = (step: number) => set(slides[(index + step + slides.length) % slides.length].id);
  return (
    <section
      className={'campaign-hero' + (!v.image ? ' copy-only' : '')}
      aria-label={h.label}
      aria-roledescription={multi ? 'carousel' : undefined}
    >
      {v.image && (
        <>
          <div className="campaign-backdrop" key={v.id}>
            <Media
              src={v.image}
              alt={v.alt}
              fill
              quality={90}
              priority={index === 0}
              sizes="100vw"
              className="campaign-photo"
            />
          </div>
          {copy && <div className="campaign-shade" />}
        </>
      )}
      {copy && (
        <div className="campaign-inner site-shell">
          <div className="campaign-copy" aria-live="polite" aria-atomic="true">
            {v.eyebrow && <span className="eyebrow">{v.eyebrow}</span>}
            {(v.title || v.secondLine) && (
              <h1>
                {v.title}
                {v.secondLine && <span className="block">{v.secondLine}</span>}
              </h1>
            )}
            {v.description && <p>{v.description}</p>}
            {actions && (
              <div className="hero-actions">
                <Action v={v} className="button-primary" arrow="↗" />
                <Action v={h} second arrow="→" />
              </div>
            )}
            {h.note && (
              <div className="campaign-note">
                <span aria-hidden="true">✓</span> {h.note}
              </div>
            )}
          </div>
        </div>
      )}
      {multi && (
        <>
          <button
            className="hero-arrow hero-previous"
            aria-label={h.previous || 'Previous'}
            onClick={() => move(-1)}
          >
            ‹
          </button>
          <button className="hero-arrow hero-next" aria-label={h.next || 'Next'} onClick={() => move(1)}>
            ›
          </button>
          <div className="hero-dots">
            {slides.map((i, n) => (
              <button
                key={i.id}
                onClick={() => set(i.id)}
                aria-label={tokens(h.dot, { number: n + 1 }) || String(n + 1)}
                aria-pressed={n === index}
              >
                <span />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
