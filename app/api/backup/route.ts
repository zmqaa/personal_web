import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // 1. Get all tables
    const tablesResult = await query<any[]>('SHOW TABLES'); 
    const tableNames = tablesResult.map(row => Object.values(row)[0] as string);

    // 2. Fetch data from all tables
    const backupData: Record<string, any[]> = {};

    for (const tableName of tableNames) {
      // Basic protection against system tables if any, though usually SHOW TABLES in a user DB only shows user tables
      const rows = await query(`SELECT * FROM ${tableName}`);
      backupData[tableName] = rows as any[];
    }

    // 3. Create response
    const json = JSON.stringify({
      version: '1.0',
      createdAt: new Date().toISOString(),
      data: backupData
    }, null, 2);

    const filename = `backup_${new Date().toISOString().split('T')[0]}.json`;

    return new NextResponse(json, {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('Backup failed:', error);
    return NextResponse.json({ error: 'Backup failed' }, { status: 500 });
  }
}
