import { NextResponse } from 'next/server';
import { generateDailyCompanionMessage } from '@/lib/ai';
import { query } from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rows = await query<RowDataPacket[]>(
      'SELECT title FROM anime ORDER BY updatedAt DESC LIMIT 5'
    );
    
    const titles = rows.map((r: any) => r.title);
    
    // AI Source only
    const aiMessages = await generateDailyCompanionMessage(titles);
    
    if (aiMessages.length === 0) {
       return NextResponse.json([{
         content: "今天也是充满希望的一天，休息一下吧。",
         type: 'feeling'
       }]);
    }

    return NextResponse.json(aiMessages);
  } catch (error) {
    console.error('Quote generation error:', error);
    return NextResponse.json([{
         content: "与其感慨路难行，不如马上出发。",
         type: 'feeling'
    }]);
  }
}
