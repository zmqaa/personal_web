import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { deleteMembership, getMembership, updateMembership } from '@/lib/memberships';
import { createActivity } from '@/lib/activity';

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

  const entry = await getMembership(id);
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

  const entry = await updateMembership(id, {
    name,
    price,
    currency,
    startDate,
    durationMonths,
    notes,
  });
  if (!entry) {
    return NextResponse.json({ ok: false, error: '未找到记录' }, { status: 404 });
  }

  await createActivity({
    entity: 'membership',
    action: 'update',
    label: `更新会员：${entry.name}`,
    entityId: entry.id,
  });

  return NextResponse.json({ ok: true, entry });
}

export async function DELETE(
  _request: Request,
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

  const existing = await getMembership(id);
  await deleteMembership(id);
  if (existing) {
    await createActivity({
      entity: 'membership',
      action: 'delete',
      label: `删除会员：${existing.name}`,
      entityId: existing.id,
    });
  }
  return NextResponse.json({ ok: true });
}
