'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useDialogFocus } from './useDialogFocus';
import { useCopy, tokens, links, Media } from './Content';
import { StoreIcon } from './StoreIcon';
import { useRouter } from 'next/navigation';
import type { Product } from '@/types/product';
import { subscribeToActiveProducts } from '@/services/productService';
import { formatCurrency } from '@/lib/utils/formatters';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filteredResults, setFilteredResults] = useState<Product[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const panelRef = useDialogFocus(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      const unsubscribe = subscribeToActiveProducts(setAllProducts);
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      return () => {
        clearTimeout(timer);
        unsubscribe();
      };
    } else {
      setQuery('');
      setFilteredResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setFilteredResults([]);
      return;
    }
    const q = query.toLowerCase().trim();
    const matches = allProducts.filter((product) => {
      const matchName = product.name?.toLowerCase().includes(q);
      const matchCat =
        product.categoryLabel?.toLowerCase().includes(q) || product.category?.toLowerCase().includes(q);
      const matchDesc = product.description?.toLowerCase().includes(q);
      const matchTags = product.tags?.some((t) => t.toLowerCase().includes(q));
      return matchName || matchCat || matchDesc || matchTags;
    });
    setFilteredResults(matches.slice(0, 6));
  }, [query, allProducts]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Enter' && query.trim()) {
      e.preventDefault();
      onClose();
      router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const { f, items, failed } = useCopy('search'),
    { search: s, suggestions, results: r, empty } = f;
  if (!isOpen || !s) return null;
  const rows = links(items('suggestions')).filter(
    (i) => !['/lookbook', '/journal'].some((p) => i.href === p || i.href.startsWith(p + '/')),
  );
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-ink/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={s.title || 'Search'}
        tabIndex={-1}
        className="search-panel relative w-full max-w-2xl bg-surface border border-zinc-200 rounded-2xl shadow-2xl overflow-y-auto z-10 max-h-[80vh]"
      >
        <div className="flex items-center px-5 py-4 gap-2">
          <StoreIcon name="search" />
          <input
            ref={inputRef}
            type="search"
            aria-label={s.label || 'Search'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={s.placeholder}
            className="flex-1 min-w-0 outline-none"
          />
          {query && s.clear && <button onClick={() => setQuery('')}>{s.clear}</button>}
          <button className="icon-button" aria-label={s.close || 'Close'} onClick={onClose}>
            <StoreIcon name="close" />
          </button>
        </div>
        {!query.trim()
          ? rows.length > 0 && (
              <div className="border-t p-5 flex flex-wrap gap-3">
                {suggestions.title && <h3 className="w-full font-bold">{suggestions.title}</h3>}
                {rows.map((i) => (
                  <Link
                    className="px-3 py-1 rounded-full border border-zinc-300"
                    key={i.id}
                    href={i.href}
                    onClick={onClose}
                  >
                    {i.label}
                  </Link>
                ))}
              </div>
            )
          : filteredResults.length
            ? r && (
                <div className="border-t p-5 space-y-3">
                  {r.title && <h3>{tokens(r.title, { count: filteredResults.length })}</h3>}
                  {filteredResults.map((p) => {
                    const image = p.images.find((src) => !failed.has(src)) || r.fallbackImage;
                    return (
                      <Link
                        key={p.id}
                        href={'/product/' + (p.slug || p.id)}
                        onClick={onClose}
                        className="flex gap-3 items-center"
                      >
                        <Media src={image} alt={p.name} width={60} height={60} className="rounded-lg" />
                        <div className="flex-1">
                          <span className="block text-muted">{p.categoryLabel || r.fallback}</span>
                          <strong>{p.name}</strong>
                          <p>{formatCurrency(p.price, p.currency || 'LKR', true)}</p>
                        </div>
                        {r.button && <span>{r.button} →</span>}
                      </Link>
                    );
                  })}
                </div>
              )
            : (empty?.title || empty?.description) && (
                <div className="text-center p-6">
                  {empty.title && <h3>{tokens(empty.title, { query })}</h3>}
                  {empty.description && <p>{empty.description}</p>}
                </div>
              )}
      </div>
    </div>
  );
};
