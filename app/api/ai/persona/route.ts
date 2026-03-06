import { NextResponse } from 'next/server';
import { getFinancialSummary } from '@/lib/finance';
import { listAnimeRecords } from '@/lib/anime';
import { listShoppingItems } from '@/lib/shopping';
import { generateIntegratedInsight } from '@/lib/ai';

export async function GET() {
  try {
    const [financeData, watching, completed, shoppingPending] = await Promise.all([
      getFinancialSummary(),
      listAnimeRecords('watching'),
      listAnimeRecords('completed'),
      listShoppingItems(5, 'pending')
    ]);

    const animeData = {
      watchingCount: watching.length,
      completedCount: completed.length,
      recentlyWatched: watching.slice(0, 3).map(a => a.title),
    };

    const lifeData = {
        shoppingPendingCount: shoppingPending.length,
        recentShopping: shoppingPending.slice(0, 3).map(s => s.name)
    };

    const insight = await generateIntegratedInsight(financeData, animeData, lifeData);
    return NextResponse.json({ insight });
  } catch (error: any) {
    console.error('AI Persona API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
