import { db } from '@/lib/firebase/client';
import { Product } from '@/types/product';
import { 
  collection, 
  getDocs, 
  type QuerySnapshot,
  doc, 
  query, 
  where, 
  documentId,
  onSnapshot, 
  Unsubscribe 
} from 'firebase/firestore';

const PRODUCTS_COLLECTION = 'products';

/**
 * Checks whether a product record is a test or placeholder product that must be hidden.
 */
export function isPlaceholderOrTestProduct(raw: any): boolean {
  if (!raw) return true;
  const name = String(raw.name || '').trim().toLowerCase();
  const id = String(raw.id || '').trim().toLowerCase();
  const slug = String(raw.slug || '').trim().toLowerCase();

  return (
    name === 'test' ||
    name === 'test2' ||
    name === 'test3' ||
    name.startsWith('test ') ||
    name.startsWith('test2') ||
    name.startsWith('test3') ||
    name.startsWith('premium test') ||
    name.startsWith('placeholder') ||
    id.startsWith('test') ||
    slug.startsWith('test')
  );
}

/**
 * Normalizes and safely serializes Firestore document data into a clean Product object.
 * Maps legacy/variant fields, guards against missing arrays, and converts Timestamps to ISO strings.
 */
export function normalizeProduct(data: any, fallbackId?: string): Product {
  if (!data) return data;
  const raw = { ...data };

  // Convert Timestamps to serializable string or null
  if (raw.createdAt && typeof raw.createdAt === 'object') {
    if (typeof raw.createdAt.toDate === 'function') {
      raw.createdAt = raw.createdAt.toDate().toISOString();
    } else if (raw.createdAt.seconds !== undefined) {
      raw.createdAt = new Date(raw.createdAt.seconds * 1000).toISOString();
    } else {
      raw.createdAt = null;
    }
  }

  if (raw.updatedAt && typeof raw.updatedAt === 'object') {
    if (typeof raw.updatedAt.toDate === 'function') {
      raw.updatedAt = raw.updatedAt.toDate().toISOString();
    } else if (raw.updatedAt.seconds !== undefined) {
      raw.updatedAt = new Date(raw.updatedAt.seconds * 1000).toISOString();
    } else {
      raw.updatedAt = null;
    }
  }

  // Schema normalization
  const id = fallbackId || raw.id || '';
  const isTest = isPlaceholderOrTestProduct({ ...raw, id });

  const images = Array.isArray(raw.images) && raw.images.length > 0
    ? raw.images.filter((img: unknown): img is string => typeof img === 'string' && img.trim().length > 0)
    : Array.isArray(raw.imagePaths) && raw.imagePaths.length > 0
    ? raw.imagePaths.filter((img: unknown): img is string => typeof img === 'string' && img.trim().length > 0)
    : typeof raw.image === 'string' && raw.image.trim().length > 0
    ? [raw.image.trim()]
    : typeof raw.imageUrl === 'string' && raw.imageUrl.trim().length > 0
    ? [raw.imageUrl.trim()]
    : [];

  // Test records are always archived/draft and inactive for customer storefront
  const active = isTest ? false : Boolean(raw.active ?? raw.isActive ?? (raw.status === 'active'));
  const status = isTest ? 'draft' : (raw.status || (active ? 'active' : 'draft'));

  const rawPrice = Number(raw.priceMinor) > 0 ? Number(raw.priceMinor) : Number(raw.price) || 0;
  const price = Number.isFinite(rawPrice) ? rawPrice : 0;
  const priceMinor = price;
  const rawCompare = Number(raw.compareAtPriceMinor) > 0 ? Number(raw.compareAtPriceMinor) : Number(raw.compareAtPrice) || 0;
  const compareAtPrice = Number.isFinite(rawCompare) ? rawCompare : 0;
  const compareAtPriceMinor = compareAtPrice;
  const category = raw.category || raw.categoryId || '';
  const categoryLabel = raw.categoryLabel || (typeof category === 'string' && category ? category.charAt(0).toUpperCase() + category.slice(1) : '');
  const sizes = Array.isArray(raw.sizes) && raw.sizes.length > 0 ? raw.sizes : ['S', 'M', 'L', 'XL'];
  const colors = Array.isArray(raw.colors) && raw.colors.length > 0 ? raw.colors : [];
  const parsedStock = typeof raw.stock === 'number' ? raw.stock : Number(raw.stock);
  const stock = raw.stock !== undefined && raw.stock !== null && raw.stock !== '' && Number.isFinite(parsedStock) ? parsedStock : 50;
  const currency = raw.currency || 'LKR';
  const gender = raw.gender || 'unisex';
  const isNewArrival = Boolean(raw.isNewArrival ?? raw.newArrival ?? raw.featured);
  const isBestSeller = Boolean(raw.isBestSeller ?? raw.bestSeller);
  const collectionSlug = raw.collectionSlug || raw.collection || category;
  const tags = Array.isArray(raw.tags) ? raw.tags : [];

  const normalized: Product = {
    id,
    name: raw.name || '',
    slug: raw.slug || id,
    description: raw.description || '',
    tagline: raw.tagline || '',
    category,
    categoryLabel,
    gender,
    collectionSlug,
    isNewArrival,
    isBestSeller,
    tags,
    currency,
    price,
    priceMinor,
    compareAtPrice,
    compareAtPriceMinor,
    sizes,
    colors,
    stock,
    images,
    material: raw.material || '',
    fabricSpec: raw.fabricSpec || '',
    careInstructions: raw.careInstructions || '',
    featured: Boolean(raw.featured),
    active,
    status,
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,
  };

  return JSON.parse(JSON.stringify(normalized)) as Product;
}

