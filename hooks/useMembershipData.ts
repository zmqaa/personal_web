
"use client";

import { useState, useEffect, useMemo } from 'react';
import { MembershipRecord } from '@/lib/dashboard-types';
import { readSessionCache, writeSessionCache } from '@/lib/hooks-shared';

export function useMembershipData() {
    const [memberships, setMemberships] = useState<MembershipRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        const cached = readSessionCache<MembershipRecord[]>('dashboard-memberships');
        if (cached) {
            setMemberships(cached);
            setIsLoading(false);
        }

        const load = async () => {
            setIsRefreshing(true);
            try {
                const res = await fetch('/api/memberships?limit=200');
                const data = await res.json();
                const entries = Array.isArray(data?.entries) ? data.entries : [];
                setMemberships(entries);
                writeSessionCache('dashboard-memberships', entries);
            } catch (err) {
                console.error('Failed to fetch membership data', err);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        };

        load();
    }, []);

    const membershipStats = useMemo(() => {
        const now = new Date();
        const activeMemberships = memberships.filter(item => {
            const end = new Date(item.endDate);
            return end >= now;
        });

        const expiringSoon = activeMemberships
            .map((item) => ({
                ...item,
                diffDays: Math.ceil((new Date(item.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
            }))
            .filter((item) => item.diffDays >= 0 && item.diffDays <= 30)
            .sort((a, b) => a.diffDays - b.diffDays);

        const monthlyCost = activeMemberships.reduce((sum, item) => {
            if (item.price && item.durationMonths) {
                return sum + (item.price / item.durationMonths);
            }
            return sum;
        }, 0);

        return {
            expiringSoon,
            activeCount: activeMemberships.length,
            monthlyCost,
            total: memberships.length,
        };
    }, [memberships]);

    return { memberships, membershipStats, isLoading, isRefreshing };
}
