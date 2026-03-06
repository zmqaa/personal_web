
"use client";

import { useState, useEffect, useMemo } from 'react';
import { ShoppingItemRecord } from '@/lib/dashboard-types';
import { readSessionCache, writeSessionCache } from '@/lib/hooks-shared';

export function useShoppingData() {
    const [shoppingItems, setShoppingItems] = useState<ShoppingItemRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        const cached = readSessionCache<ShoppingItemRecord[]>('dashboard-shopping');
        if (cached) {
            setShoppingItems(cached);
            setIsLoading(false);
        }

        const load = async () => {
            setIsRefreshing(true);
            try {
                const res = await fetch('/api/shopping?limit=200');
                const data = await res.json();
                const entries = Array.isArray(data?.entries) ? data.entries : [];
                setShoppingItems(entries);
                writeSessionCache('dashboard-shopping', entries);
            } catch (err) {
                console.error('Failed to fetch shopping data', err);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        };

        load();
    }, []);

    const shoppingStats = useMemo(() => {
        const pending = shoppingItems.filter((item) => item.status === 'pending').length;
        const purchased = shoppingItems.filter((item) => item.status === 'purchased').length;
        return { pending, purchased, total: shoppingItems.length };
    }, [shoppingItems]);

    return { shoppingItems, shoppingStats, isLoading, isRefreshing };
}
