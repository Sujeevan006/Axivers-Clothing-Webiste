'use client';
import Link from 'next/link';
import { useCopy, Media, Card, Action, links, tokens, heading, pair } from './Content';
export function Footer() {
  const { f, items } = useCopy('global'),
    { brand: b, contact: c, bottom } = f;
  if (!f.footer) return null;
  const social = links(items('social')),
    groups = ['help', 'policy'].filter((k) => f[k]?.title || links(items(k)).length);
  const brand = b?.image || b?.description || b?.location || social.length > 0;
  const contact = heading(c) || pair(c);
  const row = bottom?.copyright || bottom?.tagline;
  if (!brand && !groups.length && !contact && !row) return null;
  return (
    <footer className="store-footer" id="footer">
      <div className="site-shell">
        {(brand || groups.length > 0 || contact) && (
          <div className="footer-grid">
            {brand && (
              <div className="footer-brand">
                {b?.image && (
                  <Card href={b.href} label={b.alt || 'Home'}>
                    <Media src={b.image} alt={b.alt} width={160} height={34} />
                  </Card>
                )}
                {b?.description && <p>{b.description}</p>}
                {b?.location && <span>{b.location}</span>}
                {!!social.length && (
                  <div className="footer-socials">
                    {social.map((i) => (
                      <a key={i.id} href={i.href} target="_blank" rel="noopener noreferrer">
                        {i.label} ↗
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
            {groups.map((k) => (
              <nav key={k} aria-label={f[k].title || k}>
                {f[k].title && <h3>{f[k].title}</h3>}
                {links(items(k)).map((i) => (
                  <Link key={i.id} href={i.href}>
                    {i.label}
                  </Link>
                ))}
              </nav>
            ))}
            {contact && (
              <div className="footer-contact" id="early-access">
                {c.title && <h3>{c.title}</h3>}
                {c.description && <p>{c.description}</p>}
                <Action v={c} className="footer-contact-link" arrow="→" />
                <Action v={c} second />
              </div>
            )}
          </div>
        )}
        {row && (
          <div className="footer-bottom">
            {bottom.copyright && (
              <span>{tokens(bottom.copyright, { year: new Date().getFullYear() })}</span>
            )}
            {bottom.tagline && <span>{bottom.tagline}</span>}
          </div>
        )}
      </div>
    </footer>
  );
}
