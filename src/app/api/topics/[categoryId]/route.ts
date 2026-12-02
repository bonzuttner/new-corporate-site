import { NextRequest, NextResponse } from 'next/server';
import { getArticles } from '@/server/cms/content';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** `0` lists every article, a category id only that category's. `?page=` starts at 1. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ categoryId: string }> }
) {
  const { categoryId } = await params;
  const page = Number(request.nextUrl.searchParams.get('page') ?? '1');

  if (categoryId !== '0' && !UUID.test(categoryId)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
  }
  if (!Number.isInteger(page) || page < 1 || page > 10_000) {
    return NextResponse.json({ error: 'Invalid page' }, { status: 400 });
  }

  try {
    return NextResponse.json(await getArticles({ categoryId: categoryId === '0' ? undefined : categoryId, page }));
  } catch (error) {
    console.error('Error fetching articles:', error);
    return NextResponse.json({ error: 'Failed to fetch articles' }, { status: 502 });
  }
}
