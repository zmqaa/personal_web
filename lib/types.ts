// 统计数据类型
export interface StatItem {
  label: string;
  value: string | number;
  unit: string;
  change: string;
  trend?: 'up' | 'down' | 'neutral';
}

// 活动记录类型
export interface Activity {
  time: string;
  action: string;
  type: 'create' | 'update' | 'delete' | 'view';
}

// 功能特性类型
export interface Feature {
  name: string;
  ideaDate: string;
  completionDate: string;
  description: string;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  status: string;
  category: string;
}

// 成就类型
export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  date?: string;
}

// 背景配置类型
export interface BackgroundConfig {
  type: 'color' | 'gradient' | 'image';
  value: string;
  opacity?: number;
}

// 日记条目类型
export interface DiaryEntry {
  id: number;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// 会员记录类型
export interface MembershipRecord {
  id: number;
  name: string;
  price: number;
  currency: string;
  startDate: string;
  endDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

// 购物清单类型
export interface ShoppingItem {
  id: number;
  name: string;
  price: number;
  currency: string;
  plannedDate: string | null;
  status: 'pending' | 'purchased';
  purchasedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

// 资产盘点类型 (Inventory/Possessions Tracker)
export interface InventoryItem {
  id: number;
  name: string;
  category: string;
  purchaseDate: string;
  purchasePrice: number;
  currency: string;
  status: 'in_use' | 'retired' | 'lost' | 'sold';
  retiredDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

// 资产统计指标
export interface InventoryMetrics {
  totalSpent: number;
  activeItemsCount: number;
  retiredItemsCount: number;
  totalDailyCost: number; // For active items
  mostExpensiveItem: InventoryItem | null;
}
