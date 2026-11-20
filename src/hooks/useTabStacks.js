import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * True per-tab navigation stacks for the bottom navigation.
 * - Selecting a tab you are not on restores where you left that tab.
 * - Selecting the tab you are already on pops back to that tab's root.
 */
export default function useTabStacks(tabs) {
  const location = useLocation();
  const navigate = useNavigate();
  const stacksRef = useRef({});
  const activeTabRef = useRef(null);
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;

  useEffect(() => {
    const path = location.pathname;
    const currentTabs = tabsRef.current || [];
    const rootTab = currentTabs.find((tab) => tab.url === path);

    if (rootTab) {
      activeTabRef.current = rootTab.title;
      stacksRef.current[rootTab.title] = [rootTab.url];
      return;
    }

    const activeTitle = activeTabRef.current;
    if (!activeTitle) return;
    const stack = stacksRef.current[activeTitle];
    if (!stack || !stack.length) return;
    if (stack[stack.length - 1] !== path) stack.push(path);
  }, [location.pathname]);

  // Returns true when the user is already on that tab's root (caller scrolls to top).
  const goToTab = useCallback(
    (tab) => {
      const isActive = activeTabRef.current === tab.title;

      if (isActive) {
        stacksRef.current[tab.title] = [tab.url];
        if (location.pathname === tab.url) return true;
        navigate(tab.url);
        return false;
      }

      const stack = stacksRef.current[tab.title];
      const target = stack && stack.length ? stack[stack.length - 1] : tab.url;
      activeTabRef.current = tab.title;
      if (target !== location.pathname) navigate(target);
      return false;
    },
    [location.pathname, navigate]
  );

  return { goToTab };
}