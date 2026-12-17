'use client';
import { useCopy, Media, Action, heading, pair } from './Content';
export function BrandStatement() {
  const { f, items } = useCopy(),
    v = f.statement,
    rows = items('statement').filter((i) => i.text);
  if (!v) return null;
  const copy = heading(v) || v.secondLine || pair(v) || rows.length > 0;
  const note = v.caption || v.note;
  if (!v.image && !copy && !note) return null;
  return (
    <section className="craft-section site-shell">
      {(v.image || note) && (
        <div className={v.image ? 'craft-image' : 'craft-copy'}>
          {v.image && (
            <Media
              src={v.image}
              alt={v.alt}
              fill
              quality={90}
              sizes="(max-width: 760px) 100vw, 50vw"
              className="object-cover"
            />
          )}
          {note && (
            <div className={v.image ? 'craft-image-note' : 'grid gap-3'}>
              {v.caption && <strong>{v.caption}</strong>}
              {v.note && <span>{v.note}</span>}
            </div>
          )}
        </div>
      )}
      {copy && (
        <div className="craft-copy">
          {v.eyebrow && <span className="eyebrow">{v.eyebrow}</span>}
          {(v.title || v.secondLine) && (
            <h2>
              {v.title}
              {v.secondLine && <span className="block">{v.secondLine}</span>}
            </h2>
          )}
          {v.description && <p>{v.description}</p>}
          {!!rows.length && (
            <ul>
              {rows.map((i) => (
                <li key={i.id}>{i.text}</li>
              ))}
            </ul>
          )}
          <Action v={v} className="button-primary" arrow="→" />
          <Action v={v} second />
        </div>
      )}
    </section>
  );
}
