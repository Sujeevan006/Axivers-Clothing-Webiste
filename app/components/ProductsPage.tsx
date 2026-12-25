'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Product } from '@/types/product';
import { subscribeToActiveProducts } from '@/services/productService';
import { subscribeToCategories, BASELINE_CATEGORIES } from '@/services/categoryService';
import { formatCurrency, fromMinorUnits } from '@/lib/utils/formatters';
import type { CollectionKey } from './CollectionPage';
import { ShopCategories } from './HomeSections';
import { ProductList } from './FeaturedCollection';
import { Action, Intro, Media, useCopy, linked } from './Content';
export function ProductsPage({
  initialProducts = [],
  collectionKey,
  filter,
}: {
  initialProducts?: Product[];
  collectionKey?: CollectionKey;
  filter?: (p: Product, key: CollectionKey) => boolean;
}) {
  const { f } = useCopy(),
    { filters: v, search, sort, products: r, banner, breadcrumb } = f;
  const params = useSearchParams();
  const [products, set] = useState(initialProducts),
    [loading, wait] = useState(!initialProducts.length);
  const [categories, update] = useState(BASELINE_CATEGORIES);
  const [category, cat] = useState('all'),
    [size, choose] = useState('all'),
    [color, tint] = useState('all');
  const [price, limit] = useState<number>(),
    [query, find] = useState(''),
    [order, sortBy] = useState('');
  const allowSearch = !!search,
    allowFilters = !!v;
  const categoryParam = params.get('category'),
    q = params.get('q');
  useEffect(() => {
    if (!collectionKey)
      return subscribeToCategories((rows) => {
        if (rows.length) update(rows);
      });
  }, [collectionKey]);
  useEffect(
    () =>
      subscribeToActiveProducts((rows) => {
        set(collectionKey && filter ? rows.filter((p) => filter(p, collectionKey)) : rows);
        wait(false);
      }),
    [collectionKey, filter],
  );
  useEffect(() => {
    cat((v?.allCategories && categoryParam) || 'all');
    choose('all');
    tint('all');
    limit(undefined);
  }, [categoryParam, allowFilters, v?.allCategories, v?.allSizes, v?.maxPrice, v?.allColors]);
  useEffect(() => find((allowSearch && q) || ''), [q, allowSearch]);
  const reset = () => {
    find('');
    cat('all');
    choose('all');
    tint('all');
    limit(undefined);
    sortBy('');
  };
  const maximum = Math.max(25000, ...products.map((p) => Math.ceil(fromMinorUnits(p.price) / 500) * 500));
  const colors = Array.from(new Set(products.flatMap((p) => p.colors || [])));
  const sizes = Array.from(new Set(['S', 'M', 'L', 'XL', ...products.flatMap((p) => p.sizes || [])]));
  const sorts = ['default', 'featured', 'newest', 'low', 'high'].filter((k) => sort?.[k]);
  const mode = sorts.includes(order) ? order : sorts[0];
  useEffect(() => {
    if (order && !sort?.[order]) sortBy('');
  }, [order, sort]);
  const list = products.filter(
    (p) =>
      (!v?.allCategories || category === 'all' || p.category.toLowerCase() === category.toLowerCase()) &&
      (!v?.allSizes || size === 'all' || p.sizes.includes(size)) &&
      (!v?.allColors || colors.length < 2 || !colors.includes(color) || p.colors?.includes(color)) &&
      (!v?.maxPrice || price === undefined || fromMinorUnits(p.price) <= price) &&
      (!search ||
        [p.name, p.description, p.tagline, p.category, ...(p.tags || [])].some((s) =>
          s?.toLowerCase().includes(query.trim().toLowerCase()),
        )),
  );
  if (mode === 'low') list.sort((a, b) => a.price - b.price);
  if (mode === 'high') list.sort((a, b) => b.price - a.price);
  if (mode === 'featured' || mode === 'newest') {
    const flag = mode === 'featured' ? 'featured' : 'isNewArrival';
    list.sort((a, b) => Number(!!b[flag]) - Number(!!a[flag]));
  }
  const count = list.length === 1 ? sort?.singular : sort?.plural;
  const hasColor = v?.allColors && colors.length > 1;
  const bannerCopy = banner?.badge || banner?.title || banner?.tagline || banner?.description;
  return (
    <div className={collectionKey ? 'collection-page' : 'catalog-page'}>
      {(linked(breadcrumb) || breadcrumb?.title) && (
        <div className="collection-breadcrumb">
          <div className="site-shell">
            <Action v={breadcrumb} className="" />
            {linked(breadcrumb) && breadcrumb.title && <span>/</span>}
            {breadcrumb.title && <h1>{breadcrumb.title}</h1>}
          </div>
        </div>
      )}
      {(bannerCopy || banner?.image) && (
        <div className="cms-columns site-shell">
          <Media
            src={banner.image}
            alt={banner.alt}
            width={900}
            height={560}
            className="w-full object-cover"
          />
          {bannerCopy && (
            <div className="space-y-3">
              {banner.badge && <span className="eyebrow">{banner.badge}</span>}
              {banner.title && <h2 className="text-3xl font-bold">{banner.title}</h2>}
              {banner.tagline && <strong>{banner.tagline}</strong>}
              {banner.description && <p>{banner.description}</p>}
            </div>
          )}
        </div>
      )}
      {collectionKey && <ShopCategories navigation />}
      <Intro v={f.intro} className="catalog-heading space-y-2" />
      {r && (
        <div className="cms-stack max-w-7xl mx-auto py-8">
          {search && (
            <div className="catalog-search flex items-center gap-3 w-full">
              <input
                aria-label={search.label || 'Search'}
                className="border rounded-lg px-4 flex-1 min-w-0"
                placeholder={search.placeholder}
                value={query}
                onChange={(e) => find(e.target.value)}
              />
              {query && search.clear && <button onClick={() => find('')}>{search.clear}</button>}
            </div>
          )}
          {(v?.allCategories || v?.allSizes || v?.maxPrice || hasColor || sorts.length > 0 || count) && (
            <div className="catalog-filters flex flex-wrap gap-5 items-center">
              {v?.allCategories && (
                <div className="flex flex-wrap gap-2 items-center">
                  {v.categories}
                  {[{ slug: 'all', name: v.allCategories }, ...categories].map((i) => (
                    <button
                      key={i.slug}
                      className="px-3"
                      aria-pressed={category === i.slug}
                      onClick={() => cat(i.slug)}
                    >
                      {i.name}
                    </button>
                  ))}
                </div>
              )}
              {v?.allSizes && (
                <div className="flex flex-wrap gap-2 items-center">
                  {v.size}
                  {['all', ...sizes].map((i) => (
                    <button key={i} className="px-3" aria-pressed={size === i} onClick={() => choose(i)}>
                      {i === 'all' ? v.allSizes : i}
                    </button>
                  ))}
                </div>
              )}
              {hasColor && (
                <label>
                  {v.color}{' '}
                  <select
                    aria-label={v.colorLabel || 'Color'}
                    value={color}
                    onChange={(e) => tint(e.target.value)}
                  >
                    <option value="all">{v.allColors}</option>
                    {colors.map((i) => (
                      <option key={i}>{i}</option>
                    ))}
                  </select>
                </label>
              )}
              {v?.maxPrice && (
                <label>
                  {v.maxPrice} {formatCurrency(price ?? maximum, 'LKR', false)}
                  <input
                    aria-label={v.priceLabel || 'Maximum price'}
                    type="range"
                    className="block w-full"
                    min="0"
                    max={maximum}
                    step="500"
                    value={price ?? maximum}
                    onChange={(e) => limit(Number(e.target.value))}
                  />
                </label>
              )}
              {count && (
                <span>
                  {list.length} {count}
                </span>
              )}
              {!!sorts.length && (
                <label className="ml-auto">
                  {sort.title}{' '}
                  <select
                    className="border px-3"
                    aria-label={sort.label || 'Sort'}
                    value={mode}
                    onChange={(e) => sortBy(e.target.value)}
                  >
                    {sorts.map((i) => (
                      <option key={i} value={i}>
                        {sort[i]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}
          {v?.reset && (
            <button className="text-link self-end" onClick={reset}>
              {v.reset}
            </button>
          )}
          {loading ? (
            r.loading && <p role="status">{r.loading}</p>
          ) : !list.length ? (
            <>
              {r.empty && <p className="text-center">{r.empty}</p>}
              {r.button && (
                <button className="button-primary mx-auto" onClick={reset}>
                  {r.button}
                </button>
              )}
            </>
          ) : (
            <ProductList products={list} label={r.label} />
          )}
        </div>
      )}
    </div>
  );
}
