"use client";

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import FinanceHeader from '@/components/finance/FinanceHeader';
import FinanceTabs from '@/components/finance/FinanceTabs';
import SettingsPanel from '@/components/finance/SettingsPanel';
import OverviewTab from '@/components/finance/OverviewTab';
import RecordsTab from '@/components/finance/RecordsTab';
import WorkTab from '@/components/finance/WorkTab';
import HistoryTab from '@/components/finance/HistoryTab';

interface FinancialSummary {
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
  daysInMonth: number;
  hourlyWage: number;
  calculatedHourlyWage: number;
  insight?: string;
  fixedDetails?: { id?: number, name: string, amount: number }[];
  variableDetails?: { name: string, amount: number, date: string }[];
  isEstimation?: boolean;
}

const isFinancialSummary = (data: unknown): data is FinancialSummary => {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Record<string, unknown>;
  const requiredNumberFields = [
    'monthlyIncome',
    'fixedExpenses',
    'variableExpenses',
    'savingsGoal',
    'currentBalance',
    'disposableBalance',
    'dailyAllowance',
    'hpPercentage',
    'daysRemaining',
    'daysInMonth',
    'hourlyWage',
    'calculatedHourlyWage',
  ] as const;

  return requiredNumberFields.every((field) => typeof candidate[field] === 'number' && Number.isFinite(candidate[field] as number));
};

export default function FinancePage() {
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === 'admin';
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [income, setIncome] = useState('');
  const [leaveHours, setLeaveHours] = useState('');
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [savingsGoal, setSavingsGoal] = useState('');
  const [hourlyWage, setHourlyWage] = useState('');
  const [lifeContext, setLifeContext] = useState('');
  const [dailyBuffer, setDailyBuffer] = useState('');
  
  const [activeTab, setActiveTab] = useState<'overview' | 'records' | 'work' | 'history'>('overview');

  const [realFixedList, setRealFixedList] = useState<any[]>([]);
  const [purchasedItems, setPurchasedItems] = useState<any[]>([]);
  
  const [workSettings, setWorkSettings] = useState<any>({});
  const [showSettings, setShowSettings] = useState(false);
  const [otLogs, setOtLogs] = useState<any[]>([]);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/finance/summary?month=${month}`);
      if (!res.ok) {
        throw new Error(`Finance summary request failed: ${res.status}`);
      }
      const data = await res.json();
      if (!isFinancialSummary(data)) {
        const backendMessage = data && typeof data === 'object' && 'error' in data ? String((data as any).error) : 'Invalid finance summary payload';
        throw new Error(backendMessage);
      }
      setSummary(data);
      setIncome(data.monthlyIncome.toString());
      setLeaveHours((data.leaveHours || 0).toString());
      setSavingsGoal(data.savingsGoal.toString());
      setHourlyWage(data.hourlyWage.toString());
      setLifeContext(data.lifeContext || '');
      setDailyBuffer((data.estimatedDailyBuffer || 0).toString());

      if (data.variableDetails) {
        setPurchasedItems(data.variableDetails.map((v: any) => ({
          name: v.name,
          price: v.amount,
          purchasedAt: v.date
        })));
      }
      
      const wsRes = await fetch('/api/finance/action', {
          method: 'POST',
          body: JSON.stringify({ action: 'getWorkSettings' })
      });
      const ws = await wsRes.json();
      setWorkSettings(ws);

      const otRes = await fetch('/api/finance/action', {
          method: 'POST',
          body: JSON.stringify({ action: 'getOvertimeLogs', data: { month } })
      });
      const ot = await otRes.json();
      setOtLogs(ot);

      const listRes = await fetch('/api/finance/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'getFixedExpenses' })
      });
      const list = await listRes.json();
      setRealFixedList(list);

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [month]);

  const handleSelectHistoryMonth = (selectedMonth: string) => {
    setMonth(selectedMonth);
    setActiveTab('overview');
  };

  const handleUpdateSalary = async () => {
    await fetch('/api/finance/action', {
      method: 'POST',
      body: JSON.stringify({
        action: 'logSalary',
        data: { amount: Number(income), month, leaveHours: Number(leaveHours) }
      })
    });
    loadData();
  };

  const handleUpdateSettings = async (key: string, value: string) => {
    await fetch('/api/finance/action', {
      method: 'POST',
      body: JSON.stringify({
        action: 'updateSetting',
        data: { key, value }
      })
    });
    loadData();
  };

  const handleRemoveFixed = async (id: number) => {
    await fetch('/api/finance/action', {
        method: 'POST',
        body: JSON.stringify({
            action: 'removeFixedExpense',
            data: { id }
        })
    });
    loadData();
  };

  const handleUpdateWorkSetting = async (key: string, value: string) => {
    await fetch('/api/finance/action', {
        method: 'POST',
        body: JSON.stringify({ action: 'updateWorkSetting', data: { key, value } })
    });
    loadData(true);
  };

  const handleLogOvertime = async (date: string, hours: string, note: string) => {
    if (!date || !hours) return;
    await fetch('/api/finance/action', {
        method: 'POST',
        body: JSON.stringify({ action: 'logOvertime', data: { date, hours: Number(hours), note } })
    });
    loadData();
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-zinc-500 font-mono text-sm tracking-widest animate-pulse">LOADING_FINANCIAL_DATA...</p>
      </div>
    </div>
  );

  return (
    <main className="p-4 md:p-8 max-w-[1400px] mx-auto space-y-8 animate-fade-in text-zinc-200">
      <FinanceHeader 
        month={month} 
        setMonth={setMonth} 
        showSettings={showSettings} 
        setShowSettings={setShowSettings}
        isAdmin={isAdmin}
      />

      <FinanceTabs 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      {isAdmin && showSettings && (
        <SettingsPanel 
          savingsGoal={savingsGoal}
          setSavingsGoal={setSavingsGoal}
          hourlyWage={hourlyWage}
          setHourlyWage={setHourlyWage}
          lifeContext={lifeContext}
          setLifeContext={setLifeContext}
          dailyBuffer={dailyBuffer}
          setDailyBuffer={setDailyBuffer}
          workSettings={workSettings}
          setWorkSettings={setWorkSettings}
          handleUpdateSettings={handleUpdateSettings}
          handleUpdateWorkSetting={handleUpdateWorkSetting}
        />
      )}

      <div className="space-y-8">
        {activeTab === 'overview' && (
          <OverviewTab 
            summary={summary} 
            month={month} 
            onRefresh={() => loadData(true)} 
          />
        )}

        {activeTab === 'records' && (
          <RecordsTab 
            summary={summary}
            realFixedList={realFixedList}
            purchasedItems={purchasedItems}
            handleRemoveFixed={handleRemoveFixed}
            loadData={loadData}
            isAdmin={isAdmin}
          />
        )}

        {activeTab === 'work' && (
          <WorkTab 
            income={income}
            setIncome={setIncome}
            leaveHours={leaveHours}
            setLeaveHours={setLeaveHours}
            handleUpdateSalary={handleUpdateSalary}
            workSettings={workSettings}
            otLogs={otLogs}
            handleLogOvertime={handleLogOvertime}
            showSettings={showSettings}
            setShowSettings={setShowSettings}
            isAdmin={isAdmin}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTab onSelectMonth={handleSelectHistoryMonth} />
        )}
      </div>
      
      <footer className="text-center pt-12">
        <p className="text-[10px] text-zinc-700 font-mono tracking-[0.2em] uppercase">
            Designed for personal financial control // encrypted data
        </p>
      </footer>
    </main>
  );
}