/**
 * Serialize helper (alias of normalizeProduct for backward compatibility)
 */
export function serializeProduct(data: any): Product {
  return normalizeProduct(data);
}

type Filters = {
  category?: string;
  activeOnly?: boolean;
  featuredOnly?: boolean;
  gender?: string;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
};

// Always constrain public queries to active records. An empty snapshot means
// the store has no published products, including when the last one is hidden.
function publishedProducts() {
  return query(collection(db, PRODUCTS_COLLECTION), where('active', '==', true));
}

function catalog(snapshot: QuerySnapshot, options: Filters = {}) {
  return snapshot.docs
    .map(row => ({ product: normalizeProduct(row.data(), row.id), order: row.data().sortOrder ?? Infinity }))
    .sort((a, b) => a.order - b.order)
    .map(row => row.product)
    .filter(p => p.price > 0 && p.active && !isPlaceholderOrTestProduct(p))
    .filter(p => !options.featuredOnly || p.featured)
    .filter(p => !options.category || options.category === 'all' || p.category === options.category)
    .filter(p => !options.gender || options.gender === 'all' || p.gender === options.gender || p.gender === 'unisex')
    .filter(p => !options.isNewArrival || p.isNewArrival)
    .filter(p => !options.isBestSeller || p.isBestSeller);
}

export function subscribeToActiveProducts(onChange: (products: Product[]) => void, options?: Filters): Unsubscribe {
  return onSnapshot(publishedProducts(), snapshot => onChange(catalog(snapshot, options)),
    error => console.warn('Catalog updates unavailable', error.code));
}

export async function getProducts(options?: Filters): Promise<Product[]> {
  return catalog(await getDocs(publishedProducts()), options);
}

export async function getProductByIdOrSlug(value: string): Promise<Product | null> {
  const key = value === 'piping-crewneck' ? 'flagship-tee-black' : value;
  if (!key || key.includes('/')) return null;
  const byId = await getDocs(query(publishedProducts(), where(documentId(), '==', key)));
  if (!byId.empty) return catalog(byId)[0] ?? null;
  const bySlug = await getDocs(query(publishedProducts(), where('slug', '==', key)));
  return catalog(bySlug)[0] ?? null;
}
