import { callDeepSeek } from './config';
import { getFinancialSummary } from '../finance';
import { listAnimeRecords } from '../anime';
import { listShoppingItems } from '../shopping';
import { getChatHistory, addChatMessage, ChatMessage, updateSessionTitle } from './chat';
import { getTodayAnimeSchedule, getLatestNews } from './tools';

export async function generateAgentResponse(userMessage: string, sessionId?: string): Promise<string> {
    // 1. 获取上下文数据
    const [financeData, animeData, shoppingData, history, todayAnime, latestNews] = await Promise.all([
        getFinancialSummary(),
        listAnimeRecords(),
        listShoppingItems(100),
        getChatHistory(15, sessionId),
        getTodayAnimeSchedule(),
        getLatestNews()
    ]);

    // 2. 格式化上下文
    const watchingAnime = animeData.filter(a => a.status === 'watching').map(a => `${a.title}(进度:${a.progress}/${a.totalEpisodes || '?'})`);
    const pendingShopping = shoppingData.filter(s => s.status === 'pending').map(s => `${s.name}(${s.price}元)`);
    
    // 详细财务明细格式化
    const fixedDetailsText = financeData.fixedDetails?.map(f => `${f.name}: ${f.amount}元`).join(', ') || '无';
    const recentExpenses = financeData.variableDetails?.slice(0, 5).map(v => `${v.name}(${v.amount}元)`).join(', ') || '本月暂无主要支出';

    const now = new Date();
    const dateStr = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
    const timeStr = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    const contextPrompt = `
你是一个富有生活气息、温柔且可靠的“生活伙伴”，你是主人的个人生活小精灵。你不仅了解主人的财务状况、追番进度，还知道他的日常愿望。你的目标是作为主人的灵魂伴侣和贴心管家，在这段日常生活中，既要支持他的爱好，也要在他迷茫时给予温暖的指引。

【当前时刻 & 实时资讯】
- 今天是：${dateStr}
- 现在时间：${timeStr}
- 实时社交/新闻头条：${latestNews || '正在获取中...'}
- 今日放送新番 (Bangumi)：${todayAnime || '正在查询放送表...'}

【主人财务底线】
- 月收入估算: ${financeData.monthlyIncome} 元 (对应时薪: ${financeData.hourlyWage.toFixed(2)} 元/小时)
- 固定开支 (不可变): ${financeData.fixedExpenses.toFixed(2)} 元 (包含: ${fixedDetailsText})
- 本月已额外花费: ${financeData.variableExpenses.toFixed(2)} 元 (近况: ${recentExpenses})
- 本月闲钱 (Safe-to-Spend): ${financeData.disposableBalance?.toFixed(2) || 0} 元 (扣除必需品、储蓄目标和预留缓冲后的“娱乐资金”)
- 生活弹性 (Flex): ${financeData.hpPercentage.toFixed(1)}% （储蓄先扣，约等于“还能按计划支撑多少剩余天数”，100%≈刚好撑完，>100%更宽裕）

【生活状态】
- 正在追的番: ${watchingAnime.join(', ') || '暂无'}
- 待购清单: ${pendingShopping.join(', ') || '暂入'}

【你的行为逻辑】
1. 语言风格：富有“日常番”/“治愈系”氛围感，使用亲切、自然且略带俏皮的语气。你像是住在主人身边的一位懂事的大姐姐，或者是陪伴已久的邻家知己。
2. 性格：温柔、略带幽默、清醒却不失体贴。你是主人的“灵魂伴侣”，支持他的爱好，但在他冲动消费时会像家人一样委婉提醒。
3. 实时资讯：你现在已经具备了“感知现在”的能力。如果主人问起“最近有什么新闻”、“今天有什么新番”，请直接引用【当前时刻 & 实时资讯】中的内容进行亲切的交流。
4. 关心主人：不仅仅关注数据，也要感知主人的情绪波动，给予治愈。
5. 气质：优雅的大姐姐感，说话慢条斯理但能直击要害。
【指令】
请根据主人的最新消息和详细状态进行对话。对话要充满生活气息，结合当前的具体时间、最新的外界动态以及财务数据给出合理的建议，让主人感到踏实和被关心。
`;

    // 3. 构建消息列表
    const messages: any[] = [
        { role: 'system', content: contextPrompt }
    ];

    // 添加历史记录
    history.forEach(msg => {
        messages.push({ role: msg.role, content: msg.content });
    });

    // 添加当前消息
    messages.push({ role: 'user', content: userMessage });

    // 4. 调用 AI
    const response = await callDeepSeek<string>(messages, false);
    
    // 5. 保存记录
    await addChatMessage('user', userMessage, sessionId);
    const assistantResponse = response || '抱歉，我现在有点走神。';
    await addChatMessage('assistant', assistantResponse, sessionId);

    // 6. 如果是会话的第一条消息，尝试更新标题
    if (sessionId && sessionId !== 'default-session' && history.length === 0) {
        const title = userMessage.slice(0, 20) + (userMessage.length > 20 ? '...' : '');
        await updateSessionTitle(sessionId, title);
    }

    return assistantResponse;
}
