import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { query } from '@/lib/db';

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return (session?.user as any)?.role === 'admin';
}

export async function GET() {
  if (!await isAdmin()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const [userCount] = await query<any[]>('SELECT COUNT(*) as count FROM users');
    const [animeCount] = await query<any[]>('SELECT COUNT(*) as count FROM anime_records');
    const [shoppingCount] = await query<any[]>('SELECT COUNT(*) as count FROM shopping_items');
    const [activityCount] = await query<any[]>('SELECT COUNT(*) as count FROM activity_log');
    
    // 获取最近5条系统日志或活动（如果有）
    const recentActivities = await query<any[]>(
      'SELECT * FROM activity_log ORDER BY createdAt DESC LIMIT 5'
    );

    return NextResponse.json({
      counts: {
        users: userCount.count,
        anime: animeCount.count,
        shopping: shoppingCount.count,
        activities: activityCount.count
      },
      recentActivities,
      system: {
        nodeVersion: process.version,
        platform: process.platform,
        uptime: process.uptime()
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
