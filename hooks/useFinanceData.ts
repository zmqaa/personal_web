
"use client";

import { useState, useEffect } from 'react';
import { FinancialSummary } from '@/lib/dashboard-types';
import { readSessionCache, writeSessionCache } from '@/lib/hooks-shared';

const isFinancialSummary = (data: unknown): data is FinancialSummary => {
    if (!data || typeof data !== 'object') return false;
    const candidate = data as Record<string, unknown>;
    const requiredNumberFields: Array<keyof FinancialSummary> = [
        'monthlyIncome',
        'fixedExpenses',
        'variableExpenses',
        'savingsGoal',
        'currentBalance',
        'dailyAllowance',
        'hpPercentage',
        'daysRemaining',
        'hourlyWage',
    ];

    return requiredNumberFields.every((field) => typeof candidate[field] === 'number' && Number.isFinite(candidate[field] as number));
};

export function useFinanceData() {
    const [financialSummary, setFinancialSummary] = useState<FinancialSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        const cached = readSessionCache<FinancialSummary>('dashboard-finance');
        if (cached && isFinancialSummary(cached)) {
            setFinancialSummary(cached);
            setIsLoading(false);
            window.dispatchEvent(new CustomEvent('hp-updated', { detail: cached.hpPercentage }));
        } else if (cached) {
            sessionStorage.removeItem('dashboard-finance');
        }

        const load = async () => {
            setIsRefreshing(true);
            try {
                const res = await fetch('/api/finance/summary');
                if (!res.ok) {
                    throw new Error(`Failed to fetch finance summary: ${res.status}`);
                }
                const data = await res.json();
                if (isFinancialSummary(data)) {
                    setFinancialSummary(data);
                    window.dispatchEvent(new CustomEvent('hp-updated', { detail: data.hpPercentage }));
                    writeSessionCache('dashboard-finance', data);
                } else {
                    throw new Error('Finance summary payload is invalid');
                }
            } catch (err) {
                console.error('Failed to fetch finance summary', err);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        };

        load();
    }, []);

    return { financialSummary, isLoading, isRefreshing };
}
