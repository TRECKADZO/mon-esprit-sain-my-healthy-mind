import { QueryClient } from '@tanstack/react-query';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

export const queryClientInstance = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        // Ne pas retenter si offline
        if (!navigator.onLine) return false;
        return failureCount < 2;
      },
      staleTime: 5 * 60 * 1000,       // données "fraîches" 5 min
      gcTime: 24 * 60 * 60 * 1000,    // garde en mémoire 24h
      networkMode: 'offlineFirst',    // utilise le cache si offline
    },
  },
});

// Persister dans localStorage pour survivre aux rechargements
if (typeof window !== 'undefined') {
  try {
    const persister = createSyncStoragePersister({
      storage: window.localStorage,
      key: 'MES_QUERY_CACHE',
      throttleTime: 2000,
    });

    persistQueryClient({
      queryClient: queryClientInstance,
      persister,
      maxAge: 24 * 60 * 60 * 1000, // 24h
    });
  } catch (e) {
    console.log('[Cache] Persistence non disponible:', e.message);
  }
}