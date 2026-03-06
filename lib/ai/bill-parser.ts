import { callDeepSeek } from './config';

export interface BillRecord {
    name: string;
    amount: number;
    category: string;
    date: string; // YYYY-MM-DD HH:mm:ss
}

/**
 * 使用 DeepSeek 解析邮件文本中的消费信息
 */
export async function parseBillWithAI(emailContent: string): Promise<BillRecord[]> {
    const prompt = `
    你是一个财务助手。请从以下邮件内容中提取所有消费记录。
    
    提取要求：
    1. 识别商户名称（描述）、消费金额、分类（食、行、购、娱、其他）。
    2. 提取消费的具体日期和时间。
    3. 如果邮件涉及多笔消费，请全部提取。
    4. 如果内容中不包含消费信息，请返回空数组。

    待解析邮件内容：
    ---
    ${emailContent}
    ---

    请仅返回 JSON 数组，格式如下：
    [
      { "name": "商户名", "amount": 10.0, "category": "分类", "date": "2024-01-01 12:00:00" }
    ]
    `;

    try {
        const result = await callDeepSeek<BillRecord[]>(
            [
                { role: 'system', content: '你是一个专业的财务数据提取助手。' },
                { role: 'user', content: prompt }
            ],
            true
        );

        return result || [];
    } catch (error) {
        console.error('AI Parsing Error:', error);
        return [];
    }
}
