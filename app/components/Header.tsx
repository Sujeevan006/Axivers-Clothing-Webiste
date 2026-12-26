'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { StoreIcon } from './StoreIcon';
import { SearchModal } from './SearchModal';
import { Card, Media, links, tokens, useCopy } from './Content';
export function Header() {
  const { f, items, docs } = useCopy('global'),
    { header: h, tools: t } = f;
  const { totalCartCount, setIsCartOpen } = useCart();
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const removedPaths = ['/lookbook', '/journal', '/contact'];
  const filteredNav = links(items('navigation'))
    .filter((i) => !removedPaths.some((p) => i.href === p || i.href.startsWith(p + '/')))
    .map((i) =>
      i.href === '/shop' && i.label.trim().toLowerCase() === 'shop all'
        ? { ...i, label: 'Collection' }
        : i,
    );
  const help = links(items('mobileHelp'));
  const nav =
    filteredNav.length > 0 && !filteredNav.some((i) => i.href === '/accessories')
      ? (() => {
          const shopIndex = filteredNav.findIndex((i) => i.href === '/shop');
          const entry = { id: 'accessories-nav', href: '/accessories', label: 'Accessories' };
          return shopIndex >= 0
            ? [...filteredNav.slice(0, shopIndex + 1), entry, ...filteredNav.slice(shopIndex + 1)]
            : [...filteredNav, entry];
        })()
      : filteredNav;
  const search = !!(t?.search && docs.search.sections.search),
    hasHeader = !!h;
  const account = t?.account && t.accountHref;
  const drawer = docs.drawer.sections;
  const hasMenu = !!(nav.length || help.length);
  useEffect(() => {
    menu.current?.close();
    setOpen(false);
  }, [pathname, search, hasMenu, hasHeader]);
  if (!h || !(h.image || hasMenu || search || account || t?.bag)) return null;
  const list = nav.map((i) => (
    <Link key={i.id} href={i.href} aria-current={pathname === i.href ? 'page' : undefined}>
      {i.label}
    </Link>
  ));
  const bag = (
    <>
      <StoreIcon name="bag" />
      <span className="bag-count">{totalCartCount}</span>
    </>
  );
  const bagLabel = tokens(t?.bag, { count: totalCartCount }) || 'Shopping bag';
  return (
    <>
      <header className="store-header">
        <div className="site-shell header-inner">
          {hasMenu && (
            <button
              className="icon-button mobile-menu-button"
              aria-label={h.menu || 'Menu'}
              onClick={() => menu.current?.showModal()}
            >
              <StoreIcon name="menu" />
            </button>
          )}
          {h.image && (
            <Card href={h.href} className="brand-logo" label={h.homeLabel || h.alt || 'Home'}>
              <Media src={h.image} alt={h.alt} width={140} height={30} priority />
            </Card>
          )}
          {!!nav.length && (
            <nav className="desktop-nav" aria-label={f.navigation.title || 'Navigation'}>
              {list}
            </nav>
          )}
          {(search || account || t?.bag) && (
            <div className="header-tools">
              {search && (
                <button
                  className="header-search"
                  aria-label={t?.search || 'Search'}
                  onClick={() => setOpen(true)}
                >
                  <StoreIcon name="search" />
                </button>
              )}
              {account && (
                <Link
                  href={t.accountHref}
                  aria-label={t.account}
                  className={
                    help.some((i) => i.href === t.accountHref)
                      ? 'icon-button account-button'
                      : 'icon-button'
                  }
                >
                  <StoreIcon name="user" />
                </Link>
              )}
              {t?.bag &&
                (drawer.header && drawer.items ? (
                  <button className="bag-button" aria-label={bagLabel} onClick={() => setIsCartOpen(true)}>
                    {bag}
                  </button>
                ) : (
                  <Link className="bag-button" aria-label={bagLabel} href="/cart">
                    {bag}
                  </Link>
                ))}
            </div>
          )}
        </div>
      </header>
      {hasMenu && (
        <dialog
          ref={menu}
          className="mobile-navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) menu.current?.close();
          }}
        >
          <div className="mobile-navigation-inner">
            <div className="mobile-navigation-top">
              {h.mobileTitle && <span className="eyebrow">{h.mobileTitle}</span>}
              <button
                className="icon-button"
                aria-label={h.close || 'Close'}
                onClick={() => menu.current?.close()}
              >
                <StoreIcon name="close" />
              </button>
            </div>
            {!!nav.length && (
              <nav aria-label={f.navigation.title || 'Navigation'} onClick={() => menu.current?.close()}>
                {list}
              </nav>
            )}
            {!!help.length && (
              <div className="mobile-help-links">
                {help.map((i) => (
                  <Link key={i.id} href={i.href} onClick={() => menu.current?.close()}>
                    {i.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </dialog>
      )}
      {search && <SearchModal isOpen={open} onClose={() => setOpen(false)} />}
    </>
  );
}
