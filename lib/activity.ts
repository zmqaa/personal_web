import 'server-only';
import { query } from './db';
import { type ResultSetHeader, type RowDataPacket } from 'mysql2';

export type ActivityAction = 'create' | 'update' | 'delete' | 'progress' | 'purchase' | 'unpurchase';
export type ActivityEntity = 'anime' | 'shopping' | 'diary' | 'membership' | 'inventory';

export interface ActivityRecord {
  id: number;
  action: ActivityAction;
  entity: ActivityEntity;
  label: string;
  entityId?: number;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

function mapRowToActivity(row: any): ActivityRecord {
    return {
        id: row.id,
        action: row.action as ActivityAction,
        entity: row.entity as ActivityEntity,
        label: row.label,
        entityId: row.entityId || undefined,
        createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
        metadata: row.metadata ? (typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata) : undefined
    };
}

export async function listActivities(limit = 50): Promise<ActivityRecord[]> {
  const rows = await query<RowDataPacket[]>('SELECT * FROM activity ORDER BY id DESC LIMIT ?', [String(limit)]);
  return rows.map(mapRowToActivity);
}

export async function createActivity(input: Omit<ActivityRecord, 'id' | 'createdAt'>): Promise<ActivityRecord> {
  const sql = `
    INSERT INTO activity (action, entity, label, entityId, metadata)
    VALUES (?, ?, ?, ?, ?)
  `;
  
  const params = [
    input.action,
    input.entity,
    input.label,
    input.entityId || null,
    input.metadata ? JSON.stringify(input.metadata) : null
  ];

  const result = await query<ResultSetHeader>(sql, params);
  
  // Return constructed object or fetch it. Fetching is safer for timestamps.
  const newRecord = await query<RowDataPacket[]>('SELECT * FROM activity WHERE id = ?', [result.insertId]);
  return mapRowToActivity(newRecord[0]);
}
