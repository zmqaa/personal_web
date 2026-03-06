import { NextResponse } from 'next/server';
import { listActivities } from '@/lib/activity';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get('limit') ?? '100');
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 5000) : 100;

  const entries = await listActivities(safeLimit);
  return NextResponse.json({ ok: true, entries });
}
