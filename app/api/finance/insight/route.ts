import { NextRequest, NextResponse } from 'next/server';
import { getFinancialSummary } from '@/lib/finance';
import { generateIntegratedInsight } from '@/lib/ai';
import { listAnimeRecords } from '@/lib/anime';
import { listShoppingItems } from '@/lib/shopping';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month') || undefined;
    
    const summary = await getFinancialSummary(month);
    
    // Get Context Parallely
    const [watching, completed, shoppingPending] = await Promise.all([
        listAnimeRecords('watching'),
        listAnimeRecords('completed'),
        listShoppingItems(5, 'pending')
    ]);

    const animeData = {
        watchingCount: watching.length,
        completedCount: completed.length,
        recentlyWatched: watching.slice(0, 3).map(a => a.title)
    };

    const lifeData = {
        shoppingPendingCount: shoppingPending.length,
        recentShopping: shoppingPending.slice(0, 3).map(s => s.name)
    };

    const insight = await generateIntegratedInsight(summary, animeData, lifeData);
    return NextResponse.json({ insight });
  } catch (error: any) {
    console.error('Insight Generation Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
