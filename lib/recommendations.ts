import 'server-only';
import { query } from './db';
import { type ResultSetHeader, type RowDataPacket } from 'mysql2';
import { listAnimeRecords } from './anime';
import { getAIRecommendations, fetchAnimeImage } from './ai';

export interface AIRecommendationItem {
  id: string; // usually title or a uuid
  title: string;
  reason: string;
  tags: string[];
  imageUrl?: string;
  score?: number;
}

export interface RecommendationStorage {
  updatedAt: string;
  items: AIRecommendationItem[];
}

export async function getSavedRecommendations(): Promise<RecommendationStorage> {
  const rows = await query<RowDataPacket[]>(
    'SELECT id, title, reason, tags, imageUrl, score, updatedAt FROM recommendations ORDER BY updatedAt DESC, id DESC'
  );

  if (rows.length === 0) {
    return { updatedAt: '', items: [] };
  }

  const items = rows.map((row) => ({
    id: String(row.id),
    title: row.title,
    reason: row.reason,
    tags: Array.isArray(row.tags) ? row.tags : (typeof row.tags === 'string' ? JSON.parse(row.tags) : []),
    imageUrl: row.imageUrl || undefined,
    score: row.score ? Number(row.score) : undefined,
  }));

  const updatedAt = rows[0].updatedAt instanceof Date
    ? rows[0].updatedAt.toISOString()
    : String(rows[0].updatedAt);

  return { updatedAt, items };
}

export async function saveRecommendations(items: AIRecommendationItem[]): Promise<void> {
    // Replace existing rows with new recommendations
    await query('DELETE FROM recommendations');

    if (items.length === 0) return;

    const sql = `
      INSERT INTO recommendations (title, reason, tags, imageUrl, score)
      VALUES ${items.map(() => '(?, ?, ?, ?, ?)').join(', ')}
    `;

    const params: any[] = [];
    items.forEach((item) => {
      params.push(
        item.title,
        item.reason,
        JSON.stringify(item.tags || []),
        item.imageUrl || null,
        item.score || null
      );
    });

    await query(sql, params);
}

export async function generateAndSaveRecommendations(): Promise<number> {
    console.log('[AI Recommendation] Starting generation triggered by update...');
    // 1. Get user's anime list
    const allAnime = await listAnimeRecords();
    
    // 2. Context
    const contextList = allAnime
        .sort((a, b) => (Number(b.score || 0) - Number(a.score || 0)) || b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 30)
        .map(a => `- ${a.title} (Score: ${a.score || 'N/A'}, Tags: ${a.tags?.join(',') || 'None'})`)
        .join('\n');

    if (!contextList) {
        return 0;
    }

    // 3. Get AI Recommendations (Text only)
    const rawRecommendations = await getAIRecommendations(contextList);
    
    // 4. Enrich with Images (Parallel/Sequential Fetch)
    const enrichedRecs: AIRecommendationItem[] = [];

    for (const rec of rawRecommendations) {
        // Sleep small amount to be nice to API
        await new Promise(r => setTimeout(r, 500)); 
        const imageUrl = await fetchAnimeImage(rec.title);
        enrichedRecs.push({
            id: rec.title, 
            title: rec.title,
            reason: rec.reason,
            tags: rec.tags,
            imageUrl
        });
    }

    // 5. Save to local DB
    if (enrichedRecs.length > 0) {
        await saveRecommendations(enrichedRecs);
        console.log(`[AI Recommendation] Successfully saved ${enrichedRecs.length} recommendations.`);
    } else {
        console.log('[AI Recommendation] No recommendations generated.');
    }
    
    return enrichedRecs.length;
}
