import {
  isPage,
  pages,
  isImage,
  isLink,
  maxItems,
  validUrl,
  publicContent,
  defaultContent,
  type Fields,
} from './content';
export type Document = ReturnType<typeof publicContent>;
export type Result = { page: Document; fallback: boolean };
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
function fields(input: unknown, keys: Fields): Fields {
  if (!record(input)) throw Error('Missing fields');
  const out: Fields = {};
  for (const [key, value] of Object.entries(input)) {
    if (
      !Object.hasOwn(keys, key) ||
      typeof value !== 'string' ||
      value.length > 12000 ||
      ((isLink(key) || isImage(key)) && !validUrl(value, isImage(key))) ||
      (['article', 'productSlug'].includes(key) && value && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value))
    )
      throw Error('Invalid field');
    if (value.trim()) out[key] = value;
  }
  return out;
}
export function validate(id: string, data: unknown): Document {
  if (!isPage(id) || !record(data) || data.schema !== 1 || data.id !== id || !record(data.sections))
    throw Error('Invalid page');
  const sections: Document['sections'] = {};
  const deprecated: Record<string, string[]> = { home: ['discovery'] };
  for (const [key, s] of Object.entries(data.sections)) {
    const defs = pages[id].sections;
    if (!Object.hasOwn(defs, key)) {
      if (deprecated[id]?.includes(key)) continue;
      throw Error('Invalid section');
    }
    if (!record(s) || !Array.isArray(s.items) || s.items.length > maxItems)
      throw Error('Invalid section');
    const seen = new Set<string>();
    const items = s.items.map((item) => {
      const template = defs[key].items?.[0];
      if (
        !template ||
        !record(item) ||
        typeof item.id !== 'string' ||
        !/^[\w-]{1,80}$/.test(item.id) ||
        seen.has(item.id)
      )
        throw Error('Invalid item');
      seen.add(item.id);
      return { id: item.id, fields: fields(item.fields, template) };
    });
    sections[key] = { fields: fields(s.fields, defs[key].fields), items };
  }
  return { schema: 1, id, sections };
}
export async function requestPage(id: string, origin?: string): Promise<Result> {
  if (!isPage(id)) throw Error('Unknown storefront page');
  if (origin)
    try {
      const base = new URL(origin);
      if (
        base.username ||
        base.password ||
        base.pathname !== '/' ||
        base.search ||
        base.hash ||
        !(
          base.protocol === 'https:' ||
          (base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))
        )
      )
        throw Error('Invalid origin');
      const url = new URL('/api/content', base);
      url.search = new URLSearchParams({ page: id }).toString();
      const response = await fetch(url, {
        next: { revalidate: 60 },
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.timeout(2500),
      });
      if (response.ok) {
        const text = await response.text();
        if (text.length <= 700000) return { page: validate(id, JSON.parse(text)), fallback: false };
      }
    } catch {
      /* A disconnected admin must not prevent shopping. */
    }
  return { page: publicContent(id, defaultContent(id)), fallback: true };
}
