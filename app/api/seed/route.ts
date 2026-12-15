// Retired after the catalog migration. A request must never reset live stock or pricing.
export function GET() {
  return new Response(null, { status: 410 });
}

export const POST = GET;
