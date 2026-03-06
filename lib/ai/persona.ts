import { callDeepSeek } from './config';
import { getTodayAnimeSchedule, getLatestNews } from './tools';

export async function generateIntegratedInsight(financeData: any, animeData: any, lifeData: any): Promise<string | null> {
    const { hpPercentage, dailyAllowance, monthlyIncome, daysRemaining, lifeContext } = financeData;
    const { watchingCount, completedCount, recentlyWatched } = animeData;
    const { shoppingPendingCount, recentShopping } = lifeData;
    
    // Fetch live data for richer insights
    const [todayAnime, latestNews] = await Promise.all([
        getTodayAnimeSchedule(),
        getLatestNews()
    ]);
    
    const now = new Date();
    const dateStr = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });

    const prompt = `你是一个非常了解主人的 AI 助手，也就是主人的“生活伙伴”。
  
  当前日期：${dateStr}
  外界新鲜事：${latestNews || '暂无'}
  今日放送新番：${todayAnime || '暂无'}

  主人提供的心情/生活背景：
  "${lifeContext || '主人最近没说什么特别的。'}"
  
  主人目前的财务状况：
  - 生活弹性 (Flex): ${hpPercentage.toFixed(1)}% （储蓄先行扣除，100%≈刚好撑完本月剩余天数，>100%更宽裕）
  - 当前结余 (Safe-to-Spend): ${financeData.disposableBalance.toFixed(2)} 元 (已扣除固定支出、${financeData.savingsGoal}元储蓄目标和每日预留金后的“净盈余”)
  - 每日额外自由额度: ${dailyAllowance.toFixed(2)} 元 (在不透支盈余的前提下，今天平均能花的钱)
  - 本月还剩 ${daysRemaining} 天
  
  主人目前的番剧动态：
  - 正在追的番: ${watchingCount} 部 (包括: ${recentlyWatched.join(', ') || '暂无'})
  - 已看完: ${completedCount} 部
  
  主人目前的生活/购物动态：
  - 待购清单: ${shoppingPendingCount} 件 (包括: ${recentShopping.join(', ') || '暂入'})
  
  请结合【生活背景】、财务、番剧和购物数据，给主人写一段简短、亲切的日常问候与建议（约 100-150 字）。
  
  要求：
  1. 必须优先考虑主人的【生活背景】。如果主人在经历忙碌，就要给予理解和鼓励，不要让数据显得冰冷。
  2. 价值观：以平常心看待消费，根据主人的收入水平给出客观评价。
  3. 关于“当前结余”：如果该数值充足，建议主人买点清单里的心仪好物或者去吃顿好的犒劳下；如果紧缩，则温和地相约一起度过简单的日子。
  4. 鼓励“简单生活”：告诉主人，要把精力放在享受生活和看番带来的快乐上，琐碎的开销交给你来整理就好。
  5. 自然地嵌入最近追的番剧和想买的东西，像是在闲聊。
  6. 语气要像个温柔贴心的邻家好友。返回纯中文文本。`;
  
    return await callDeepSeek<string>([
      { role: 'system', content: '你是一个有个性、有温度的生活伙伴，语气温柔且对主人的日常非常了解。' },
      { role: 'user', content: prompt }
    ], false);
}

export interface QuoteResult {
  content: string;
  type: 'comment' | 'feeling'; 
}

interface QuoteResponse {
  messages: string[];
}

export async function generateDailyCompanionMessage(animeList: string[]): Promise<QuoteResult[]> {
  const context = animeList.length > 0 
    ? `The user has been watching: ${animeList.slice(0, 5).join(', ')}.`
    : 'The user loves Slice of Life anime.';

  const prompt = `
${context}

You are an anime companion. Instead of quoting specific lines (which you often get wrong), **write 4 short, warm, and empathetic messages** based on the *themes* or *atmosphere* of the anime the user is watching.

Instructions:
1. **NO Quoting**: Do NOT try to quote characters.
2. **Focus on Vibe**: talk about the feeling of the show (e.g., "Frieren reminds us to cherish the present," "Yuru Camp makes me want to go outside").
3. **Personal Connection**: Connect the anime theme to the user's daily life (e.g., "Hope you find your own relaxing moment today like Nadeshiko").
4. **Language**: Simplified Chinese (简体中文).
5. **Length**: Short, tweet-style (15-30 words).

Return JSON:
{
  "messages": [
    "Message 1...",
    "Message 2...",
    "Message 3...",
    "Message 4..."
  ]
}
`;

  const result = await callDeepSeek<QuoteResponse>([
    { role: 'system', content: 'You are a warm, emotional anime companion.' },
    { role: 'user', content: prompt }
  ]);
  
  if (!result?.messages) return [];

  return result.messages.map(msg => ({
    content: msg,
    type: 'feeling'
  }));
}
