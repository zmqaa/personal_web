"use client";

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { 
  UsersIcon, 
  ShieldCheckIcon, 
  CommandLineIcon, 
  TrashIcon, 
  UserPlusIcon,
  ChartBarIcon,
  CircleStackIcon
} from '@heroicons/react/24/outline';
import { formatDate } from '@/lib/utils';

interface User {
  id: number;
  username: string;
  name: string;
  role: string;
  createdAt: string;
}

interface SystemStats {
  counts: {
    users: number;
    anime: number;
    shopping: number;
    activities: number;
  };
  recentActivities: any[];
  system: {
    nodeVersion: string;
    platform: string;
    uptime: number;
  };
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && (session?.user as any)?.role !== 'admin') {
      router.push('/');
    }
  }, [session, status, router]);

  const fetchData = async () => {
    try {
      const [uRes, sRes] = await Promise.all([
        fetch('/api/system/users'),
        fetch('/api/system/stats')
      ]);
      const uData = await uRes.json();
      const sData = await sRes.json();
      setUsers(uData);
      setStats(sData);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user && (session.user as any).role === 'admin') {
      fetchData();
    }
  }, [session]);

  const updateRole = async (userId: number, newRole: string) => {
    try {
      const res = await fetch('/api/system/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId, role: newRole })
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
        setMessage({ type: 'success', text: '角色更新成功' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '更新失败' });
    }
  };

  const deleteUser = async (userId: number) => {
    if (!confirm('确定要删除此用户吗？此操作不可逆。')) return;
    try {
      const res = await fetch(`/api/system/users?id=${userId}`, { method: 'DELETE' });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== userId));
        setMessage({ type: 'success', text: '用户已删除' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '删除失败' });
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-fade-in relative">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <ShieldCheckIcon className="w-8 h-8 text-primary" />
            系统管理中心
          </h1>
          <p className="text-zinc-500 mt-2">控制中心 - 权限、日志与系统状态</p>
        </div>
        {message && (
          <div className={`px-4 py-2 rounded-lg text-sm font-medium ${
            message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}>
            {message.text}
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: '总用户', value: stats?.counts?.users ?? 0, icon: UsersIcon, color: 'text-blue-400' },
          { label: '番剧记录', value: stats?.counts?.anime ?? 0, icon: ChartBarIcon, color: 'text-emerald-400' },
          { label: '活动日志', value: stats?.counts?.activities ?? 0, icon: CommandLineIcon, color: 'text-purple-400' },
          { label: '系统平台', value: stats?.system?.platform ?? 'Unknown', icon: CircleStackIcon, color: 'text-amber-400' },
        ].map((item, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-white/5 ${item.color}`}>
              <item.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">{item.label}</p>
              <p className="text-2xl font-bold text-white mt-1">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* User Management */}
        <div className="lg:col-span-8 glass-panel rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
            <h2 className="text-lg font-bold flex items-center gap-2 text-white">
              <UsersIcon className="w-5 h-5 text-primary" />
              用户管理
            </h2>
            <button className="text-xs px-3 py-1.5 rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-all flex items-center gap-2">
              <UserPlusIcon className="w-4 h-4" />
              新增用户
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em] border-b border-white/5">
                  <th className="px-6 py-4">用户</th>
                  <th className="px-6 py-4">角色</th>
                  <th className="px-6 py-4">加入时间</th>
                  <th className="px-6 py-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 border border-white/10 flex items-center justify-center text-xs font-bold text-primary">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{user.name || user.username}</p>
                          <p className="text-[10px] text-zinc-500 font-mono">ID: {user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={user.role}
                        onChange={(e) => updateRole(user.id, e.target.value)}
                        className="bg-zinc-900/50 border border-white/10 rounded-lg text-xs px-2 py-1 text-zinc-300 focus:outline-none focus:border-primary transition-colors"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="editor">Editor</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-xs text-zinc-500 font-mono">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => deleteUser(user.id)}
                        disabled={user.username === (session?.user as any)?.username}
                        className="p-2 text-zinc-600 hover:text-red-400 transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
                        title="删除用户"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Info & Logs */}
        <div className="lg:col-span-4 space-y-8">
            <div className="glass-panel p-6 rounded-3xl">
                <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                    <CommandLineIcon className="w-4 h-4" />
                    系统环境
                </h2>
                <div className="space-y-4 font-mono text-xs">
                    <div className="flex justify-between items-center p-3 rounded-xl bg-black/20 border border-white/5">
                        <span className="text-zinc-500">Node.js</span>
                        <span className="text-emerald-400">{stats?.system?.nodeVersion || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-xl bg-black/20 border border-white/5">
                        <span className="text-zinc-500">运行平台</span>
                        <span className="text-blue-400 capitalize">{stats?.system?.platform || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-xl bg-black/20 border border-white/5">
                        <span className="text-zinc-500">运行时长</span>
                        <span className="text-purple-400">
                          {stats?.system?.uptime ? `${Math.floor(stats.system.uptime / 3600)}h ${Math.floor((stats.system.uptime % 3600) / 60)}m` : 'N/A'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="glass-panel p-6 rounded-3xl">
                <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                    <ChartBarIcon className="w-4 h-4" />
                    近期操作
                </h2>
                <div className="space-y-4">
                    {stats?.recentActivities?.map((act, i) => (
                        <div key={i} className="flex gap-4 group">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shadow-[0_0_8px_rgba(139,92,246,0.5)] group-last:bg-zinc-700 group-last:shadow-none" />
                            <div className="space-y-1">
                                <p className="text-xs text-zinc-300 line-clamp-2">{act.content}</p>
                                <p className="text-[10px] text-zinc-600 font-mono">{formatDate(act.createdAt)}</p>
                            </div>
                        </div>
                    ))}
                    {(!stats?.recentActivities || stats.recentActivities.length === 0) && (
                        <p className="text-xs text-zinc-600 italic">暂无记录</p>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
