import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await query(`
      ALTER TABLE anime
      ADD COLUMN IF NOT EXISTS studio VARCHAR(255),
      ADD COLUMN IF NOT EXISTS director VARCHAR(255),
      ADD COLUMN IF NOT EXISTS original_work VARCHAR(255),
      ADD COLUMN IF NOT EXISTS cast JSON;
    `);
    
    return NextResponse.json({ success: true, message: 'Migration 004 applied' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
