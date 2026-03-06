"use client";

import { useState, useEffect, useCallback } from 'react';
import { InventoryItem, InventoryMetrics } from '@/lib/types';

export function useInventoryData() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [metrics, setMetrics] = useState<InventoryMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/inventory?metrics=true');
      if (!res.ok) throw new Error('Failed to fetch inventory');
      const data = await res.json();
      setItems(data.items || []);
      setMetrics(data.metrics || null);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addItem = async (item: Partial<InventoryItem>) => {
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add item');
      }
      await fetchData();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  };

  const updateItem = async (id: number, updates: Partial<InventoryItem>) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update item');
      await fetchData();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  };

  const deleteItem = async (id: number) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete item');
      await fetchData();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  };

  return {
    items,
    metrics,
    isLoading,
    error,
    refresh: fetchData,
    addItem,
    updateItem,
    deleteItem,
  };
}
