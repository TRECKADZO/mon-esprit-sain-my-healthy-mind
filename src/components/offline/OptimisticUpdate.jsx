import { useState, useCallback } from 'react';
import { dbManager } from './useIndexedDB';

export function useOptimisticUpdate(storeName, apiCall) {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const optimisticCreate = useCallback(async (newItem) => {
    // Immediate UI update
    const tempId = `temp_${Date.now()}`;
    const optimisticItem = { ...newItem, id: tempId, _isOptimistic: true };
    setData(prev => [optimisticItem, ...prev]);

    try {
      // Save to IndexedDB first
      await dbManager.add(storeName, newItem);

      // Then try to sync to server
      const result = await apiCall(newItem);
      
      // Update with real ID from server
      setData(prev => prev.map(item => 
        item.id === tempId ? { ...result, _isOptimistic: false } : item
      ));

      return result;
    } catch (error) {
      // If online save fails, keep in IndexedDB for later sync
      console.log('Will sync later:', error);
      setData(prev => prev.map(item => 
        item.id === tempId ? { ...item, _isPending: true } : item
      ));
      return optimisticItem;
    }
  }, [storeName, apiCall]);

  const optimisticUpdate = useCallback(async (id, updates) => {
    // Immediate UI update
    setData(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates, _isOptimistic: true } : item
    ));

    try {
      const result = await apiCall(id, updates);
      
      setData(prev => prev.map(item => 
        item.id === id ? { ...result, _isOptimistic: false } : item
      ));

      return result;
    } catch (error) {
      console.log('Will sync later:', error);
      await dbManager.update(storeName, { id, ...updates });
      return { id, ...updates };
    }
  }, [storeName, apiCall]);

  const optimisticDelete = useCallback(async (id) => {
    // Immediate UI update
    const itemToDelete = data.find(item => item.id === id);
    setData(prev => prev.filter(item => item.id !== id));

    try {
      await apiCall(id);
    } catch (error) {
      console.log('Will sync delete later:', error);
      // Rollback if needed
      setData(prev => [itemToDelete, ...prev]);
    }
  }, [data, apiCall]);

  return {
    data,
    setData,
    isLoading,
    setIsLoading,
    optimisticCreate,
    optimisticUpdate,
    optimisticDelete
  };
}