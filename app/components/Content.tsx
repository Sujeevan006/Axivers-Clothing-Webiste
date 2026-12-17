'use client';
import { createContext, useContext, useMemo, useRef, type ReactNode, type ComponentProps } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Document } from '@/lib/storefront/public';
import type { Fields } from '@/lib/storefront/content';
export { tokens } from '@/lib/storefront/tokens';
export type Docs = Record<string, Document>;
export const Content = createContext<{
  id: string;
  docs: Docs;
  failed: Set<string>;
  reject: (src: string) => void;
} | null>(null);
const History = createContext<Docs>({});
export function HistoryProvider({ children }: { children: ReactNode }) {
  const previous = useRef<Docs>({});
  return <History.Provider value={previous.current}>{children}</History.Provider>;
}
export const usePrevious = () => useContext(History);
export function useCopy(id?: string) {
  const { id: route, docs, failed, reject } = useContext(Content)!;
  const sections = docs[id || route].sections;
  return useMemo(() => {
    const f: Record<string, Fields> = {};
    const clean = (fields: Fields) =>
      !failed.size
        ? fields
        : Object.fromEntries(
            Object.entries(fields).filter(([key, value]) => !(/image$/i.test(key) && failed.has(value))),
          );
    for (const [key, section] of Object.entries(sections)) f[key] = clean(section.fields);
    const items = (key: string) =>
      (sections[key]?.items || []).map(
        (item) => ({ id: item.id, ...clean(item.fields) }) as Fields & { id: string },
      );
    return { f, items, docs, failed, reject, route };
  }, [sections, failed, docs, reject, route]);
}
export const linked = (v?: Fields) => !!(v?.href && v.button);
export const pair = (v?: Fields) => !!(v?.secondaryHref && v.secondaryButton);
export const heading = (v?: Fields) => !!(v?.title || v?.eyebrow || v?.description || linked(v));
export const links = (rows: Fields[]) => rows.filter((i) => i.label && i.href);
export function Action({
  v,
  second = false,
  className = 'text-link',
  arrow = '',
  onClick,
}: {
  v?: Fields;
  second?: boolean;
  className?: string;
  arrow?: string;
  onClick?: () => void;
}) {
  const href = second ? v?.secondaryHref : v?.href,
    label = second ? v?.secondaryButton : v?.button;
  return href && label ? (
    <Link href={href} onClick={onClick} className={className}>
      {label}
      {arrow && <span aria-hidden="true"> {arrow}</span>}
    </Link>
  ) : null;
}
export function Card({
  href,
  children,
  className,
  label,
}: {
  href?: string;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return href ? (
    <Link href={href} aria-label={label || undefined} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}
export function Media({
  src,
  alt,
  ...props
}: Omit<ComponentProps<typeof Image>, 'src' | 'alt'> & { src?: string; alt?: string }) {
  const { failed, reject } = useContext(Content)!;
  if (!src || failed.has(src) || !/^(?:\/(?!\/)|https:\/\/)/i.test(src)) return null;
  return (
    <Image
      {...props}
      alt={alt || ''}
      src={src.replaceAll(' ', '%20')}
      unoptimized={
        props.unoptimized ||
        !/^\/(images|brand)\//.test(src) ||
        src.includes('..') ||
        src.includes('?') ||
        src.endsWith('.svg')
      }
      onError={() => reject(src)}
    />
  );
}
export function Heading({ v }: { v?: Fields }) {
  if (!v || !heading(v)) return null;
  return (
    <div className="section-heading">
      {(v.eyebrow || v.title) && (
        <div>
          {v.eyebrow && <span className="eyebrow">{v.eyebrow}</span>}
          {v.title && <h2>{v.title}</h2>}
        </div>
      )}
      {v.description && <p>{v.description}</p>}
      <Action v={v} arrow="→" />
    </div>
  );
}
export function Intro({
  v,
  className = 'text-center space-y-3 max-w-3xl mx-auto',
}: {
  v?: Fields;
  className?: string;
}) {
  return v && heading(v) ? (
    <div className={className}>
      {v.eyebrow && <span className="eyebrow">{v.eyebrow}</span>}
      {v.title && <h1>{v.title}</h1>}
      {v.description && <p className="text-zinc-600">{v.description}</p>}
      <Action v={v} />
    </div>
  ) : null;
}
export function Chart({ fields, rows, keys }: { fields: Fields; rows: Fields[]; keys: string[] }) {
  const columns = keys.filter((key) => fields[key] && rows.some((row) => row[key]));
  const body = rows.filter((row) => columns.some((key) => row[key]));
  if (!body.length) return null;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm" aria-label={fields.label || fields.title}>
        <thead className="bg-ink text-paper">
          <tr>
            {columns.map((key) => (
              <th scope="col" className="p-3" key={key}>
                {fields[key]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row) => (
            <tr className="border-b border-zinc-200" key={row.id}>
              {columns.map((key) => (
                <td className="p-3" key={key}>
                  {row[key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
