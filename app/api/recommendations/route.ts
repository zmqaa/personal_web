import { NextResponse } from 'next/server';
import { getSavedRecommendations } from '@/lib/recommendations';

export async function GET() {
  const data = await getSavedRecommendations();
  // Handle case where we receive [] from generic readJSON
  if (Array.isArray(data)) {
      return NextResponse.json({ items: [], updatedAt: null });
  }
  return NextResponse.json(data);
}
