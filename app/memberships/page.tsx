"use client";

import { useEffect, useState, useMemo } from 'react';
import { useSession } from "next-auth/react";
import MembershipHeader from '@/components/memberships/MembershipHeader';
import MembershipGrid from '@/components/memberships/MembershipGrid';
import MembershipFilterBar from '@/components/memberships/MembershipFilterBar';
import MembershipAiWidget from '@/components/memberships/MembershipAiWidget';

interface MembershipRecord {
  id: number;
  name: string;
  price: number | null;
  currency: string;
  startDate: string;
  durationMonths: number;
  endDate: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

async function safeJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export default function MembershipsPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const getToday = () => new Date().toISOString().slice(0, 10);
  const [entries, setEntries] = useState<MembershipRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showAi, setShowAi] = useState(false);
  const [hourlyWage, setHourlyWage] = useState(50);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('CNY');
  const [startDate, setStartDate] = useState(() => getToday());
  const [durationMonths, setDurationMonths] = useState('1');
  const [notes, setNotes] = useState('');

  const [status, setStatus] = useState('active');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');

  const loadEntries = async () => {
    setLoading(true);
    setError('');
    try {
      const [res, financeRes] = await Promise.all([
        fetch('/api/memberships?limit=100', { cache: 'no-store' }),
        fetch('/api/finance/summary', { cache: 'no-store' })
      ]);
      const data = await safeJson(res);
      const financeData = await safeJson(financeRes);

      if (!res.ok) {
        throw new Error(data?.error ?? '加载失败');
      }
      setEntries(data.entries ?? []);
      if (financeData?.hourlyWage) {
        setHourlyWage(financeData.hourlyWage);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEntries();
  }, []);

  const resetForm = () => {
    setName('');
    setPrice('');
    setCurrency('CNY');
    setStartDate(getToday());
    setDurationMonths('1');
    setNotes('');
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const startEdit = (item: MembershipRecord) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(item.price !== null ? String(item.price) : '');
    setCurrency(item.currency);
    setStartDate(item.startDate.slice(0, 10));
    setDurationMonths(String(item.durationMonths));
    setNotes(item.notes || '');
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !startDate || !durationMonths) {
      setError('请填写名称、开始日期与时长');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const endpoint = editingId ? `/api/memberships/${editingId}` : '/api/memberships';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          price: price.trim() ? Number(price) : null,
          currency: currency.trim() || 'CNY',
          startDate,
          durationMonths: Number(durationMonths),
          notes: notes.trim() || null,
        }),
      });
      if (res.ok) {
        await loadEntries();
        resetForm();
      } else {
        const data = await safeJson(res);
        throw new Error(data?.error ?? '保存失败');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除吗？')) return;
    try {
      await fetch(`/api/memberships/${id}`, { method: 'DELETE' });
      await loadEntries();
    } catch (e) {
      setError('删除失败');
    }
  };

  const filteredEntries = useMemo(() => {
    return entries
      .filter((item) => {
        const isExpired = new Date(item.endDate) < new Date();
        const matchesStatus = status === 'all' || (status === 'active' && !isExpired) || (status === 'expired' && isExpired);
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                             (item.notes?.toLowerCase().includes(search.toLowerCase()));
        return matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sort === 'expiry') return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
        if (sort === 'price_high') return (b.price || 0) - (a.price || 0);
        return 0;
      });
  }, [entries, status, search, sort]);

  return (
    <div className="min-h-screen bg-black text-zinc-200">
      <main className="max-w-7xl mx-auto px-6 py-12">
        <MembershipHeader 
          onAdd={() => setShowForm(true)} 
          onAiToggle={() => setShowAi(!showAi)} 
          itemCount={entries.filter(e => new Date(e.endDate) >= new Date()).length} 
          isAdmin={isAdmin}
        />

        {showAi && (
          <MembershipAiWidget onClose={() => setShowAi(false)} items={entries} />
        )}

        {isAdmin && showForm && (
          <div className="mb-12 bg-zinc-900 border border-white/10 rounded-3xl p-8 animate-in fade-in slide-in-from-top-4">
            <h2 className="text-xl font-bold mb-6 text-white">{editingId ? '编辑订阅' : '新增订阅服务'}</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">服务名称</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                      placeholder="例如：ChatGPT Plus / Bilibili 大会员"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">备注 (选填)</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors h-24 resize-none"
                      placeholder="服务用途、到期提醒等..."
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">价格 (总计)</label>
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">时长 (月)</label>
                      <input
                        type="number"
                        value={durationMonths}
                        onChange={(e) => setDurationMonths(e.target.value)}
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                        min="1"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">开始日期</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {error && <p className="text-red-400 text-sm">{error}</p>}

              <div className="flex gap-3 pt-4 border-t border-white/5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 bg-white text-black rounded-xl font-bold hover:bg-zinc-200 transition-all disabled:opacity-50"
                >
                  {submitting ? '保存中...' : '确认保存'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 bg-zinc-800 text-white rounded-xl font-medium hover:bg-zinc-700 transition-all"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        )}

        <MembershipFilterBar 
          status={status} setStatus={setStatus}
          sort={sort} setSort={setSort}
          search={search} setSearch={setSearch}
        />

        <MembershipGrid 
          items={filteredEntries} 
          hourlyWage={hourlyWage}
          loading={loading}
          onEdit={startEdit}
          onDelete={handleDelete}
          isAdmin={isAdmin}
        />
      </main>
    </div>
  );
}
