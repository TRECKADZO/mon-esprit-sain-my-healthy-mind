import { useState, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Manages independent navigation stacks per bottom tab.
 * - Switching to a new tab preserves that tab's history.
 * - Tapping the active tab resets it to its root URL.
 */
export function useTabNavigationStack(tabRoots) {
  // tabRoots: { tabKey: '/path' }
  const navigate = useNavigate();
  const location = useLocation();
  // stacks: { tabKey: ['/path', '/path/sub', ...] }
  const [stacks, setStacks] = useState(() =>
    Object.fromEntries(Object.entries(tabRoots).map(([k, v]) => [k, [v]]))
  );
  const activeTabRef = useRef(null);

  const getTabForPath = useCallback((pathname) => {
    // Exact match first, then prefix match
    const exact = Object.entries(tabRoots).find(([, root]) => pathname === root);
    if (exact) return exact[0];
    return Object.entries(tabRoots).find(([, root]) =>
      root !== '/' && pathname.startsWith(root + '/')
    )?.[0] ?? null;
  }, [tabRoots]);

  const handleTabPress = useCallback((tabKey) => {
    const root = tabRoots[tabKey] ?? tabKey; // fallback: key IS the path
    const currentTab = getTabForPath(location.pathname);
    const isActive = currentTab === tabKey || location.pathname === root;
    if (isActive) {
      // Reset to root
      navigate(root, { replace: true });
      setStacks(prev => ({ ...prev, [tabKey]: [root] }));
    } else {
      // Save current location in the current tab's stack
      if (currentTab) {
        setStacks(prev => {
          const existing = prev[currentTab] || [tabRoots[currentTab] ?? currentTab];
          const last = existing[existing.length - 1];
          if (last === location.pathname) return prev;
          return { ...prev, [currentTab]: [...existing, location.pathname] };
        });
      }
      // Navigate to last position in target tab's stack
      const stack = stacks[tabKey] || [root];
      const target = stack[stack.length - 1];
      navigate(target);
      activeTabRef.current = tabKey;
    }
  }, [location.pathname, navigate, stacks, tabRoots, getTabForPath]);

  // Push to current tab's stack when navigating within a tab
  const pushToStack = useCallback((tabKey, pathname) => {
    setStacks(prev => {
      const stack = prev[tabKey] || [];
      if (stack[stack.length - 1] === pathname) return prev;
      return { ...prev, [tabKey]: [...stack, pathname] };
    });
  }, []);

  return { handleTabPress, pushToStack, getTabForPath, stacks };
}