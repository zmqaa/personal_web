
export type AnimeStatus = 'watching' | 'completed' | 'dropped' | 'plan_to_watch';

export interface AnimeRecord {
  id: number;
  title: string;
  progress: number;
  totalEpisodes?: number;
  durationMinutes?: number;
  status: AnimeStatus;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export type MangaStatus = 'reading' | 'completed' | 'dropped' | 'plan_to_read';

export interface MangaRecord {
  id: number;
  title: string;
  progress: number;
  totalChapters?: number;
  status: MangaStatus;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ShoppingItemRecord {
  id: number;
  name: string;
  status: 'pending' | 'purchased';
  createdAt: string;
  price: number | null;
  currency: string;
}

export interface MembershipRecord {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  durationMonths: number;
  createdAt: string;
  price: number | null;
  currency: string;
}

export interface WatchHistoryRecord {
  id: number;
  animeId: number;
  animeTitle: string;
  episode: number;
  watchedAt: string;
}

export interface ParsedWatchHistory extends WatchHistoryRecord {
  dateObj: Date;
  dateStr: string;
  hour: number;
  month: number;
  year: number;
}

export interface RoadmapItem {
  id: number;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
}

export interface RecommendationItem {
  id?: string;
  mal_id?: number;
  title: string;
  title_japanese?: string;
  imageUrl?: string;
  score?: number;
  synopsis?: string;
  tags?: string[];
  type: 'seasonal' | 'ai';
}

export interface FinancialSummary {
  monthlyIncome: number;
  fixedExpenses: number;
  variableExpenses: number;
  savingsGoal: number;
  currentBalance: number;
  disposableBalance: number;
  dailyAllowance: number;
  hpPercentage: number;
  runwayDays?: number;
  plannedDailyFree?: number;
  daysRemaining: number;
  hourlyWage: number;
}

export const statusLabels: Record<AnimeStatus, string> = {
  watching: '追番中',
  completed: '已看完',
  dropped: '已弃坑',
  plan_to_watch: '计划看',
};

export const statusColors: Record<AnimeStatus, string> = {
  watching: '#22c55e',
  completed: '#10b981',
  dropped: '#ef4444',
  plan_to_watch: '#8b5cf6',
};

export const mangaStatusLabels: Record<MangaStatus, string> = {
  reading: '阅读中',
  completed: '已读完',
  dropped: '已弃坑',
  plan_to_read: '计划读',
};

export const mangaStatusColors: Record<MangaStatus, string> = {
  reading: '#22c55e',
  completed: '#10b981',
  dropped: '#ef4444',
  plan_to_read: '#8b5cf6',
};
