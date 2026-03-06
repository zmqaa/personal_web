import { callDeepSeek } from './config';

export async function analyzeSubscriptions(memberships: any[]): Promise<string | null> {
    const active = memberships.filter(m => new Date(m.endDate) > new Date());
    const totalMonthly = active.reduce((sum, m) => sum + (m.price || 0) / (m.durationMonths || 1), 0);
    
    const prompt = `
主人目前有 ${active.length} 个活跃的服务订阅。
列表：${active.map(m => m.name).join(', ')}
平均每月订阅支出约为：${totalMonthly.toFixed(2)} 元。

请根据这些信息，给主人写一段简短的财务分析（50字以内）。
如果订阅过多，提醒精简；如果合理，给予肯定。
`;

    return await callDeepSeek<string>([
        { role: 'system', content: '你是一位精明且擅长成本控制的财务专家。' },
        { role: 'user', content: prompt }
    ], false);
}
