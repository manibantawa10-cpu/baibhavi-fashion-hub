import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

// Public navigation data only; no stock or admin information.
export async function GET() {
  const categories = await db.category.findMany({
    select: { id: true, name: true, parentId: true },
    orderBy: { name: 'asc' },
  });
  return Response.json(categories, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
