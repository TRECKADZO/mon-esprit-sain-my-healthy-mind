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
    // Find which tab this path belongs to
    return Object.entries(tabRoots).find(([, root]) =>
      pathname === root || pathname.startsWith(root + '/')
    )?.[0] ?? null;
  }, [tabRoots]);

  const handleTabPress = useCallback((tabKey) => {
    const isActive = getTabForPath(location.pathname) === tabKey;
    if (isActive) {
      // Reset to root
      navigate(tabRoots[tabKey], { replace: true });
      setStacks(prev => ({ ...prev, [tabKey]: [tabRoots[tabKey]] }));
    } else {
      // Navigate to last position in that tab's stack
      const stack = stacks[tabKey] || [tabRoots[tabKey]];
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