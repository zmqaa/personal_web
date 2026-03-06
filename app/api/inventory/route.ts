import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import { listInventoryItems, createInventoryItem, getInventoryMetrics } from '@/lib/inventory';
import { createActivity } from '@/lib/activity';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const includeMetrics = searchParams.get('metrics') === 'true';
  
  try {
    const list = await listInventoryItems();
    if (includeMetrics) {
      const metrics = await getInventoryMetrics();
      return NextResponse.json({ items: list, metrics });
    }
    return NextResponse.json(list);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: '只有管理员可以添加数据' }, { status: 403 });
  }

  try {
    const json = await request.json();
    if (!json.name || !json.purchasePrice || !json.purchaseDate) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = await createInventoryItem({
      name: json.name,
      category: json.category || 'Other',
      purchaseDate: json.purchaseDate,
      purchasePrice: Number(json.purchasePrice),
      currency: json.currency || 'CNY',
      status: json.status || 'in_use',
      retiredDate: json.retiredDate || null,
      notes: json.notes || null
    });

    await createActivity({
      action: 'create',
      entity: 'inventory' as any,
      label: `添加了新资产: ${json.name}`,
      entityId: id,
      metadata: { name: json.name, price: json.purchasePrice }
    });

    return NextResponse.json({ id, message: 'Success' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
