import { connection, NextResponse } from 'next/server';
import { getCategories } from '@/server/cms/content';

export async function GET() {
  // Answer per request, never at build time. The CMS answer itself is cached in the CMS client.
  await connection();
  try {
    return NextResponse.json({ data: await getCategories() });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 502 });
  }
}
