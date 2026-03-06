import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import { createMembership, listMemberships } from '@/lib/memberships';
import { createActivity } from '@/lib/activity';

function parseDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return value.slice(0, 10);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get('limit') ?? '50');
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 50;

  const entries = await listMemberships(safeLimit);
  return NextResponse.json({ ok: true, entries });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'admin') {
    return NextResponse.json({ ok: false, error: '权限不足' }, { status: 403 });
  }

  const body = await request.json();
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  let price: number | null = null;
  if (body.price !== null && body.price !== undefined && body.price !== '') {
    const p = Number(body.price);
    if (Number.isFinite(p) && p >= 0) {
      price = p;
    }
  }
  const currency = typeof body.currency === 'string' ? body.currency.trim() : 'CNY';
  const startDate = parseDate(body.startDate);
  const durationMonths = Number(body.durationMonths);
  const notes = typeof body.notes === 'string' ? body.notes.trim() : null;

  if (!name || !startDate || !Number.isFinite(durationMonths) || durationMonths <= 0) {
    return NextResponse.json(
      { ok: false, error: '请填写有效的名称、开始日期与时长' },
      { status: 400 }
    );
  }

  const entry = await createMembership({
    name,
    price,
    currency,
    startDate,
    durationMonths,
    notes,
  });

  await createActivity({
    entity: 'membership',
    action: 'create',
    label: `新增会员：${entry.name}`,
    entityId: entry.id,
  });

  return NextResponse.json({ ok: true, entry });
}
