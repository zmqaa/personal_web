import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import { createShoppingItem, listShoppingItems } from '@/lib/shopping';
import { createActivity } from '@/lib/activity';
import { logVariableExpense } from '@/lib/finance';

function parseDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return value.slice(0, 10);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get('limit') ?? '50');
  const status = searchParams.get('status') as any;
  const month = searchParams.get('month');
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 500) : 50;

  const entries = await listShoppingItems(safeLimit, status || undefined, month || undefined);
  return NextResponse.json({ ok: true, entries });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'admin') {
    return NextResponse.json({ ok: false, error: '权限不足' }, { status: 403 });
  }

  const body = await request.json();
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  
  // Handle price (optional)
  let price: number | null = null;
  if (body.price !== null && body.price !== undefined && body.price !== '') {
    const p = Number(body.price);
    if (Number.isFinite(p) && p >= 0) {
      price = p;
    }
  }

  const currency = typeof body.currency === 'string' ? body.currency.trim() : 'CNY';
  const plannedDate = parseDate(body.plannedDate);
  const status = body.status === 'purchased' ? 'purchased' : 'pending';
  const purchasedAt = body.purchasedAt ? body.purchasedAt.slice(0, 10) : null;
  const notes = typeof body.notes === 'string' ? body.notes.trim() : null;

  if (!name) {
    return NextResponse.json(
      { ok: false, error: '请填写有效的名称' },
      { status: 400 }
    );
  }

  const entry = await createShoppingItem({
    name,
    price,
    currency,
    plannedDate,
    status,
    purchasedAt,
    notes,
  });

  await createActivity({
    entity: 'shopping',
    action: 'create',
    label: `新增想买：${entry.name}${entry.status === 'purchased' ? ' (已购)' : ''}`,
    entityId: entry.id,
  });

  return NextResponse.json({ ok: true, entry });
}
