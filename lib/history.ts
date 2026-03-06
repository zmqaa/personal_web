import 'server-only';
import { query } from './db';
import { type ResultSetHeader, type RowDataPacket } from 'mysql2';

export interface WatchHistoryRecord {
  id: number;
  animeId: number;
  animeTitle: string;
  episode: number; // The episode number watched
  watchedAt: string; // ISO Date string
}

export interface ReadHistoryRecord {
  id: number;
  mangaId: number;
  mangaTitle: string;
  chapter: number;
  readAt: string;
}

function mapRowToHistory(row: any): WatchHistoryRecord {
    return {
        id: row.id,
        animeId: row.animeId,
        animeTitle: row.animeTitle,
        episode: row.episode,
        watchedAt: row.watchedAt instanceof Date ? row.watchedAt.toISOString() : String(row.watchedAt),
    };
}

function mapRowToReadHistory(row: any): ReadHistoryRecord {
    return {
        id: row.id,
        mangaId: row.mangaId,
        mangaTitle: row.mangaTitle,
        chapter: row.chapter,
        readAt: row.readAt instanceof Date ? row.readAt.toISOString() : String(row.readAt),
    };
}

export async function getWatchHistory(limit = 1000): Promise<WatchHistoryRecord[]> {
  const rows = await query<RowDataPacket[]>('SELECT * FROM watch_history ORDER BY watchedAt DESC LIMIT ?', [String(limit)]);
  return rows.map(mapRowToHistory);
}

export async function getWatchHistorySince(since: Date, limit = 1000): Promise<WatchHistoryRecord[]> {
  const rows = await query<RowDataPacket[]>(
    'SELECT * FROM watch_history WHERE watchedAt >= ? ORDER BY watchedAt DESC LIMIT ?',
    [since, String(limit)]
  );
  return rows.map(mapRowToHistory);
}

export async function addWatchHistory(animeId: number, animeTitle: string, episode: number, date?: Date): Promise<WatchHistoryRecord> {
  const watchedAt = (date || new Date()); // Date object is fine for mysql2
  const sql = `
    INSERT INTO watch_history (animeId, animeTitle, episode, watchedAt)
    VALUES (?, ?, ?, ?)
  `;
  
  const result = await query<ResultSetHeader>(sql, [animeId, animeTitle, episode, watchedAt]);
  
  const newRecord = await query<RowDataPacket[]>('SELECT * FROM watch_history WHERE id = ?', [result.insertId]);
  return mapRowToHistory(newRecord[0]);
}

export async function addBatchWatchHistory(animeId: number, animeTitle: string, startEpisode: number, endEpisode: number): Promise<void> {
    if (startEpisode > endEpisode) return;
    
    const watchedAt = new Date();
    const values: any[] = [];
    const placeholders: string[] = [];
    
    for (let ep = startEpisode; ep <= endEpisode; ep++) {
        placeholders.push('(?, ?, ?, ?)');
        values.push(animeId, animeTitle, ep, watchedAt);
    }
    
    const sql = `
      INSERT INTO watch_history (animeId, animeTitle, episode, watchedAt)
      VALUES ${placeholders.join(', ')}
    `;
    
    await query(sql, values);
}

export async function deleteWatchHistoryByAnime(animeId: number): Promise<void> {
    await query('DELETE FROM watch_history WHERE animeId = ?', [animeId]);
}

// Manga History
export async function getReadHistory(limit = 1000): Promise<ReadHistoryRecord[]> {
    const rows = await query<RowDataPacket[]>('SELECT * FROM manga_history ORDER BY readAt DESC LIMIT ?', [String(limit)]);
    return rows.map(mapRowToReadHistory);
}

export async function addBatchReadHistory(mangaId: number, mangaTitle: string, startChapter: number, endChapter: number): Promise<void> {
    if (startChapter > endChapter) return;
    
    const readAt = new Date();
    const values: any[] = [];
    const placeholders: string[] = [];
    
    for (let ch = startChapter; ch <= endChapter; ch++) {
        placeholders.push('(?, ?, ?, ?)');
        values.push(mangaId, mangaTitle, ch, readAt);
    }
    
    const sql = `
      INSERT INTO manga_history (mangaId, mangaTitle, chapter, readAt)
      VALUES ${placeholders.join(', ')}
    `;
    
    await query(sql, values);
}
export async function deleteReadHistoryByManga(mangaId: number): Promise<void> {
    await query('DELETE FROM manga_history WHERE mangaId = ?', [mangaId]);
}