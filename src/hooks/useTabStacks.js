import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const STORAGE_KEY = "tabLastPaths";

function readStoredPaths() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

/**
 * True per-tab navigation stacks for the bottom navigation.
 * - Selecting a tab you are not on restores where you left that tab.
 * - Selecting the tab you are already on pops back to that tab's root.
 * The last path of every tab is kept in React state and mirrored to sessionStorage,
 * so a WebView reload lands back on the same screen.
 */
export default function useTabStacks(tabs) {
  const location = useLocation();
  const navigate = useNavigate();
  const [tabPaths, setTabPaths] = useState(readStoredPaths);
  const stacksRef = useRef({});
  const activeTabRef = useRef(null);
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;

  const rememberPath = useCallback((title, path) => {
    setTabPaths((prev) => {
      if (prev[title] === path) return prev;
      const next = { ...prev, [title]: path };
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const path = location.pathname;
    const currentTabs = tabsRef.current || [];
    const rootTab = currentTabs.find((tab) => tab.url === path);

    if (rootTab) {
      activeTabRef.current = rootTab.title;
      stacksRef.current[rootTab.title] = [rootTab.url];
      rememberPath(rootTab.title, rootTab.url);
      return;
    }

    const activeTitle = activeTabRef.current;
    if (!activeTitle) return;
    const stack = stacksRef.current[activeTitle];
    if (!stack || !stack.length) return;
    if (stack[stack.length - 1] !== path) stack.push(path);
    rememberPath(activeTitle, path);
  }, [location.pathname, rememberPath]);

  // Returns true when the user is already on that tab's root (caller scrolls to top).
  const goToTab = useCallback(
    (tab) => {
      const isActive =
        activeTabRef.current === tab.title || location.pathname === tab.url;

      if (isActive) {
        stacksRef.current[tab.title] = [tab.url];
        rememberPath(tab.title, tab.url);
        if (location.pathname === tab.url) return true;
        navigate(tab.url);
        return false;
      }

      const stack = stacksRef.current[tab.title];
      const target =
        (stack && stack.length ? stack[stack.length - 1] : null) ||
        tabPaths[tab.title] ||
        tab.url;

      activeTabRef.current = tab.title;
      if (target !== location.pathname) navigate(target);
      return false;
    },
    [location.pathname, navigate, tabPaths, rememberPath]
  );

  return { goToTab, tabPaths };
}