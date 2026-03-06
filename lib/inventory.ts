import 'server-only';
import { query } from './db';
import { type ResultSetHeader, type RowDataPacket } from 'mysql2';
import { InventoryItem, InventoryMetrics } from './types';

export async function listInventoryItems(): Promise<InventoryItem[]> {
  const sql = 'SELECT * FROM inventory ORDER BY purchaseDate DESC';
  const rows = await query<RowDataPacket[]>(sql);
  return rows.map(mapRowToInventoryItem);
}

export async function getInventoryItem(id: number): Promise<InventoryItem | null> {
  const sql = 'SELECT * FROM inventory WHERE id = ?';
  const rows = await query<RowDataPacket[]>(sql, [id]);
  return rows.length > 0 ? mapRowToInventoryItem(rows[0]) : null;
}

export async function createInventoryItem(item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  const sql = `
    INSERT INTO inventory (name, category, purchaseDate, purchasePrice, currency, status, retiredDate, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const result = await query<ResultSetHeader>(sql, [
    item.name,
    item.category,
    item.purchaseDate,
    item.purchasePrice,
    item.currency || 'CNY',
    item.status || 'in_use',
    item.retiredDate,
    item.notes
  ]);
  return result.insertId;
}

export async function updateInventoryItem(id: number, item: Partial<InventoryItem>): Promise<void> {
  const fields = [];
  const params = [];
  
  if (item.name !== undefined) { fields.push('name = ?'); params.push(item.name); }
  if (item.category !== undefined) { fields.push('category = ?'); params.push(item.category); }
  if (item.purchaseDate !== undefined) { fields.push('purchaseDate = ?'); params.push(item.purchaseDate); }
  if (item.purchasePrice !== undefined) { fields.push('purchasePrice = ?'); params.push(item.purchasePrice); }
  if (item.currency !== undefined) { fields.push('currency = ?'); params.push(item.currency); }
  if (item.status !== undefined) { fields.push('status = ?'); params.push(item.status); }
  if (item.retiredDate !== undefined) { fields.push('retiredDate = ?'); params.push(item.retiredDate); }
  if (item.notes !== undefined) { fields.push('notes = ?'); params.push(item.notes); }

  if (fields.length === 0) return;

  const sql = `UPDATE inventory SET ${fields.join(', ')} WHERE id = ?`;
  params.push(id);
  await query(sql, params);
}

export async function deleteInventoryItem(id: number): Promise<void> {
  const sql = 'DELETE FROM inventory WHERE id = ?';
  await query(sql, [id]);
}

export async function getInventoryMetrics(): Promise<InventoryMetrics> {
  const items = await listInventoryItems();
  
  let totalSpent = 0;
  let activeItemsCount = 0;
  let retiredItemsCount = 0;
  let totalDailyCost = 0;
  let mostExpensiveItem: InventoryItem | null = null;

  const now = new Date();

  for (const item of items) {
    const price = Number(item.purchasePrice);
    totalSpent += price;
    
    if (item.status === 'in_use') {
      activeItemsCount++;
      const startDate = new Date(item.purchaseDate);
      const diffTime = Math.abs(now.getTime() - startDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
      totalDailyCost += price / diffDays;
    } else {
      retiredItemsCount++;
      // Optional: could add logic for retired items daily cost based on period of use
    }

    if (!mostExpensiveItem || price > mostExpensiveItem.purchasePrice) {
      mostExpensiveItem = item;
    }
  }

  return {
    totalSpent,
    activeItemsCount,
    retiredItemsCount,
    totalDailyCost,
    mostExpensiveItem
  };
}

function mapRowToInventoryItem(row: any): InventoryItem {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    purchaseDate: row.purchaseDate instanceof Date ? row.purchaseDate.toISOString().split('T')[0] : String(row.purchaseDate),
    purchasePrice: Number(row.purchasePrice),
    currency: row.currency,
    status: row.status as InventoryItem['status'],
    retiredDate: row.retiredDate ? (row.retiredDate instanceof Date ? row.retiredDate.toISOString().split('T')[0] : String(row.retiredDate)) : null,
    notes: row.notes,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
  };
}
