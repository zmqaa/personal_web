import { callDeepSeek } from './config';

export interface MangaEnrichmentResult {
  officialTitle: string;
  originalTitle: string; 
  totalChapters: number | null;
  author: string | null;
  artist: string | null;
  coverUrl?: string; 
  synopsis?: string;
  tags?: string[];
}

export async function enrichMangaData(query: string): Promise<MangaEnrichmentResult | null> {
  const prompt = `
You are an expert manga/comic database assistant. I will give you a raw manga name.
Identify the EXACT manga and return localized information.

Raw Name: "${query}"

Guidelines:
- officialTitle: Name in Simplified Chinese.
- originalTitle: Original name (e.g. Japanese Kanji/Kana).
- synopsis: Summary MUST be in Simplified Chinese.
- tags: Subject tags/genres MUST be in Simplified Chinese.
- author: Original name (e.g. Japanese name like '吾峠呼世晴').
- artist: Original name or Simplified Chinese.
- totalChapters: Best estimate if available.

Return ONLY valid JSON:
{
  "officialTitle": "...",
  "originalTitle": "...",
  "totalChapters": 12, 
  "author": "...",
  "artist": "...",
  "synopsis": "...",
  "tags": ["...", "..."]
}
`;

  const result = await callDeepSeek<MangaEnrichmentResult>([
    { role: 'system', content: 'You are a helpful manga data assistant. You provide information in Simplified Chinese for all fields except titles and person names where original names are preferred if specified.' },
    { role: 'user', content: prompt }
  ]);

  if (result) {
    // Try original title first as it's more precise for images, then official, then query
    const titlesToTry = [result.originalTitle, result.officialTitle, query].filter(Boolean) as string[];
    
    for (const title of titlesToTry) {
        const cover = await fetchMangaImage(title);
        if (cover) {
            result.coverUrl = cover;
            break;
        }
    }
  }

  return result;
}

export async function fetchMangaImage(title: string): Promise<string> {
    try {
         // 1. MangaDex
         const mdRes = await fetch(
            `https://api.mangadex.org/manga?title=${encodeURIComponent(title)}&limit=1&includes[]=cover_art`,
            { headers: { 'User-Agent': 'PersonalWeb/1.0' } }
         );
         if (mdRes.ok) {
            const data = await mdRes.json();
            if (data.data && data.data.length > 0) {
                const manga = data.data[0];
                const coverRel = manga.relationships?.find((r: any) => r.type === 'cover_art');
                const coverFile = coverRel?.attributes?.fileName;
                if (coverFile) {
                    return `https://uploads.mangadex.org/covers/${manga.id}/${coverFile}.512.jpg`;
                }
            }
         }

         // 2. Bangumi
         const bgmRes = await fetch(`https://api.bgm.tv/search/subject/${encodeURIComponent(title)}?type=1&responseGroup=small&max_results=5`, {
             headers: { 'User-Agent': 'PersonalWeb/1.0' }
         });
         if (bgmRes.ok) {
             const bgmData = await bgmRes.json();
             if (bgmData.list && bgmData.list.length > 0) {
                 let manga = bgmData.list.find((item: any) => 
                     item.name_cn === title || item.name === title
                 );
                 if (!manga) manga = bgmData.list[0];
                 if (manga && manga.images && manga.images.large) {
                     return manga.images.large.replace('http://', 'https://');
                 }
             }
         }
 
         // 3. Jikan
         const res = await fetch(`https://api.jikan.moe/v4/manga?q=${encodeURIComponent(title)}&limit=1`);
         const data = await res.json();
         if (data.data && data.data.length > 0) {
            const manga = data.data[0];
            return manga.images?.jpg?.large_image_url || manga.images?.jpg?.image_url || '';
         }
    } catch (e) {
        console.error(`Failed to fetch manga image for ${title}`, e);
    }
    return '';
 }
