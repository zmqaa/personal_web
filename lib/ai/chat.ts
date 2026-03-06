import { query } from '../db';

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt?: string;
  sessionId?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export async function getChatSessions(): Promise<ChatSession[]> {
  const rows = await query<any[]>('SELECT * FROM chat_sessions ORDER BY updatedAt DESC');
  return rows.map(row => ({
    id: row.id,
    title: row.title,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
  }));
}

export async function createChatSession(id: string, title: string = '新对话') {
  await query('INSERT INTO chat_sessions (id, title) VALUES (?, ?)', [id, title]);
}

export async function updateSessionTitle(id: string, title: string) {
  await query('UPDATE chat_sessions SET title = ? WHERE id = ?', [title, id]);
}

export async function deleteChatSession(id: string) {
  await query('DELETE FROM chat_messages WHERE sessionId = ?', [id]);
  await query('DELETE FROM chat_sessions WHERE id = ?', [id]);
}

export async function getChatHistory(limit: number = 50, sessionId?: string): Promise<ChatMessage[]> {
  const safeLimit = Math.max(1, Math.min(200, Math.floor(limit)));
  
  let sql = 'SELECT * FROM chat_messages';
  const params: any[] = [];
  
  if (sessionId) {
    sql += ' WHERE sessionId = ?';
    params.push(sessionId);
  } else {
    sql += ' WHERE sessionId IS NULL OR sessionId = "default-session"';
  }
  
  sql += ` ORDER BY id DESC LIMIT ${safeLimit}`;
  
  const rows = await query<any[]>(sql, params);
  return rows.reverse().map(row => ({
    id: row.id,
    role: row.role,
    content: row.content,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    sessionId: row.sessionId
  }));
}

export async function addChatMessage(role: 'user' | 'assistant' | 'system', content: string, sessionId?: string) {
  await query('INSERT INTO chat_messages (role, content, sessionId) VALUES (?, ?, ?)', [role, content, sessionId || 'default-session']);
  
  // Update session updatedAt
  if (sessionId && sessionId !== 'default-session') {
      await query('UPDATE chat_sessions SET updatedAt = NOW() WHERE id = ?', [sessionId]);
  }
}

export async function clearChatHistory() {
  await query('DELETE FROM chat_messages');
  await query('DELETE FROM chat_sessions');
}

