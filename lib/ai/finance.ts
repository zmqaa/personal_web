import { callDeepSeek } from './config';

export async function generateFinancialInsight(data: any): Promise<string | null> {
    const { hpPercentage, dailyAllowance, monthlyIncome, daysRemaining } = data;
    
    const prompt = `你是一位有个性的生活教练。请根据我目前的财务状况给我一个简短的（50字以内）评价。
  当前数据：
  - 生活弹性 (Flex): ${hpPercentage.toFixed(1)}% （基于储蓄已先行扣除，100%≈刚好撑完剩余天数，>100%有余力）
  - 每日额外自由额度: ${dailyAllowance.toFixed(2)} 元 (已扣除基础饮食预留)
  - 月度总收入: ${monthlyIncome} 元
  - 本月剩余天数: ${daysRemaining} 天
  
  你的目标：
  1. 如果 HP > 80% 且额度充足，给予鼓励 or 温和的消费建议。
  2. 如果 50% < HP <= 80%，提醒注意节约，保持平稳。
  3. 如果 HP < 50% 或额度很低，语气变得犀利、毒舌，强制要求克制物欲。
  4. 语言要生动有趣，不要像银行客服。
  5. 返回纯文本。`;
  
    return await callDeepSeek<string>([
      { role: 'system', content: '你是一位关心主人钱包的毒舌生活教练。' },
      { role: 'user', content: prompt }
    ], false);
}
