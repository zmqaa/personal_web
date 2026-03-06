import { callDeepSeek } from './config';

export interface ShoppingExtractionResult {
    entries: Array<{
        name: string;
        price: number | null;
        notes: string | null;
        status: 'pending' | 'purchased';
    }>;
}

export async function parseShoppingCommand(command: string): Promise<ShoppingExtractionResult | null> {
    const prompt = `
你是一位高效的购物助手。请从用户输入的命令中提取购物项。
输入内容: "${command}"

要求：
1. name: 物品名称。
2. price: 预估价格（数字，不带单位）。如果没提到则为 null。
3. notes: 额外的备注或理由。
4. status: 如果提到“买了”、“入了两件”等则为 "purchased"，否则默认为 "pending"。

Return JSON:
{
  "entries": [
    { "name": "键盘", "price": 500, "notes": "程序员必备", "status": "pending" }
  ]
}
`;

    return await callDeepSeek<ShoppingExtractionResult>([
        { role: 'system', content: '你是精准的购物数据提取专家。' },
        { role: 'user', content: prompt }
    ]);
}

export interface ShoppingAIAdvice {
  impulseRating: number; // 1-10
  advice: string;
  suggestedPriority: 'low' | 'medium' | 'high';
}

export async function analyzeShoppingItem(name: string, price: number, notes: string | null, hourlyWage: number): Promise<ShoppingAIAdvice | null> {
  const workHours = price / hourlyWage;
  const prompt = `
你是一位理智的购物助手。主人想买：${name}，价格：${price}元。
备注：${notes || '无'}
主人当前时薪约为：${hourlyWage}元。这意味着买这个东西需要工作约 ${workHours.toFixed(1)} 小时。

请分析这笔消费的必要性，并返回一个 JSON 对象。
要求：
1. impulseRating: 冲动指数 (1-10)，10 为非常冲动，1 为非常必要。
2. advice: 一句简短的点评（30字以内），要幽默且扎心或者中肯。
3. suggestedPriority: 建议优先级 ('low', 'medium', 'high')。

Return JSON only.
`;

  return await callDeepSeek<ShoppingAIAdvice>([
    { role: 'system', content: '你是一个毒舌但理智的理财猫娘助手。' },
    { role: 'user', content: prompt }
  ]);
}

export async function summarizeSpending(items: any[]): Promise<string | null> {
    const pendingItems = items.filter(i => i.status === 'pending');
    const totalPending = pendingItems.reduce((sum, i) => sum + (i.price || 0), 0);
    
    const prompt = `
主人待购清单里有 ${pendingItems.length} 件商品，总价值约 ${totalPending} 元。
商品列表：${pendingItems.map(i => `${i.name}(${i.price}元)`).join(', ')}

请写一段简短的待购清单总结（50字以内），给主人一点“压力”或者“动力”。
`;

    return await callDeepSeek<string>([
        { role: 'system', content: '你是一位优雅的管家。' },
        { role: 'user', content: prompt }
    ], false);
}
