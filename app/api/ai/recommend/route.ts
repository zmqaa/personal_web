import { NextRequest, NextResponse } from 'next/server';
import { listAnimeRecords } from '@/lib/anime';
import { getAIRecommendations } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    // 1. Get user's anime list
    const allAnime = await listAnimeRecords();
    
    // 2. Prepare context for AI (Filter to save tokens and improve relevance)
    // We prioritize High Rated + Recently Updated
    const contextList = allAnime
        .sort((a, b) => (Number(b.score || 0) - Number(a.score || 0)) || b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 30)
        .map(a => `- ${a.title} (Status: ${a.status}, Score: ${a.score || 'N/A'}, Tags: ${a.tags?.join(',') || 'None'})`)
        .join('\n');

    if (!contextList) {
        return NextResponse.json({ recommendations: [] });
    }

    // 3. Call AI
    const recommendations = await getAIRecommendations(contextList);
    
    // 4. Return result
    return NextResponse.json({ recommendations });

  } catch (error: any) {
    console.error('AI Recommend Error', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
