import { NextRequest, NextResponse } from 'next/server';
import { getFinancialSummary } from '@/lib/finance';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    const summary = await getFinancialSummary(month || undefined);
    return NextResponse.json(summary);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
