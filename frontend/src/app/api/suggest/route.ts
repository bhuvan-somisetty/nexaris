import { NextResponse } from 'next/server';
import { suggest } from '@/lib/catalog';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q')?.slice(0, 80) ?? '';
  return NextResponse.json(
    { suggestions: suggest(q) },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
  );
}
