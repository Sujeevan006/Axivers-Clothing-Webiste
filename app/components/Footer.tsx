'use client';
import Link from 'next/link';
import { useCopy, Media, Card, Action, links, tokens, heading, pair } from './Content';
export function Footer() {
  const { f, items } = useCopy('global'),
    { brand: b, contact: c, bottom } = f;
  if (!f.footer) return null;
  const removed = ['/lookbook', '/journal'];
  const cleanLinks = (rows: ReturnType<typeof links>) =>
    rows.filter((i) => !removed.some((p) => i.href === p || i.href.startsWith(p + '/')));
  const social = cleanLinks(links(items('social'))),
    groups = ['help', 'policy'].filter((k) => f[k]?.title || cleanLinks(links(items(k))).length);
  const brand = b?.image || b?.description || b?.location || social.length > 0;
  const contactFields = c
    ? removed.some((p) => c.secondaryHref === p || c.secondaryHref?.startsWith(p + '/'))
      ? { ...c, secondaryButton: '', secondaryHref: '' }
      : c
    : c;
  const contact = heading(contactFields) || pair(contactFields);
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
            {groups.map((k) => {
              const rows = cleanLinks(links(items(k)));
              const groupLinks =
                k === 'help' && !rows.some((i) => i.href === '/contact')
                  ? [{ id: 'contact-footer', href: '/contact', label: 'Contact us' }, ...rows]
                  : rows;
              return (
                <nav key={k} aria-label={f[k].title || k}>
                  {f[k].title && <h3>{f[k].title}</h3>}
                  {groupLinks.map((i) => (
                    <Link key={i.id} href={i.href}>
                      {i.label}
                    </Link>
                  ))}
                </nav>
              );
            })}
            {contact && (
              <div className="footer-contact" id="early-access">
                {contactFields.title && <h3>{contactFields.title}</h3>}
                {contactFields.description && <p>{contactFields.description}</p>}
                <Action v={contactFields} className="footer-contact-link" arrow="→" />
                <Action v={contactFields} second />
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
