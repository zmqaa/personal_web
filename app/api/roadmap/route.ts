import { query } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rows = await query('SELECT * FROM roadmap_items ORDER BY createdAt DESC');
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch roadmap items' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { title, description, priority, status } = body;
    
    const result: any = await query(
      'INSERT INTO roadmap_items (title, description, priority, status) VALUES (?, ?, ?, ?)',
      [title, description || '', priority || 'medium', status || 'todo']
    );
    
    const newId = result.insertId;
    const [newItem]: any = await query('SELECT * FROM roadmap_items WHERE id = ?', [newId]);
    
    return NextResponse.json(newItem);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const body = await req.json();
        const { id, status, title, description, priority } = body;

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        // Dynamic update
        const fields = [];
        const params = [];

        if (status !== undefined) { fields.push('status = ?'); params.push(status); }
        if (title !== undefined) { fields.push('title = ?'); params.push(title); }
        if (description !== undefined) { fields.push('description = ?'); params.push(description); }
        if (priority !== undefined) { fields.push('priority = ?'); params.push(priority); }

        if (fields.length === 0) return NextResponse.json({ message: 'No changes' });

        params.push(id);
        await query(`UPDATE roadmap_items SET ${fields.join(', ')} WHERE id = ?`, params);
        
        const [updated]: any = await query('SELECT * FROM roadmap_items WHERE id = ?', [id]);
        return NextResponse.json(updated);
    } catch (e) {
        return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await query('DELETE FROM roadmap_items WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
