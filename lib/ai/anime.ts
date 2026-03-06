import { callDeepSeek } from './config';

export interface AnimeEnrichmentResult {
  officialTitle: string;
  originalTitle: string; 
  totalEpisodes: number | null;
  durationMinutes: number | null; 
  coverUrl?: string; 
  synopsis?: string;
  tags?: string[];
  isFinished?: boolean; 
}

export async function enrichAnimeData(query: string): Promise<AnimeEnrichmentResult | null> {
  const prompt = `
You are an expert anime database assistant. I will give you a raw anime name.
Identify the EXACT anime (including specific season if mentioned) and return a JSON object.

Raw Name: "${query}"

Return ONLY valid JSON:
{
  "officialTitle": "Official name in Simplified Chinese (e.g., 擅长捉弄的高木同学 第一季)",
  "originalTitle": "Original name (Japanese or native language).",
  "totalEpisodes": 12, 
  "durationMinutes": 24, 
  "synopsis": "Detailed plot summary in Simplified Chinese (200-300 characters)",
  "tags": ["校园", "恋爱", "日常"],
  "isFinished": true/false (true if the anime has finished airing, false if it is currently airing or upcoming)
}
`;

  const result = await callDeepSeek<AnimeEnrichmentResult>([
    { role: 'system', content: 'You are a helpful anime data assistant that provides accurate, Chinese-localized anime information.' },
    { role: 'user', content: prompt }
  ]);

  if (result) {
    const searchParam = result.originalTitle || result.officialTitle || query;
    const cover = await fetchAnimeImage(searchParam);
    if (cover) {
        result.coverUrl = cover;
    }
  }

  return result;
}

export async function generateAnimeBriefing(title: string, summary?: string): Promise<string | null> {
  const prompt = `
    番剧名称: "${title}"
    简介: "${summary || '暂无'}"
    
    请根据以上信息，生成一段简短的【看点/避雷简报】（50-100字）。
    内容应包含：
    1. 核心看点（为什么值得看）。
    2. 潜在避雷点（例如：节奏慢、结局迷、制作贫穷等，如果没有明显的雷点可跳过）。
    3. 适合人群。
    
    请保持语气平和且客观。仅返回文本，不要包含 JSON 或其他标签。
  `;

  return await callDeepSeek<string>([
    { role: 'system', content: '你是一位资深的番剧评论家，擅长客观分析番剧的优缺点。' },
    { role: 'user', content: prompt }
  ], false);
}

export interface AIRecommendation {
  title: string;
  reason: string;
  tags: string[];
}

interface RecommendationsResponse {
  recommendations: AIRecommendation[];
}

export async function getAIRecommendations(userHistory: string): Promise<AIRecommendation[]> {
  const prompt = `
You are an expert anime recommender system. Based on the user's watch history below, recommend 5 anime series they might like.
Do NOT recommend any anime that is already in the watch history.

User Watch History:
${userHistory}

Return ONLY valid JSON with this structure:
{
  "recommendations": [
    {
      "title": "Anime Title (Simplified Chinese)",
      "reason": "Why you recommend this (max 20 words)",
      "tags": ["Tag1", "Tag2"]
    }
  ]
}
`;

  const result = await callDeepSeek<RecommendationsResponse>([
    { role: 'user', content: prompt }
  ]);

  return result?.recommendations || [];
}

export async function fetchAnimeImage(title: string): Promise<string> {
   try {
        const bgmRes = await fetch(`https://api.bgm.tv/search/subject/${encodeURIComponent(title)}?type=2&responseGroup=small&max_results=5`, {
            headers: { 'User-Agent': 'PersonalWeb/1.0' }
        });
        if (bgmRes.ok) {
            const bgmData = await bgmRes.json();
            if (bgmData.list && bgmData.list.length > 0) {
                let anime = bgmData.list.find((item: any) => 
                    item.name_cn === title || item.name === title
                );
                
                if (!anime) {
                    const hasSeasonInTitle = /第([一二三四五六七八九十0-9]+)季|Season ([0-9]+)|S([0-9]+)/i.test(title);
                    if (!hasSeasonInTitle) {
                        anime = bgmData.list.find((item: any) => {
                            const itemName = item.name_cn || item.name || '';
                            const itemHasSeason = /第[二三四五六七八九十2-9]+季|Season [2-9]|S[2-9]+/i.test(itemName);
                            return !itemHasSeason;
                        });
                    } else {
                        const seasonQuery = title.match(/第([一二三四五六七八九十0-9]+)季|Season ([0-9]+)|S([0-9]+)/i)?.[0];
                        if (seasonQuery) {
                            anime = bgmData.list.find((item: any) => {
                                const itemName = item.name_cn || item.name || '';
                                return itemName.includes(seasonQuery);
                            });
                        }
                    }
                }
                
                if (!anime) anime = bgmData.list[0];

                if (anime && anime.images && anime.images.large) {
                    return anime.images.large;
                }
            }
        }

        const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=1`);
        const data = await res.json();
        if (data.data && data.data.length > 0) {
           const anime = data.data[0];
           return anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || '';
        }
   } catch (e) {
       console.error(`Failed to fetch image for ${title}`, e);
   }
   return '';
}
