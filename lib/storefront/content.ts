import defaults from "./defaults.json";

export type Fields = Record<string, string>;
type Definition = { label: string; enabled?: boolean; fields: Fields; items?: Fields[] };
type Page = { label: string; path: string; sections: Record<string, Definition>; template?: string };
export type Block = { enabled: boolean; fields: Fields; hidden: string[] };
export type Item = Block & { id: string };
export type Section = Block & { items: Item[] };
export type Sections = Record<string, Section>;
export type Content = { schema: 1; revision: number; sections: Sections };

export const collection = "storefrontPages";
export const maxItems = 80;
const templates: Record<string, Page["sections"]> = defaults.templates;
export const pages: Record<string, Page> = Object.fromEntries(
  Object.entries<Page>(defaults.pages).map(([id, page]) => [id, {
    ...page, sections: { ...page.sections, ...(page.template && templates[page.template]) },
  }])
);

export function isPage(id: unknown): id is string {
  return typeof id === "string" && Object.hasOwn(pages, id);
}

export function makeItem(fields: Fields, id: string): Item {
  return { id, fields: { ...fields }, enabled: true, hidden: [] };
}

export function defaultSection(definition: Definition): Section {
  return {
    enabled: definition.enabled ?? true, hidden: [], fields: { ...definition.fields },
    items: (definition.items ?? []).map((fields, i) => makeItem(fields, "item-" + (i + 1))),
  };
}

export function defaultContent(id: string): Content {
  if (!isPage(id)) throw new Error("Unknown storefront page.");
  return {
    schema: 1, revision: 0,
    sections: Object.fromEntries(Object.entries(pages[id].sections).map(
      ([key, section]) => [key, defaultSection(section)]
    )),
  };
}

export const isImage = (key: string) => /image$/i.test(key);
export const isLink = (key: string) => /href$/i.test(key);

export function validUrl(value: string, image = false) {
  if (!value) return true;
  if (/[\\\u0000-\u001f\u007f]/.test(value) || value !== value.trim()) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  if (!image && /^(#\S+|mailto:[^\s@]+@[^\s@]+|tel:\+?[\d ()-]+)$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return /^https:\/\//i.test(value) && url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function readBlock(data: unknown, defaults: Fields, name: string): Block {
  if (!record(data) || typeof data.enabled !== "boolean" || !record(data.fields) ||
      !Array.isArray(data.hidden) || !data.hidden.every(k => typeof k === "string" && Object.hasOwn(defaults, k))) {
    throw new Error("Invalid visibility or fields in " + name);
  }
  const fields = { ...defaults };
  for (const [key, value] of Object.entries(data.fields)) {
    if (!Object.hasOwn(defaults, key) || typeof value !== "string" || value.length > 12000) {
      throw new Error(name + " · Check " + key + " (maximum 12,000 characters).");
    }
    if ((isLink(key) || isImage(key)) && !validUrl(value, isImage(key))) {
      throw new Error(name + " · Check " + key + ". Use a storefront path or HTTPS URL.");
    }
    if ((key === "article" || key === "productSlug") && value && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
      throw new Error(name + " · Enter a slug with lowercase letters, numbers and hyphens.");
    }
    fields[key] = value;
  }
  return { enabled: data.enabled, fields, hidden: [...new Set<string>(data.hidden)] };
}

// Only absent keys inherit defaults. Never reinsert a cleared field, removed item or disabled block.
export function parseContent(id: string, input: unknown): Content {
  const result = defaultContent(id);
  if (!record(input) || input.schema !== 1 || typeof input.revision !== "number" ||
      !Number.isSafeInteger(input.revision) || input.revision < 0 || !record(input.sections)) {
    throw new Error("Unsupported page data. Refresh the editor before saving.");
  }
  result.revision = input.revision;
  for (const [key, raw] of Object.entries(input.sections)) {
    if (!Object.hasOwn(result.sections, key) || !record(raw) || !Array.isArray(raw.items) || raw.items.length > maxItems) {
      throw new Error("Invalid section or item count. Refresh the editor.");
    }
    const def = pages[id].sections[key];
    const seen = new Set<string>();
    const items = raw.items.map((item, index) => {
      const template = def.items?.[0];
      if (!template || !record(item) || typeof item.id !== "string" ||
          !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) || seen.has(item.id)) {
        throw new Error("Invalid item in " + def.label);
      }
      seen.add(item.id);
      const empty = Object.fromEntries(Object.keys(template).map(k => [k, ""]));
      return { id: item.id, ...readBlock(item, empty, def.label + " · Item " + (index + 1)) };
    });
    result.sections[key] = { ...readBlock(raw, def.fields, def.label), items };
  }
  if (new TextEncoder().encode(JSON.stringify(result)).length > 700000) {
    throw new Error("This page is too large. Shorten the text or remove some items.");
  }
  return result;
}

function visibleFields(block: Block) {
  return Object.fromEntries(Object.entries(block.fields).filter(
    ([key, value]) => !block.hidden.includes(key) && value.trim()
  ));
}

// Public responses deliberately exclude hidden copy, editor labels and internal revisions.
export function publicContent(id: string, content: Content) {
  const sections: Record<string, { fields: Fields; items: { id: string; fields: Fields }[] }> = {};
  for (const [key, section] of Object.entries(content.sections)) {
    if (!section.enabled) continue;
    const items = section.items.filter(item => item.enabled)
      .map(item => ({ id: item.id, fields: visibleFields(item) }))
      .filter(item => Object.keys(item.fields).length);
    sections[key] = { fields: visibleFields(section), items };
  }
  return { schema: 1, id, sections };
}
