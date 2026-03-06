import { NextRequest, NextResponse } from 'next/server';
import { createAnimeRecord, listAnimeRecords, updateAnimeRecord, AnimeStatus } from '@/lib/anime';
import { createActivity } from '@/lib/activity';
import { enrichAnimeData, parseShoppingCommand, analyzeSubscriptions, summarizeSpending, callDeepSeek } from '@/lib/ai';
import { fetchAnimeMetadata } from '@/lib/anime-provider';
import { generateAndSaveRecommendations } from '@/lib/recommendations';
import { createShoppingItem, listShoppingItems } from '@/lib/shopping';
import { listMemberships } from '@/lib/memberships';

const API_KEY = process.env.DEEPSEEK_API_KEY;

export async function POST(request: NextRequest) {
  if (!API_KEY) {
    return NextResponse.json({ error: 'AI API Key not configured' }, { status: 500 });
  }

  try {
    const { command, type } = await request.json();
    if (!command) return NextResponse.json({ error: 'Command required' }, { status: 400 });

    // 1. Dispatcher / Intent Detection
    if (command.includes('分析') && command.includes('订阅')) {
        const memberships = await listMemberships();
        const analysis = await analyzeSubscriptions(memberships);
        return NextResponse.json({ success: true, message: analysis || '分析失败' });
    }

    if (command.includes('分析') && (command.includes('开销') || command.includes('清单'))) {
        const shops = await listShoppingItems(100);
        const summary = await summarizeSpending(shops);
        return NextResponse.json({ success: true, message: summary || '总结失败' });
    }

    if (command.includes('购物') || (command.includes('买') && !command.includes('看了') && !command.includes('番'))) {
        const result = await parseShoppingCommand(command);
        if (result && result.entries.length > 0) {
            const added = [];
            for (const item of result.entries) {
                const record = await createShoppingItem(item);
                added.push(record.name);
                await createActivity({
                   action: 'create',
                   entity: 'shopping',
                   label: `AI 记录了想买的东西：${record.name}`,
                   entityId: record.id
                });
            }
            return NextResponse.json({ 
                success: true, 
                message: `已为您记录购物清单：${added.join(', ')}。`,
                details: added
            });
        }
    }

    // Default: Anime processing (Same as before but cleaned up)
    const systemPrompt = `
      You are an expert Anime Tracker assistant. 
      Extract anime entries to ADD or UPDATE from the command.
      Return a JSON object with a key "entries" containing the array:
      {
        "entries": [
            { "title": "Standard Title", "status": "watching/completed/dropped/plan_to_watch", "progress": number, "totalEpisodes": number, "score": number, "tags": [] }
        ]
      }
      Return ONLY valid JSON.
    `;

    const aiRes = await callDeepSeek<any>([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: command }
    ]);

    const parsedResult = aiRes?.entries || (Array.isArray(aiRes) ? aiRes : null);
    if (!parsedResult) return NextResponse.json({ message: '没能理解关于番剧的指令。' });

    const results = [];
    const existingAnime = await listAnimeRecords();

    for (const item of parsedResult) {
        let enriched = await enrichAnimeData(item.title);
        let metadata = await fetchAnimeMetadata(enriched?.officialTitle || item.title);

        const finalTitle = enriched?.officialTitle || item.title;
        const existing = existingAnime.find(a => a.title === finalTitle || a.title.includes(finalTitle));

        const totalEpisodes = enriched?.totalEpisodes || metadata?.totalEpisodes || (existing ? existing.totalEpisodes : undefined);
        let progress = item.progress;
        let status = item.status || (existing ? existing.status : 'watching');

        // Logic: If status is 'completed', set progress to totalEpisodes
        if (status === 'completed' && totalEpisodes) {
            progress = totalEpisodes;
        } 
        // Logic: If progress is provided and equals/exceeds totalEpisodes, set status to 'completed'
        else if (progress && totalEpisodes && progress >= totalEpisodes) {
            status = 'completed';
            progress = totalEpisodes;
        }

        if (existing) {
            await updateAnimeRecord(existing.id, {
                status: status,
                progress: progress ?? existing.progress,
                score: item.score || existing.score,
                totalEpisodes: totalEpisodes,
                coverUrl: existing.coverUrl || enriched?.coverUrl || metadata?.coverUrl,
                tags: Array.from(new Set([...(existing.tags || []), ...(enriched?.tags || item.tags || [])])),
                isFinished: enriched?.isFinished ?? metadata?.isFinished ?? existing.isFinished
            });
            results.push(`更新了：${existing.title}`);
        } else {
            const newRecord = await createAnimeRecord({
                title: finalTitle,
                status: status,
                progress: progress || 0,
                score: item.score,
                totalEpisodes: totalEpisodes,
                tags: enriched?.tags || item.tags || [],
                notes: enriched?.synopsis || 'AI 自动添加',
                coverUrl: enriched?.coverUrl || metadata?.coverUrl,
                isFinished: enriched?.isFinished ?? metadata?.isFinished ?? false
            });
            results.push(`添加了：${newRecord.title}`);
        }
    }

    generateAndSaveRecommendations().catch(e => console.error('BG Recommendation Error:', e));

    return NextResponse.json({ 
        success: true, 
        message: `为您处理了 ${results.length} 部番剧`, 
        details: results 
    });

  } catch (error: any) {
    console.error('AI Command Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
