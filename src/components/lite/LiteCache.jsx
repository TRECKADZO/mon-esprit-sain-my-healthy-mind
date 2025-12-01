// Aggressive caching utility for lite mode
const CACHE_PREFIX = 'lite_cache_';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export const LiteCache = {
  set(key, data, duration = CACHE_DURATION) {
    try {
      const item = {
        data,
        expiry: Date.now() + duration,
        timestamp: Date.now()
      };
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(item));
    } catch (e) {
      // Storage full - clear old items
      this.cleanup();
    }
  },

  get(key) {
    try {
      const item = localStorage.getItem(CACHE_PREFIX + key);
      if (!item) return null;
      
      const parsed = JSON.parse(item);
      if (Date.now() > parsed.expiry) {
        localStorage.removeItem(CACHE_PREFIX + key);
        return null;
      }
      return parsed.data;
    } catch {
      return null;
    }
  },

  cleanup() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(CACHE_PREFIX));
    const items = keys.map(k => ({
      key: k,
      timestamp: JSON.parse(localStorage.getItem(k) || '{}').timestamp || 0
    })).sort((a, b) => a.timestamp - b.timestamp);
    
    // Remove oldest 50%
    items.slice(0, Math.floor(items.length / 2)).forEach(item => {
      localStorage.removeItem(item.key);
    });
  },

  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(CACHE_PREFIX))
      .forEach(k => localStorage.removeItem(k));
  }
};

// Hook for cached data fetching
import { useState, useEffect } from 'react';

export function useCachedData(key, fetchFn, deps = []) {
  const [data, setData] = useState(() => LiteCache.get(key));
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cached = LiteCache.get(key);
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchFn()
      .then(result => {
        LiteCache.set(key, result);
        setData(result);
        setLoading(false);
      })
      .catch(err => {
        setError(err);
        setLoading(false);
      });
  }, deps);

  const refresh = async () => {
    setLoading(true);
    try {
      const result = await fetchFn();
      LiteCache.set(key, result);
      setData(result);
    } catch (err) {
      setError(err);
    }
    setLoading(false);
  };

  return { data, loading, error, refresh };
}