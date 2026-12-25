'use client';
import { Fragment } from 'react';
import type { Fields } from '@/lib/storefront/content';
import { useCopy, Media, Intro, Action, Chart, linked, heading, pair } from './Content';
import { LookbookView } from './LookbookView';
function Copy({ v }: { v?: Fields }) {
  if (!v) return null;
  return (
    <>
      {v.eyebrow && <span className="eyebrow">{v.eyebrow}</span>}
      {v.title && <h2>{v.title}</h2>}
      {v.description && <p>{v.description}</p>}
      {v.paragraph && <p>{v.paragraph}</p>}
      {(linked(v) || pair(v)) && (
        <div className="flex flex-wrap gap-4">
          <Action v={v} className="button-primary" />
          <Action v={v} second />
        </div>
      )}
    </>
  );
}
function Story({ v, reverse = false }: { v?: Fields; reverse?: boolean }) {
  if (!v || !(v.image || heading(v) || v.paragraph)) return null;
  return (
    <section className="cms-columns items-center">
      {(heading(v) || v.paragraph) && (
        <div className="space-y-4">
          <Copy v={v} />
        </div>
      )}
      <Media
        src={v.image}
        alt={v.alt}
        width={720}
        height={720}
        className={
          'w-full aspect-square rounded-2xl shadow-sm ' +
          (reverse ? 'md:order-first object-cover' : 'object-contain p-6')
        }
      />
    </section>
  );
}
function Masthead({ v }: { v?: Fields }) {
  if (!v) return null;
  const copy = v.location || heading(v) || v.secondLine;
  if (!copy && !v.image) return null;
  return (
    <section
      className={
        'relative w-full overflow-hidden flex items-center justify-center ' +
        (v.image ? 'min-h-80 md:min-h-[440px] bg-ink text-paper' : '')
      }
    >
      <Media
        src={v.image}
        alt={v.alt}
        fill
        sizes="100vw"
        className={'object-cover object-top ' + (copy ? 'opacity-50' : '')}
      />
      {copy && (
        <>
          {v.image && (
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-black/30" />
          )}
          <div className="relative max-w-4xl mx-auto p-6 text-center space-y-4">
            {(v.location || v.eyebrow) && (
              <div className="eyebrow">{[v.location, v.eyebrow].filter(Boolean).join(' · ')}</div>
            )}
            {(v.title || v.secondLine) && (
              <h1>
                {v.title}
                {v.secondLine && <span className="block font-bold">{v.secondLine}</span>}
              </h1>
            )}
            {v.description && <p>{v.description}</p>}
          </div>
        </>
      )}
    </section>
  );
}
function Tracking({ v }: { v: Fields }) {
  const pieces = v.description?.split('{button}') || [];
  return (
    <section className="cms-panel">
      {v.title && <h2>{v.title}</h2>}
      {v.description && (
        <p>
          {pieces.map((piece, n) => (
            <Fragment key={n}>
              {n > 0 && <Action v={v} className="underline" />}
              {!linked(v) && n > 0
                ? piece.replace(/^\s*page\b/, '')
                : !linked(v) && n < pieces.length - 1
                  ? piece.replace(/\s+on our\s*$/i, '')
                  : piece}
            </Fragment>
          ))}
        </p>
      )}
      {pieces.length < 2 && <Action v={v} />}
    </section>
  );
}
export function Information() {
  const { f, items, route } = useCopy();
  const looks = items('looks').filter((i) => heading(i) || i.image || i.specs || i.subtitle);
  if (route === 'lookbook') {
    return <LookbookView intro={f.intro} looks={looks} action={f.action} />;
  }
  const chart = f.chart,
    keys = ['size', 'chest', 'shoulder', 'fit'];
  const rows = items('chart').filter((i) => keys.some((k) => chart[k] && i[k]));
  const panels = [
    'guide1',
    'guide2',
    'guide3',
    'guide4',
    'group1',
    'group2',
    'group3',
    'group4',
    'conditions',
    'clause1',
    'clause2',
    'clause3',
    'clause4',
  ];
  return (
    <div className={'cms-information' + (route === 'lookbook' ? ' lookbook-page' : '')}>
      <Masthead v={f.hero} />
      <div
        className={
          'cms-page cms-stack ' + (route === 'lookbook' ? 'max-w-7xl' : f.hero ? 'max-w-5xl' : 'max-w-4xl')
        }
      >
        <Intro v={f.intro} />
        <Story v={f.origin} />
        {[f.philosophy, f.vision].some(heading) && (
          <div className="cms-columns cms-panel">
            {[f.philosophy, f.vision].map((v, i) =>
              heading(v) ? (
                <section className="space-y-3" key={i}>
                  <Copy v={v} />
                </section>
              ) : null,
            )}
          </div>
        )}
        <Story v={f.craft} reverse />
        {!!looks.length && (
          <div className="cms-looks">
            {looks.map((i) => (
              <article key={i.id} className="lookbook-card group">
                {i.image && (
                  <div className="lookbook-card-media relative aspect-[4/5] overflow-hidden">
                    <Media
                      src={i.image}
                      alt={i.alt}
                      fill
                      sizes="(max-width:760px) 100vw,50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                {(heading(i) || i.specs || i.subtitle) && (
                  <div className="lookbook-card-body">
                    <div className="lookbook-card-header">
                      {i.title && <h3>{i.title}</h3>}
                      {i.subtitle && <span className="lookbook-card-tag">{i.subtitle}</span>}
                    </div>
                    {i.specs && <p className="lookbook-card-specs">{i.specs}</p>}
                    {i.description && <p className="lookbook-card-desc">{i.description}</p>}
                    <Action v={i} arrow="→" className="lookbook-card-link" />
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
        {heading(f.notice) && (
          <section className="cms-panel">
            <Copy v={f.notice} />
          </section>
        )}
        {chart && (heading(chart) || rows.length > 0) && (
          <section className="cms-panel">
            <Copy v={chart} />
            {!!rows.length && chart.label && <span>{chart.label}</span>}
            <Chart fields={chart} rows={rows} keys={keys} />
          </section>
        )}
        {['highlights', 'details', 'regions', 'rates', 'steps'].map((key) => {
          const v = f[key],
            cards = items(key).filter(
              (i) => heading(i) || i.desc || i.duration || i.subtitle || i.highlight,
            );
          if (!cards.length && !heading(v)) return null;
          return (
            <section className="space-y-5" key={key} aria-label={v.label}>
              <Copy v={v} />
              {!!cards.length && (
                <div className={key === 'details' || key === 'rates' ? 'cms-stack' : 'cms-grid'}>
                  {cards.map((i) => (
                    <article key={i.id} className="cms-panel">
                      {i.num && <span className="eyebrow">{i.num}</span>}
                      {i.eyebrow && <span className="eyebrow">{i.eyebrow}</span>}
                      {i.title && <h3 className="font-bold">{i.title}</h3>}
                      {i.subtitle && <strong>{i.subtitle}</strong>}
                      {i.duration && <strong>{i.duration}</strong>}
                      {(i.desc || i.description) && <p>{i.desc || i.description}</p>}
                      {i.highlight && <p className="font-semibold">{i.highlight}</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
        {panels.map((key) => {
          const v = f[key],
            list = items(key).filter((i) => i.text || i.question || i.answer);
          if (!list.length && !heading(v)) return null;
          return (
            <section key={key} className="cms-panel">
              <Copy v={v} />
              {!!list.length &&
                (key.startsWith('group') ? (
                  list.map((i) =>
                    i.question && i.answer ? (
                      <details className="border-t border-zinc-200 py-3" key={i.id}>
                        <summary className="cursor-pointer font-semibold">{i.question}</summary>
                        <p className="pt-3">{i.answer}</p>
                      </details>
                    ) : (
                      <p key={i.id}>{i.question || i.answer}</p>
                    ),
                  )
                ) : (
                  <ul className="list-disc pl-5 space-y-2">
                    {list.map((i) => (
                      <li key={i.id}>{i.text}</li>
                    ))}
                  </ul>
                ))}
            </section>
          );
        })}
        {heading(f.tracking) && <Tracking v={f.tracking} />}
        {['fabric', 'journey', 'action', 'contact'].map((key) =>
          heading(f[key]) || pair(f[key]) ? (
            <section key={key} className="cms-panel">
              <Copy v={f[key]} />
            </section>
          ) : null,
        )}
      </div>
    </div>
  );
}
