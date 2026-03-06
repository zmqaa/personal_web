import { NextResponse } from 'next/server';
import { generateAndSaveRecommendations } from '@/lib/recommendations';

export async function POST() {
  try {
    const count = await generateAndSaveRecommendations();
    
    return NextResponse.json({ success: true, count });

  } catch (error: any) {
    console.error('AI Generate & Save Error', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
