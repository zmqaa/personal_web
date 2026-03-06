import 'server-only';

export const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';
export const API_KEY = process.env.DEEPSEEK_API_KEY || ''; 

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function callDeepSeek<T>(messages: ChatMessage[], jsonMode: boolean = true): Promise<T | null> {
  if (!API_KEY) {
    console.warn('DEEPSEEK_API_KEY is not set.');
    return null;
  }

  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        response_format: jsonMode ? { type: 'json_object' } : undefined,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      console.error('AI API Error:', response.status, await response.text());
      return null;
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) return null;
    
    return jsonMode ? JSON.parse(content) : content;
  } catch (error) {
    console.error('AI Request Failed:', error);
    return null;
  }
}
