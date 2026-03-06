import 'server-only';
import { query } from './db';
import { type ResultSetHeader, type RowDataPacket } from 'mysql2';

export type ShoppingStatus = 'pending' | 'purchased';

export interface ShoppingItemRecord {
  id: number;
  name: string;
  price: number | null; // Allow null for unknown price
  currency: string;
  plannedDate: string | null;
  status: ShoppingStatus;
  purchasedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

function mapRowToShoppingItem(row: any): ShoppingItemRecord {
    const toDateString = (d: any) => {
        if (!d) return null;
        if (d instanceof Date) return d.toISOString().slice(0, 10);
        return String(d).slice(0, 10);
    };
    
    return {
        id: row.id,
        name: row.name,
        price: row.price ? Number(row.price) : null,
        currency: row.currency || 'CNY',
        plannedDate: toDateString(row.plannedDate),
        status: row.status as ShoppingStatus,
        purchasedAt: row.purchasedAt instanceof Date ? row.purchasedAt.toISOString() : (row.purchasedAt ? String(row.purchasedAt) : null),
        notes: row.notes || null,
        createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
        updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
    };
}

export async function listShoppingItems(limit = 50, status?: ShoppingStatus, month?: string): Promise<ShoppingItemRecord[]> {
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(500, Math.trunc(limit))) : 50;
  let sql = 'SELECT * FROM shopping';
  const params: any[] = [];
  const conditions: string[] = [];
  
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (month) {
    // If month is provided (YYYY-MM), filter by purchasedAt
    conditions.push('DATE_FORMAT(purchasedAt, "%Y-%m") = ?');
    params.push(month);
  }
  
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  
  sql += ` ORDER BY purchasedAt DESC, updatedAt DESC, id DESC LIMIT ${safeLimit}`;
  
  const rows = await query<RowDataPacket[]>(sql, params);
  return rows.map(mapRowToShoppingItem);
}

export async function createShoppingItem(input: {
  name: string;
  price?: number | null;
  currency?: string;
  plannedDate?: string | null;
  status?: ShoppingStatus;
  purchasedAt?: string | null;
  notes?: string | null;
}): Promise<ShoppingItemRecord> {
  const sql = `
    INSERT INTO shopping (name, price, currency, plannedDate, status, purchasedAt, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  const params = [
    input.name,
    input.price ?? null,
    input.currency ?? 'CNY',
    input.plannedDate ?? null,
    input.status ?? 'pending',
    input.purchasedAt ?? null,
    input.notes ?? null
  ];

  const result = await query<ResultSetHeader>(sql, params);
  
  const newRecord = await query<RowDataPacket[]>('SELECT * FROM shopping WHERE id = ?', [result.insertId]);
  if (newRecord.length === 0) throw new Error('Failed to create shopping item');
  
  return mapRowToShoppingItem(newRecord[0]);
}

export async function updateShoppingItem(
  id: number,
  input: Partial<Omit<ShoppingItemRecord, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<ShoppingItemRecord | null> {
  const fields: string[] = [];
  const params: any[] = [];

  if (input.name !== undefined) { fields.push('name = ?'); params.push(input.name); }
  if (input.price !== undefined) { fields.push('price = ?'); params.push(input.price); }
  if (input.currency !== undefined) { fields.push('currency = ?'); params.push(input.currency); }
  if (input.plannedDate !== undefined) { fields.push('plannedDate = ?'); params.push(input.plannedDate); }
  if (input.status !== undefined) { fields.push('status = ?'); params.push(input.status); }
  if (input.purchasedAt !== undefined) { fields.push('purchasedAt = ?'); params.push(input.purchasedAt); }
  if (input.notes !== undefined) { fields.push('notes = ?'); params.push(input.notes); }

  if (fields.length === 0) {
      const rows = await query<RowDataPacket[]>('SELECT * FROM shopping WHERE id = ?', [id]);
      return rows.length > 0 ? mapRowToShoppingItem(rows[0]) : null;
  }

  const sql = `UPDATE shopping SET ${fields.join(', ')} WHERE id = ?`;
  params.push(id);

  await query(sql, params);
  
  const rows = await query<RowDataPacket[]>('SELECT * FROM shopping WHERE id = ?', [id]);
  return rows.length > 0 ? mapRowToShoppingItem(rows[0]) : null;
}

export async function getShoppingItem(id: number): Promise<ShoppingItemRecord | null> {
  const rows = await query<RowDataPacket[]>('SELECT * FROM shopping WHERE id = ?', [id]);
  return rows.length > 0 ? mapRowToShoppingItem(rows[0]) : null;
}

export async function deleteShoppingItem(id: number): Promise<void> {
  await query('DELETE FROM shopping WHERE id = ?', [id]);
}
