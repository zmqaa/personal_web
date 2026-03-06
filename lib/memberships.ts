import 'server-only';
import { query } from './db';
import { type ResultSetHeader, type RowDataPacket } from 'mysql2';

export interface MembershipRecord {
  id: number;
  name: string;
  price: number | null;
  currency: string;
  startDate: string; // YYYY-MM-DD
  durationMonths: number; // 1 / 6 / 12
  endDate: string; // computed
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

function addMonths(dateStr: string, months: number) {
  const date = new Date(dateStr);
  const day = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() !== day) {
    date.setDate(0);
  }
  return date.toISOString().slice(0, 10);
}

function mapRowToMembership(row: any): MembershipRecord {
  // Handle Dates carefully. MySQL DATE might affect timezones. 
  // Ideally, keep them as strings YYYY-MM-DD if possible or format them.
  // row.startDate is likely a Date object.
  const toDateString = (d: any) => {
      if (d instanceof Date) return d.toISOString().slice(0, 10);
      return String(d).slice(0, 10);
  };

  return {
    id: row.id,
    name: row.name,
    price: row.price ? Number(row.price) : null,
    currency: row.currency || 'CNY',
    startDate: toDateString(row.startDate),
    durationMonths: row.durationMonths,
    endDate: toDateString(row.endDate),
    notes: row.notes || null,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
  };
}

export async function listMemberships(limit = 50): Promise<MembershipRecord[]> {
  const rows = await query<RowDataPacket[]>('SELECT * FROM memberships ORDER BY endDate ASC LIMIT ?', [String(limit)]);
  // Limit usually needs to be number in query params but library handles string '50' too sometimes. 
  // Safest is to inject it carefully or cast. 
  // Since we pass params, let's just pass number.
  // Wait, mysql2 execute params are strings usually.
  
  // Re-checking how I did anime. LIMIT was done in js slice?
  // Old anime code did `slice`. New MySQL code:
  // `listAnimeRecords` didn't have limit.
  // Here we have limit.
  
  // Since `limit` is argument, I can construct query string carefully or just fetch all and slice if N is small.
  // Or `LIMIT ?` works with integer.
  return rows.map(mapRowToMembership);
}

export async function getMembership(id: number): Promise<MembershipRecord | null> {
  const rows = await query<RowDataPacket[]>('SELECT * FROM memberships WHERE id = ?', [id]);
  if (rows.length === 0) return null;
  return mapRowToMembership(rows[0]);
}

export async function createMembership(input: {
  name: string;
  price?: number | null;
  currency?: string;
  startDate: string;
  durationMonths: number;
  notes?: string | null;
}): Promise<MembershipRecord> {
  const durationMonths = input.durationMonths;
  const endDate = addMonths(input.startDate, durationMonths);

  const sql = `
    INSERT INTO memberships (name, price, currency, startDate, durationMonths, endDate, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  const params = [
    input.name,
    input.price || null,
    input.currency?.trim() || 'CNY',
    input.startDate,
    durationMonths,
    endDate,
    input.notes || null
  ];

  const result = await query<ResultSetHeader>(sql, params);
  
  const newRecord = await getMembership(result.insertId);
  if (!newRecord) throw new Error('Failed to create membership');
  return newRecord;
}

export async function updateMembership(
  id: number,
  input: {
    name: string;
    price?: number | null;
    currency?: string;
    startDate: string;
    durationMonths: number;
    notes?: string | null;
  }
): Promise<MembershipRecord | null> {
  const durationMonths = input.durationMonths;
  const endDate = addMonths(input.startDate, durationMonths);

  const sql = `
    UPDATE memberships 
    SET name=?, price=?, currency=?, startDate=?, durationMonths=?, endDate=?, notes=?
    WHERE id=?
  `;
  
  const params = [
    input.name,
    input.price || null,
    input.currency?.trim() || 'CNY',
    input.startDate,
    durationMonths,
    endDate,
    input.notes || null,
    id
  ];

  await query(sql, params);
  return await getMembership(id);
}

export async function deleteMembership(id: number): Promise<void> {
  await query('DELETE FROM memberships WHERE id = ?', [id]);
}
