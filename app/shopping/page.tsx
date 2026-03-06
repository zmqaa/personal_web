"use client";

import { useEffect, useState, useRef, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import ShoppingHeader from '@/components/shopping/ShoppingHeader';
import ShoppingGrid from '@/components/shopping/ShoppingGrid';
import ShoppingFilterBar from '@/components/shopping/ShoppingFilterBar';
import ShoppingAiWidget from '@/components/shopping/ShoppingAiWidget';

interface ShoppingItem {
  id: number;
  name: string;
  price: number | null;
  currency: string;
  plannedDate: string | null;
  status: 'pending' | 'purchased';
  purchasedAt: string | null;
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

export default function ShoppingPage() {
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === 'admin';
  const getToday = () => new Date().toISOString().slice(0, 10);
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showAi, setShowAi] = useState(false);
  const [hourlyWage, setHourlyWage] = useState(50);
  
  // Filter & Sort State
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');

  // Form State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('CNY');
  const [purchasedAt, setPurchasedAt] = useState(() => getToday());
  const [notes, setNotes] = useState('');

  const formRef = useRef<HTMLDivElement>(null);

  const loadItems = async () => {
    setLoading(true);
    setError('');
    try {
      const [res, financeRes] = await Promise.all([
        fetch('/api/shopping?limit=100', { cache: 'no-store' }),
        fetch('/api/finance/summary', { cache: 'no-store' })
      ]);
      const data = await safeJson(res);
      const financeData = await safeJson(financeRes);

      if (!res.ok) {
        throw new Error(data?.error ?? '加载失败');
      }
      setItems(data.entries ?? []);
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
    void loadItems();
  }, []);

  const resetForm = () => {
    setName('');
    setPrice('');
    setCurrency('CNY');
    setPurchasedAt(getToday());
    setNotes('');
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const startEdit = (item: ShoppingItem) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(item.price !== null ? String(item.price) : '');
    setCurrency(item.currency);
    setPurchasedAt(item.purchasedAt ? item.purchasedAt.slice(0, 10) : getToday());
    setNotes(item.notes || '');
    setShowForm(true);
    
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    const numericPrice = price.trim() ? Number(price) : null;
    const isPurchased = numericPrice !== null;

    const payload = {
      name: name.trim(),
      price: numericPrice,
      currency: currency.trim() || 'CNY',
      status: isPurchased ? 'purchased' : 'pending',
      purchasedAt: isPurchased ? (purchasedAt || getToday()) : null,
      notes: notes.trim() || null,
    };

    try {
      const endpoint = editingId ? `/api/shopping/${editingId}` : '/api/shopping';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await loadItems();
        resetForm();
      }
    } catch (err) {
      setError('保存失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除吗？')) return;
    try {
      await fetch(`/api/shopping/${id}`, { method: 'DELETE' });
      await loadItems();
    } catch (e) {
      setError('删除失败');
    }
  };

  const toggleStatus = async (item: ShoppingItem) => {
    if (item.status === 'purchased') {
      // Un-purchase
      try {
        await fetch(`/api/shopping/${item.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...item, status: 'pending', price: null, purchasedAt: null }),
        });
        await loadItems();
      } catch (e) {
        setError('更新失败');
      }
    } else {
      startEdit(item);
    }
  };

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const matchesStatus = status === 'all' || item.status === status;
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                             (item.notes?.toLowerCase().includes(search.toLowerCase()));
        return matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sort === 'purchased_newest') {
          const timeA = a.purchasedAt ? new Date(a.purchasedAt).getTime() : 0;
          const timeB = b.purchasedAt ? new Date(b.purchasedAt).getTime() : 0;
          return timeB - timeA;
        }
        if (sort === 'price_high') return (b.price || 0) - (a.price || 0);
        if (sort === 'price_low') return (a.price || 0) - (b.price || 0);
        return 0;
      });
  }, [items, status, search, sort]);

  return (
    <div className="min-h-screen bg-black text-zinc-200">
      <main className="max-w-7xl mx-auto px-6 py-12">
        <ShoppingHeader 
          onAdd={() => setShowForm(true)} 
          onAiToggle={() => setShowAi(!showAi)} 
          itemCount={items.length} 
          isAdmin={isAdmin}
        />

        {isAdmin && showAi && (
          <ShoppingAiWidget onClose={() => setShowAi(false)} loadItems={loadItems} />
        )}

        {isAdmin && showForm && (
          <div ref={formRef} className="mb-12 bg-zinc-900 border border-white/10 rounded-3xl p-8 animate-in fade-in slide-in-from-top-4">
            <h2 className="text-xl font-bold mb-6 text-white">{editingId ? '编辑清单项' : '添加新清单项'}</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">物品名称</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                      placeholder="例如：索尼 MDR-MV1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">备注</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors h-24 resize-none"
                      placeholder="购买理由、规格等..."
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">价格 (选填)</label>
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">币种</label>
                      <input
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">日期</label>
                    <input
                      type="date"
                      value={purchasedAt}
                      onChange={(e) => setPurchasedAt(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                    />
                  </div>
                </div>
              </div>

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

        <ShoppingFilterBar 
          filter={status} setFilter={setStatus} 
          status={status} setStatus={setStatus}
          sort={sort} setSort={setSort}
          search={search} setSearch={setSearch}
        />

        <ShoppingGrid 
          items={filteredItems} 
          hourlyWage={hourlyWage}
          loading={loading}
          onEdit={startEdit}
          onDelete={handleDelete}
          onToggleStatus={toggleStatus}
          isAdmin={isAdmin}
        />
      </main>
    </div>
  );
}
