
"use client";

import { useState, useEffect } from 'react';
import { RoadmapItem } from '@/lib/dashboard-types';
import { readSessionCache, writeSessionCache } from '@/lib/hooks-shared';

export function useRoadmapData() {
    const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        const cached = readSessionCache<RoadmapItem[]>('dashboard-roadmap');
        if (cached) {
            setRoadmapItems(cached);
            setIsLoading(false);
        }

        const load = async () => {
            setIsRefreshing(true);
            try {
                const res = await fetch('/api/roadmap');
                const data = await res.json();
                const entries = Array.isArray(data) ? data : [];
                setRoadmapItems(entries);
                writeSessionCache('dashboard-roadmap', entries);
            } catch (err) {
                console.error('Failed to fetch roadmap data', err);
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        };

        load();
    }, []);

    return { roadmapItems, isLoading, isRefreshing };
}
