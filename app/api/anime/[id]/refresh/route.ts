import { NextResponse, NextRequest } from 'next/server';
import { getAnimeRecord, updateAnimeRecord } from '@/lib/anime';
import { enrichAnimeData } from '@/lib/ai';
import { fetchAnimeMetadata } from '@/lib/anime-provider';

export async function POST(
  _request: NextRequest,
  context: { params: { id: string } }
) {
  const id = Number(context.params.id);
  if (!id) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const current = await getAnimeRecord(id);
  if (!current) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  try {
      // 1. Fetch Metadata (Provider)
      const metadata = await fetchAnimeMetadata(current.title);
      
      // 2. Fetch AI Data
      const aiData = await enrichAnimeData(current.title);

      const updates: any = {};

      if (metadata) {
          if (metadata.coverUrl && !current.coverUrl) updates.coverUrl = metadata.coverUrl;
          if (metadata.title && !current.originalTitle) updates.originalTitle = metadata.title; // Usually provides official name
          if (metadata.description && !current.summary) updates.summary = metadata.description;
          if (metadata.totalEpisodes && !current.totalEpisodes) updates.totalEpisodes = metadata.totalEpisodes;
          if (metadata.score && !current.score) updates.score = metadata.score;
          if (metadata.isFinished !== undefined) updates.isFinished = metadata.isFinished;
      }

      if (aiData) {
          if (aiData.officialTitle && current.title === current.originalTitle) {
               // Heuristic: if current title looks like original, maybe swap? 
               // For now, let's just save officialTitle as original if empty
               if (!current.originalTitle) updates.originalTitle = aiData.originalTitle || aiData.officialTitle;
          } else {
             if (aiData.originalTitle && !current.originalTitle) updates.originalTitle = aiData.originalTitle;
          }

          if (aiData.synopsis && !current.summary) updates.summary = aiData.synopsis;
          // Force update summary if AI has one and current one is short? No, play safe.
          
          if (aiData.totalEpisodes && !current.totalEpisodes) updates.totalEpisodes = aiData.totalEpisodes;
          if (aiData.durationMinutes && !current.durationMinutes) updates.durationMinutes = aiData.durationMinutes;
          if (aiData.isFinished !== undefined) updates.isFinished = aiData.isFinished;
          
          if (aiData.tags && aiData.tags.length > 0) {
              // Merge tags
              const existingTags = current.tags || [];
              const newTags = aiData.tags.filter(t => !existingTags.includes(t));
              if (newTags.length > 0) {
                  updates.tags = [...existingTags, ...newTags];
              }
          }
      }
      
      // If we have updates, apply them
      if (Object.keys(updates).length > 0) {
          const updated = await updateAnimeRecord(id, updates);
          return NextResponse.json({ success: true, diff: updates, record: updated });
      } else {
          return NextResponse.json({ success: true, message: 'No new info found', record: current });
      }

  } catch (error: any) {
      console.error('Refresh failed:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
