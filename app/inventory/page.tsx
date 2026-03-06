"use client";

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useInventoryData } from '@/hooks/useInventoryData';
import { 
  PlusIcon, 
  TrashIcon, 
  ArrowPathIcon,
  ArchiveBoxIcon,
  CurrencyYenIcon,
  CalendarIcon,
  TagIcon,
  ChartBarIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';
import { InventoryItem } from '@/lib/types';

export default function InventoryPage() {
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === 'admin';
  const { 
    items, 
    metrics, 
    isLoading, 
    error, 
    addItem, 
    updateItem, 
    deleteItem,
    refresh 
  } = useInventoryData();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState<'in_use' | 'retired' | 'lost' | 'sold'>('in_use');
  const [retiredDate, setRetiredDate] = useState('');
  const [notes, setNotes] = useState('');

  const resetForm = () => {
    setName('');
    setCategory('');
    setPurchaseDate(new Date().toISOString().slice(0, 10));
    setPrice('');
    setStatus('in_use');
    setRetiredDate('');
    setNotes('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setPurchaseDate(item.purchaseDate);
    setPrice(item.purchasePrice.toString());
    setStatus(item.status);
    setRetiredDate(item.retiredDate || '');
    setNotes(item.notes || '');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name,
      category,
      purchaseDate,
      purchasePrice: parseFloat(price),
      status,
      retiredDate: status !== 'in_use' ? (retiredDate || new Date().toISOString().slice(0, 10)) : null,
      notes
    };

    let success = false;
    if (editingId) {
      success = await updateItem(editingId, data);
    } else {
      success = await addItem(data);
    }

    if (success) {
      resetForm();
    }
  };

  const calculateDailyCost = (item: InventoryItem) => {
    const start = new Date(item.purchaseDate);
    const end = item.status === 'in_use' ? new Date() : (item.retiredDate ? new Date(item.retiredDate) : new Date());
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
    return (item.purchasePrice / diffDays).toFixed(2);
  };

  const getDaysUsed = (item: InventoryItem) => {
    const start = new Date(item.purchaseDate);
    const end = item.status === 'in_use' ? new Date() : (item.retiredDate ? new Date(item.retiredDate) : new Date());
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 0;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white/90">资产盘点</h1>
          <p className="text-sm text-gray-500 mt-1">记录并分析您的个人财务资产使用价值</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => refresh()}
            className="p-2 bg-zinc-900/40 backdrop-blur-md hover:bg-zinc-800/60 rounded-full transition-colors text-white/60 border border-white/5"
            title="刷新"
          >
            <ArrowPathIcon className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          {isAdmin && (
            <button 
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
            >
              <PlusIcon className="w-5 h-5" />
              {showForm ? '关闭' : '新增资产'}
            </button>
          )}
        </div>
      </header>

      {/* Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          label="累计支出" 
          value={`${metrics?.totalSpent?.toLocaleString() || 0} ¥`} 
          icon={<CurrencyYenIcon className="w-5 h-5" />}
          subValue={`共 ${items.length} 件资产`}
        />
        <MetricCard 
          label="在用资产" 
          value={metrics?.activeItemsCount || 0} 
          icon={<ArchiveBoxIcon className="w-5 h-5" />}
          subValue={`淘汰 ${metrics?.retiredItemsCount || 0} 件`}
        />
        <MetricCard 
          label="今日使用成本" 
          value={`${metrics?.totalDailyCost?.toFixed(2) || 0} ¥`} 
          icon={<ChartBarIcon className="w-5 h-5" />}
          subValue="基于当前在用资产"
        />
        <MetricCard 
          label="最贵资产" 
          value={metrics?.mostExpensiveItem?.name || '无'} 
          icon={<TagIcon className="w-5 h-5" />}
          subValue={metrics?.mostExpensiveItem ? `${metrics.mostExpensiveItem.purchasePrice.toLocaleString()} ¥` : ''}
        />
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-400">
          <ExclamationCircleIcon className="w-5 h-5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Form Section */}
      {showForm && isAdmin && (
        <div className="bg-zinc-900/60 backdrop-blur-md border border-white/10 p-6 rounded-2xl animate-in zoom-in-95 duration-200">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">资产名称</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="我的电脑, 某某手机..."
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">分类</label>
              <input 
                type="text" 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="电子产品, 鞋服..."
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">购买价格 (¥)</label>
              <input 
                type="number" 
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">购买日期</label>
              <input 
                type="date" 
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">使用状态</label>
              <select 
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none shadow-xl"
              >
                <option value="in_use" className="bg-zinc-900">使用中</option>
                <option value="retired" className="bg-zinc-900">已淘汰</option>
                <option value="lost" className="bg-zinc-900">已丢失</option>
                <option value="sold" className="bg-zinc-900">已卖出</option>
              </select>
            </div>
            {status !== 'in_use' && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">结束日期</label>
                <input 
                  type="date" 
                  value={retiredDate}
                  onChange={(e) => setRetiredDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                />
              </div>
            )}
            <div className="md:col-span-3">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">备注</label>
              <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                rows={2}
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-2">
              <button 
                type="button" 
                onClick={resetForm}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                disabled={isLoading}
              >
                取消
              </button>
              <button 
                type="submit" 
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
                disabled={isLoading}
              >
                {editingId ? '更新资产' : '创建资产'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main List Table */}
      <div className="bg-zinc-900/60 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        {isLoading && items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <ArrowPathIcon className="w-10 h-10 text-gray-500 animate-spin" />
            <p className="text-gray-500">正在获取数据...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <ExclamationCircleIcon className="w-12 h-12 text-gray-600" />
            <div className="text-center">
              <p className="text-white font-medium">暂无资产记录</p>
              <p className="text-gray-500 text-sm">开始添加您的第一件资产吧</p>
            </div>
            {isAdmin && (
              <button 
                onClick={() => setShowForm(true)}
                className="mt-2 text-indigo-400 hover:text-indigo-300 transition-colors text-sm"
              >
                + 添加资产
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-zinc-800/40">
                  <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">资产信息</th>
                  <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">价格 & 成本</th>
                  <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">状态 & 时间</th>
                  <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">备注</th>
                  {isAdmin && <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">操作</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4">
                      <div className="font-bold text-white group-hover:text-indigo-400 transition-colors">{item.name}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1 mt-1 font-medium">
                        <TagIcon className="w-3 h-3" />
                        {item.category || '未分类'}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-white font-medium">{item.purchasePrice.toLocaleString()} {item.currency}</div>
                      <div className="text-xs text-indigo-400/80 mt-1 flex items-center gap-1 font-bold" title="平均每天的使用成本">
                        <ChartBarIcon className="w-3 h-3" />
                        {calculateDailyCost(item)} / 天
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={item.status} />
                      </div>
                      <div className="text-xs text-gray-500 flex flex-col gap-1">
                        <span className="flex items-center gap-1">
                           <CalendarIcon className="w-3 h-3" /> 
                           买于 {item.purchaseDate}
                        </span>
                        <span className="opacity-60">已用 {getDaysUsed(item)} 天</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-400 max-w-xs truncate" title={item.notes || ''}>
                      {item.notes || '-'}
                    </td>
                    {isAdmin && (
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button 
                            onClick={() => handleEdit(item)}
                            className="p-2 text-gray-500 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                          >
                            <ArrowPathIcon className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              if (window.confirm(`确定要删除 ${item.name} 吗？`)) {
                                deleteItem(item.id);
                              }
                            }}
                            className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, subValue }: { label: string; value: string | number; icon: React.ReactNode; subValue?: string }) {
  return (
    <div className="bg-zinc-900/60 backdrop-blur-md border border-white/10 p-5 rounded-2xl hover:bg-zinc-800/80 transition-all flex flex-col gap-2 relative overflow-hidden group shadow-lg">
      <div className="flex justify-between items-start">
        <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">{label}</span>
        <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300">
          {icon}
        </div>
      </div>
      <div className="text-2xl font-black text-white">{value}</div>
      {subValue && <div className="text-xs text-gray-500 font-medium">{subValue}</div>}
      <div className="absolute -right-4 -bottom-4 w-12 h-12 bg-white/5 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all" />
    </div>
  );
}

function StatusBadge({ status }: { status: InventoryItem['status'] }) {
  const styles = {
    in_use: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    retired: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    lost: 'bg-red-500/10 text-red-400 border-red-500/20',
    sold: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
  };

  const labels = {
    in_use: '使用中',
    retired: '已淘汰',
    lost: '已丢失',
    sold: '已售出'
  };

  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
