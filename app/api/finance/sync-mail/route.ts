import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { fetchUnreadBills } from '@/lib/mail';
import { parseBillWithAI } from '@/lib/ai/bill-parser';
import { logVariableExpense } from '@/lib/finance';

/**
 * GET /api/finance/sync-mail
 * 手动触发同步邮件账单
 */
export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);
    const isAdmin = (session?.user as any)?.role === 'admin';

    if (!isAdmin) {
        return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    try {
        // 1. 获取未读邮件
        const bills = await fetchUnreadBills();
        
        let totalLogged = 0;
        const results = [];

        for (const bill of bills) {
            // 优先使用 text，如果没有则使用 html (AI 处理 HTML 也没问题)
            const contentToParse = bill.text || bill.html;
            
            // 2. AI 解析
            const records = await parseBillWithAI(contentToParse);
            
            // 3. 写入数据库
            for (const record of records) {
                await logVariableExpense(
                    record.name,
                    record.amount,
                    record.category,
                    record.date
                );
                totalLogged++;
            }
            
            results.push({
                subject: bill.subject,
                count: records.length
            });
        }

        return NextResponse.json({
            success: true,
            message: `成功同步 ${totalLogged} 笔交易`,
            details: results
        });

    } catch (error: any) {
        console.error('Mail Sync Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
