import { NextResponse } from 'next/server';
import { getReadHistory } from '@/lib/history';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get('limit') ?? '2000');
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 10000) : 2000;

  try {
    const entries = await getReadHistory(safeLimit);
    return NextResponse.json({ ok: true, entries });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
