'use client';
import { StoreIcon } from './StoreIcon';
import { useCopy, Card, Media, Action, Heading, heading, linked } from './Content';
const icons = ['delivery', 'ruler', 'fabric', 'support'] as const;
export function StoreBenefits() {
  const { f, items } = useCopy(),
    rows = items('benefits').filter((i) => i.title || i.description);
  return rows.length ? (
    <section className="benefits-strip site-shell" aria-label={f.benefits.label}>
      {rows.map((i) => {
        const icon = icons.find((k) => k === i.icon);
        return (
          <Card key={i.id} href={i.href} className="benefit-card">
            {icon && (
              <span className="benefit-icon">
                <StoreIcon name={icon} width={24} height={24} />
              </span>
            )}
            <div>
              {i.title && <h2>{i.title}</h2>}
              {i.description && <p>{i.description}</p>}
            </div>
          </Card>
        );
      })}
    </section>
  ) : null;
}
export function ShopCategories({ navigation = false }: { navigation?: boolean }) {
  const { f, items } = useCopy(),
    v = f.categories,
    rows = items('categories').filter((i) => i.title || i.description || i.image);
  if (!rows.length && !heading(v)) return null;
  return (
    <section
      className={(navigation ? 'collection-navigation' : 'category-section') + ' site-shell'}
      aria-label={v.label || v.title}
    >
      <Heading v={v} />
      {!!rows.length && (
        <div className="category-grid">
          {rows.map((i) => (
            <Card
              key={i.id}
              href={i.href}
              className="category-tile"
              label={i.title || i.description || i.alt || i.href}
            >
              {i.image && (
                <div className="category-image">
                  <Media
                    src={i.image}
                    alt={i.alt}
                    fill
                    quality={90}
                    sizes="(max-width: 760px) 50vw, 17vw"
                    className="object-cover object-top"
                  />
                </div>
              )}
              {(i.title || i.description) && (
                <div className="category-caption">
                  {i.title && <h3>{i.title}</h3>}
                  {i.description && <p>{i.description}</p>}
                  {i.href && <span aria-hidden="true">↗</span>}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
export function WardrobeStories() {
  const { f, items } = useCopy(),
    rows = items('wardrobe').filter((i) => i.image || heading(i));
  if (!rows.length && !heading(f.wardrobe)) return null;
  return (
    <section className="wardrobe-section site-shell">
      <Heading v={f.wardrobe} />
      {!!rows.length && (
        <div className="wardrobe-grid">
          {rows.map((i) => (
            <Card
              key={i.id}
              className={
                'wardrobe-tile' + (!i.image ? ' wardrobe-text' : '') + (!heading(i) ? ' image-only' : '')
              }
              href={i.href}
              label={i.title || i.description || i.alt || i.button || i.href}
            >
              {i.image && (
                <Media
                  src={i.image}
                  alt={i.alt}
                  fill
                  quality={90}
                  sizes="(max-width: 760px) 100vw, 40vw"
                  className="object-cover"
                />
              )}
              {i.number && (
                <span className="wardrobe-number" aria-hidden="true">
                  {i.number}
                </span>
              )}
              {heading(i) && (
                <div>
                  {i.eyebrow && <span className="eyebrow">{i.eyebrow}</span>}
                  {i.title && <h3>{i.title}</h3>}
                  {i.description && <p>{i.description}</p>}
                  {linked(i) && <span className="text-link">{i.button} →</span>}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
export function BrandValues() {
  const { f, items } = useCopy(),
    rows = items('values').filter((i) => heading(i));
  if (!rows.length && !heading(f.values)) return null;
  return (
    <section className="values-section">
      <div className="site-shell">
        <Heading v={f.values} />
        {!!rows.length && (
          <div className="values-grid">
            {rows.map((i) => (
              <article key={i.id}>
                {i.number && <span className="value-number">{i.number}</span>}
                {i.title && <h3>{i.title}</h3>}
                {i.description && <p>{i.description}</p>}
                <Action v={i} arrow="→" />
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
export function BrandWordmarks() {
  const { f, items } = useCopy(),
    rows = items('wordmarks').filter((i) => i.text);
  return rows.length ? (
    <div className="brand-wordmarks site-shell" aria-label={f.wordmarks.label}>
      {rows.map((i) => (
        <span key={i.id}>{i.text}</span>
      ))}
    </div>
  ) : null;
}
