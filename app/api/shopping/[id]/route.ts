import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { deleteShoppingItem, getShoppingItem, updateShoppingItem } from '@/lib/shopping';
import { createActivity } from '@/lib/activity';
import { logVariableExpense } from '@/lib/finance';

function parseId(idParam: string) {
  const id = Number(idParam);
  if (!Number.isFinite(id) || id <= 0) {
    return null;
  }
  return id;
}

function parseDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return value.slice(0, 10);
}

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  const id = parseId(context.params.id);
  if (!id) {
    return NextResponse.json({ ok: false, error: '无效的ID' }, { status: 400 });
  }

  const entry = await getShoppingItem(id);
  if (!entry) {
    return NextResponse.json({ ok: false, error: '未找到记录' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, entry });
}

export async function PUT(
  request: Request,
  context: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'admin') {
    return NextResponse.json({ ok: false, error: '权限不足' }, { status: 403 });
  }

  const id = parseId(context.params.id);
  if (!id) {
    return NextResponse.json({ ok: false, error: '无效的ID' }, { status: 400 });
  }

  const existing = await getShoppingItem(id);
  const body = await request.json();
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  
  // Handle price update (allow null/undefined logic)
  let price: number | null | undefined = undefined;
  if (body.price === null || body.price === '') {
    price = null;
  } else if (typeof body.price === 'number') {
    price = body.price;
  } else if (typeof body.price === 'string' && !isNaN(Number(body.price))) {
    price = Number(body.price);
  }

  const currency = typeof body.currency === 'string' ? body.currency.trim() : 'CNY';
  const plannedDate = body.plannedDate === null ? null : parseDate(body.plannedDate);
  const status = body.status === 'purchased' ? 'purchased' : 'pending';
  const purchasedAt = body.purchasedAt ? body.purchasedAt.slice(0, 10) : null;
  const notes = typeof body.notes === 'string' ? body.notes.trim() : null;

  const updateData: any = {
    currency,
    plannedDate,
    status,
    purchasedAt,
    notes,
  };

  if (name) {
    updateData.name = name;
  }
  
  if (price !== undefined) {
    if (price === null || (typeof price === 'number' && Number.isFinite(price) && price >= 0)) {
      updateData.price = price;
    }
  }

  const entry = await updateShoppingItem(id, updateData);
  if (!entry) {
    return NextResponse.json({ ok: false, error: '未找到记录' }, { status: 404 });
  }

  if (existing) {
    await createActivity({
      entity: 'shopping',
      action: entry.status === 'purchased' ? 'purchase' : (existing.status === 'purchased' ? 'unpurchase' : 'update'),
      label: entry.status === 'purchased' ? `已购：${entry.name}` : `更新清单：${entry.name}`,
      entityId: entry.id,
    });
  }

  return NextResponse.json({ ok: true, entry });

  return NextResponse.json({ ok: true, entry });
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } }
) {
  const id = parseId(context.params.id);
  if (!id) {
    return NextResponse.json({ ok: false, error: '无效的ID' }, { status: 400 });
  }

  const existing = await getShoppingItem(id);
  await deleteShoppingItem(id);
  if (existing) {
    await createActivity({
      entity: 'shopping',
      action: 'delete',
      label: `删除清单：${existing.name}`,
      entityId: existing.id,
    });
  }
  return NextResponse.json({ ok: true });
}
