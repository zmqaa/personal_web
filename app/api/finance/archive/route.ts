import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import { archiveFinancialMonth, getFinancialSnapshots, deleteFinancialSnapshot } from '@/lib/finance';

export async function GET() {
  try {
    const snapshots = await getFinancialSnapshots();
    return NextResponse.json(snapshots);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: '只有管理员可以修改财务存档' }, { status: 403 });
  }

  try {
    const { month } = await request.json();
    if (!month) {
        return NextResponse.json({ error: 'Month is required' }, { status: 400 });
    }
    await deleteFinancialSnapshot(month);
    return NextResponse.json({ success: true, message: `Month ${month} unarchived successfully` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: '只有管理员可以修改财务存档' }, { status: 403 });
  }

  try {
    const { month } = await request.json();
    if (!month) {
        return NextResponse.json({ error: 'Month is required' }, { status: 400 });
    }
    await archiveFinancialMonth(month);
    return NextResponse.json({ success: true, message: `Month ${month} archived successfully` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
