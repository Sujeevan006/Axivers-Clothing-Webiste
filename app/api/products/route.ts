import { NextResponse } from 'next/server';
import { getProducts } from '@/services/productService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await getProducts();
    return NextResponse.json({ success: true, count: products.length, products },
      { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ success: false, error: 'Catalog unavailable' }, { status: 503 });
  }
}
